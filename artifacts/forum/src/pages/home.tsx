import { useGetForumStats, useGetRecentActivity, useListCategories } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { MessageCircle, Users, Activity, ChevronRight, MessageSquareText, Reply, Hash } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function Home() {
  const { data: stats, isLoading: statsLoading } = useGetForumStats();
  const { data: activity, isLoading: activityLoading } = useGetRecentActivity();
  const { data: categories, isLoading: categoriesLoading } = useListCategories();

  return (
    <div className="space-y-12 animate-in fade-in duration-500">
      <header className="space-y-4">
        <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground tracking-tight">
          Welcome to The Porch
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
          A cozy corner of the internet for thoughtful discussion, sharing ideas, and connecting with neighbors. Pull up a chair and stay a while.
        </p>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatsCard 
          title="Total Discussions" 
          value={stats?.totalThreads} 
          icon={MessageCircle} 
          loading={statsLoading} 
        />
        <StatsCard 
          title="Total Replies" 
          value={stats?.totalReplies} 
          icon={Reply} 
          loading={statsLoading} 
        />
        <StatsCard 
          title="Active Today" 
          value={stats?.activeToday} 
          icon={Activity} 
          loading={statsLoading} 
        />
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-serif font-semibold">Recent Activity</h2>
            <Link href="/threads" className="text-sm font-medium text-primary hover:underline flex items-center">
              View all <ChevronRight className="w-4 h-4 ml-1" />
            </Link>
          </div>
          
          <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
            {activityLoading ? (
              <div className="p-6 space-y-4">
                {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-16 w-full rounded-lg" />)}
              </div>
            ) : activity && activity.length > 0 ? (
              <div className="divide-y divide-border">
                {activity.map((item) => (
                  <Link key={item.id} href={`/threads/${item.threadId}`}>
                    <div className="p-5 hover:bg-muted/30 transition-colors flex gap-4 group cursor-pointer">
                      <div className="mt-1 flex-shrink-0">
                        {item.type === "thread" ? (
                          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                            <MessageSquareText className="w-5 h-5" />
                          </div>
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center text-secondary">
                            <Reply className="w-5 h-5" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-base font-medium text-foreground group-hover:text-primary transition-colors line-clamp-1">
                          {item.title}
                        </p>
                        <p className="text-sm text-muted-foreground mt-1 flex items-center gap-1.5 flex-wrap">
                          <span className="font-medium text-foreground/80">{item.author}</span>
                          <span>&middot;</span>
                          <span>
                            {item.type === "thread" ? "Started a discussion" : "Replied"} 
                            {" "}{formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                          </span>
                        </p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center text-muted-foreground">
                <MessageSquareText className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
                <p>No recent activity yet. Be the first to start a conversation!</p>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <h2 className="text-2xl font-serif font-semibold">Categories</h2>
          
          <div className="bg-card border border-border rounded-xl shadow-sm p-4 space-y-2">
            {categoriesLoading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-12 w-full rounded-md" />)}
              </div>
            ) : categories && categories.length > 0 ? (
              categories.map((cat) => (
                <Link key={cat.name} href={`/threads?category=${encodeURIComponent(cat.name)}`}>
                  <div className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors group cursor-pointer">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-md bg-muted flex items-center justify-center text-muted-foreground group-hover:text-primary group-hover:bg-primary/10 transition-colors">
                        <Hash className="w-4 h-4" />
                      </div>
                      <span className="font-medium">{cat.name}</span>
                    </div>
                    <span className="bg-muted px-2.5 py-1 rounded-full text-xs font-medium text-muted-foreground">
                      {cat.threadCount}
                    </span>
                  </div>
                </Link>
              ))
            ) : (
              <p className="text-sm text-muted-foreground p-4 text-center">No categories found.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatsCard({ title, value, icon: Icon, loading }: { title: string, value?: number, icon: any, loading: boolean }) {
  return (
    <Card className="border-border shadow-sm bg-card hover:shadow-md transition-shadow">
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <div className="p-2 bg-muted rounded-md text-muted-foreground">
          <Icon className="w-4 h-4" />
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-8 w-20" />
        ) : (
          <div className="text-3xl font-bold text-foreground font-serif">{value || 0}</div>
        )}
      </CardContent>
    </Card>
  );
}