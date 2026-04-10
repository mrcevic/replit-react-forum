import { Router, type IRouter } from "express";
import { eq, desc, sql } from "drizzle-orm";
import { db, categoriesTable, threadsTable, repliesTable } from "@workspace/db";
import {
  ListAdminCategoriesResponse,
  CreateCategoryBody,
  UpdateCategoryParams,
  UpdateCategoryBody,
  UpdateCategoryResponse,
  DeleteCategoryParams,
  ListAdminThreadsResponse,
  UpdateThreadParams,
  UpdateThreadBody,
  UpdateThreadResponse,
  DeleteThreadParams,
  DeleteReplyParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/admin/categories", async (_req, res): Promise<void> => {
  const categories = await db
    .select()
    .from(categoriesTable)
    .orderBy(desc(categoriesTable.createdAt));

  const result = await Promise.all(
    categories.map(async (cat) => {
      const [count] = await db
        .select({ threadCount: sql<number>`count(*)::int` })
        .from(threadsTable)
        .where(eq(threadsTable.category, cat.name));
      return { ...cat, threadCount: count.threadCount };
    })
  );

  res.json(ListAdminCategoriesResponse.parse(result));
});

router.post("/admin/categories", async (req, res): Promise<void> => {
  const parsed = CreateCategoryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const existing = await db
    .select()
    .from(categoriesTable)
    .where(eq(categoriesTable.name, parsed.data.name));

  if (existing.length > 0) {
    res.status(409).json({ error: "Category already exists" });
    return;
  }

  const [category] = await db
    .insert(categoriesTable)
    .values({ name: parsed.data.name, description: parsed.data.description ?? "" })
    .returning();

  res.status(201).json(
    ListAdminCategoriesResponse.element.parse({ ...category, threadCount: 0 })
  );
});

router.patch("/admin/categories/:id", async (req, res): Promise<void> => {
  const params = UpdateCategoryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateCategoryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [existing] = await db
    .select()
    .from(categoriesTable)
    .where(eq(categoriesTable.id, params.data.id));

  if (!existing) {
    res.status(404).json({ error: "Category not found" });
    return;
  }

  const oldName = existing.name;
  const updateData: Record<string, string> = {};
  if (parsed.data.name !== undefined) updateData.name = parsed.data.name;
  if (parsed.data.description !== undefined) updateData.description = parsed.data.description;

  const [updated] = await db
    .update(categoriesTable)
    .set(updateData)
    .where(eq(categoriesTable.id, params.data.id))
    .returning();

  if (parsed.data.name && parsed.data.name !== oldName) {
    await db
      .update(threadsTable)
      .set({ category: parsed.data.name })
      .where(eq(threadsTable.category, oldName));
  }

  const [count] = await db
    .select({ threadCount: sql<number>`count(*)::int` })
    .from(threadsTable)
    .where(eq(threadsTable.category, updated.name));

  res.json(UpdateCategoryResponse.parse({ ...updated, threadCount: count.threadCount }));
});

router.delete("/admin/categories/:id", async (req, res): Promise<void> => {
  const params = DeleteCategoryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [category] = await db
    .delete(categoriesTable)
    .where(eq(categoriesTable.id, params.data.id))
    .returning();

  if (!category) {
    res.status(404).json({ error: "Category not found" });
    return;
  }

  res.sendStatus(204);
});

router.get("/admin/threads", async (_req, res): Promise<void> => {
  const threads = await db
    .select()
    .from(threadsTable)
    .orderBy(desc(threadsTable.createdAt));

  res.json(ListAdminThreadsResponse.parse(threads));
});

router.patch("/admin/threads/:id", async (req, res): Promise<void> => {
  const params = UpdateThreadParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateThreadBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [existing] = await db
    .select()
    .from(threadsTable)
    .where(eq(threadsTable.id, params.data.id));

  if (!existing) {
    res.status(404).json({ error: "Thread not found" });
    return;
  }

  const updateData: Record<string, string> = {};
  if (parsed.data.title !== undefined) updateData.title = parsed.data.title;
  if (parsed.data.content !== undefined) updateData.content = parsed.data.content;
  if (parsed.data.category !== undefined) updateData.category = parsed.data.category;

  if (Object.keys(updateData).length === 0) {
    res.json(UpdateThreadResponse.parse(existing));
    return;
  }

  const [updated] = await db
    .update(threadsTable)
    .set(updateData)
    .where(eq(threadsTable.id, params.data.id))
    .returning();

  res.json(UpdateThreadResponse.parse(updated));
});

router.delete("/threads/:id", async (req, res): Promise<void> => {
  const params = DeleteThreadParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [thread] = await db
    .delete(threadsTable)
    .where(eq(threadsTable.id, params.data.id))
    .returning();

  if (!thread) {
    res.status(404).json({ error: "Thread not found" });
    return;
  }

  res.sendStatus(204);
});

router.delete("/replies/:id", async (req, res): Promise<void> => {
  const params = DeleteReplyParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [reply] = await db
    .delete(repliesTable)
    .where(eq(repliesTable.id, params.data.id))
    .returning();

  if (!reply) {
    res.status(404).json({ error: "Reply not found" });
    return;
  }

  await db
    .update(threadsTable)
    .set({ replyCount: sql`GREATEST(${threadsTable.replyCount} - 1, 0)` })
    .where(eq(threadsTable.id, reply.threadId));

  res.sendStatus(204);
});

export default router;
