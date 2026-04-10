import { Link } from "wouter";
import { LayoutDashboard, FolderTree, MessageCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useListAdminCategories, useListAdminThreads } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminDashboard() {
  const { data: categories, isLoading: isCategoriesLoading } = useListAdminCategories();
  const { data: threads, isLoading: isThreadsLoading } = useListAdminThreads();

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-serif font-bold text-indigo-950 dark:text-indigo-100 mb-2 tracking-tight">Admin Control Panel</h1>
        <p className="text-muted-foreground text-lg">Overview of your community operations.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link href="/admin/categories" className="block group">
          <Card className="border-indigo-100 dark:border-indigo-900 bg-white/50 dark:bg-indigo-950/20 hover:bg-indigo-50 dark:hover:bg-indigo-900/40 transition-colors cursor-pointer group-hover:shadow-md">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-indigo-600 dark:text-indigo-400">Total Categories</CardTitle>
              <FolderTree className="w-5 h-5 text-indigo-400 dark:text-indigo-500" />
            </CardHeader>
            <CardContent>
              {isCategoriesLoading ? (
                <Skeleton className="h-10 w-16" />
              ) : (
                <div className="text-4xl font-bold text-indigo-950 dark:text-indigo-50">{categories?.length || 0}</div>
              )}
              <p className="text-sm text-indigo-600/70 dark:text-indigo-400/70 mt-2">Manage structure</p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/admin/threads" className="block group">
          <Card className="border-indigo-100 dark:border-indigo-900 bg-white/50 dark:bg-indigo-950/20 hover:bg-indigo-50 dark:hover:bg-indigo-900/40 transition-colors cursor-pointer group-hover:shadow-md">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-indigo-600 dark:text-indigo-400">Total Threads</CardTitle>
              <MessageCircle className="w-5 h-5 text-indigo-400 dark:text-indigo-500" />
            </CardHeader>
            <CardContent>
              {isThreadsLoading ? (
                <Skeleton className="h-10 w-16" />
              ) : (
                <div className="text-4xl font-bold text-indigo-950 dark:text-indigo-50">{threads?.length || 0}</div>
              )}
              <p className="text-sm text-indigo-600/70 dark:text-indigo-400/70 mt-2">Moderate content</p>
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  );
}
