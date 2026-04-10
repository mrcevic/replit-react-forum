import { Router, type IRouter } from "express";
import { eq, desc, sql, ilike, and } from "drizzle-orm";
import { db, threadsTable, repliesTable, categoriesTable } from "@workspace/db";
import {
  ListThreadsQueryParams,
  ListThreadsResponse,
  CreateThreadBody,
  GetThreadParams,
  GetThreadResponse,
  CreateReplyParams,
  CreateReplyBody,
  GetForumStatsResponse,
  GetRecentActivityResponse,
  ListCategoriesResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/threads", async (req, res): Promise<void> => {
  const params = ListThreadsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const conditions = [];
  if (params.data.search) {
    conditions.push(ilike(threadsTable.title, `%${params.data.search}%`));
  }
  if (params.data.category) {
    conditions.push(eq(threadsTable.category, params.data.category));
  }

  const threads = await db
    .select()
    .from(threadsTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(threadsTable.createdAt));

  res.json(ListThreadsResponse.parse(threads));
});

router.post("/threads", async (req, res): Promise<void> => {
  const parsed = CreateThreadBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [thread] = await db.insert(threadsTable).values(parsed.data).returning();

  res.status(201).json(ListThreadsResponse.element.parse(thread));
});

router.get("/threads/:id", async (req, res): Promise<void> => {
  const params = GetThreadParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [thread] = await db
    .select()
    .from(threadsTable)
    .where(eq(threadsTable.id, params.data.id));

  if (!thread) {
    res.status(404).json({ error: "Thread not found" });
    return;
  }

  const replies = await db
    .select()
    .from(repliesTable)
    .where(eq(repliesTable.threadId, params.data.id))
    .orderBy(repliesTable.createdAt);

  res.json(GetThreadResponse.parse({ ...thread, replies }));
});

router.post("/threads/:id/replies", async (req, res): Promise<void> => {
  const params = CreateReplyParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = CreateReplyBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [thread] = await db
    .select()
    .from(threadsTable)
    .where(eq(threadsTable.id, params.data.id));

  if (!thread) {
    res.status(404).json({ error: "Thread not found" });
    return;
  }

  const [reply] = await db
    .insert(repliesTable)
    .values({ ...parsed.data, threadId: params.data.id })
    .returning();

  await db
    .update(threadsTable)
    .set({ replyCount: sql`${threadsTable.replyCount} + 1` })
    .where(eq(threadsTable.id, params.data.id));

  res.status(201).json(reply);
});

router.get("/forum/stats", async (_req, res): Promise<void> => {
  const [threadCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(threadsTable);

  const [replyCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(repliesTable);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [activeToday] = await db
    .select({ count: sql<number>`count(distinct ${threadsTable.id})::int` })
    .from(threadsTable)
    .where(sql`${threadsTable.createdAt} >= ${today} OR ${threadsTable.updatedAt} >= ${today}`);

  const topCategories = await db
    .select({
      category: threadsTable.category,
      count: sql<number>`count(*)::int`,
    })
    .from(threadsTable)
    .groupBy(threadsTable.category)
    .orderBy(desc(sql`count(*)`))
    .limit(5);

  res.json(
    GetForumStatsResponse.parse({
      totalThreads: threadCount.count,
      totalReplies: replyCount.count,
      activeToday: activeToday.count,
      topCategories,
    })
  );
});

router.get("/forum/recent-activity", async (_req, res): Promise<void> => {
  const recentThreads = await db
    .select({
      id: threadsTable.id,
      title: threadsTable.title,
      author: threadsTable.author,
      createdAt: threadsTable.createdAt,
    })
    .from(threadsTable)
    .orderBy(desc(threadsTable.createdAt))
    .limit(5);

  const recentReplies = await db
    .select({
      id: repliesTable.id,
      threadId: repliesTable.threadId,
      author: repliesTable.author,
      createdAt: repliesTable.createdAt,
    })
    .from(repliesTable)
    .orderBy(desc(repliesTable.createdAt))
    .limit(5);

  const threadTitles = new Map<number, string>();
  for (const t of recentThreads) {
    threadTitles.set(t.id, t.title);
  }

  if (recentReplies.length > 0) {
    const replyThreadIds = recentReplies.map((r) => r.threadId);
    const threads = await db
      .select({ id: threadsTable.id, title: threadsTable.title })
      .from(threadsTable)
      .where(sql`${threadsTable.id} IN (${sql.join(replyThreadIds.map(id => sql`${id}`), sql`, `)})`);
    for (const t of threads) {
      threadTitles.set(t.id, t.title);
    }
  }

  const activity = [
    ...recentThreads.map((t) => ({
      id: t.id,
      type: "thread" as const,
      title: t.title,
      author: t.author,
      threadId: t.id,
      createdAt: t.createdAt,
    })),
    ...recentReplies.map((r) => ({
      id: r.id + 10000,
      type: "reply" as const,
      title: threadTitles.get(r.threadId) ?? "Unknown thread",
      author: r.author,
      threadId: r.threadId,
      createdAt: r.createdAt,
    })),
  ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 10);

  res.json(GetRecentActivityResponse.parse(activity));
});

router.get("/categories", async (_req, res): Promise<void> => {
  const categories = await db
    .select()
    .from(categoriesTable)
    .orderBy(categoriesTable.name);

  const result = await Promise.all(
    categories.map(async (cat) => {
      const [count] = await db
        .select({ threadCount: sql<number>`count(*)::int` })
        .from(threadsTable)
        .where(eq(threadsTable.category, cat.name));
      return { name: cat.name, threadCount: count.threadCount };
    })
  );

  res.json(ListCategoriesResponse.parse(result));
});

export default router;
