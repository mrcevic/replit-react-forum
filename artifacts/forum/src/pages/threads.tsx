import { useState, useMemo } from "react";
import { Link, useLocation } from "wouter";
import { useListThreads, useListCategories } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, MessageSquare, Filter, X } from "lucide-react";
import { format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function Threads() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const initialCategory = searchParams.get("category") || "all";

  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [category, setCategory] = useState(initialCategory);

  useMemo(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchQuery), 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const { data: threads, isLoading } = useListThreads({
    search: debouncedSearch || undefined,
    category: category !== "all" ? category : undefined
  });

  const { data: categories } = useListCategories();

  const handleClearFilters = () => {
    setSearchQuery("");
    setCategory("all");
    window.history.pushState({}, "", "/");
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-3xl md:text-4xl font-semibold text-foreground">Discussions</h1>
          <p className="text-muted-foreground text-lg">Join the conversation or start a new one.</p>
        </div>
        <Link href="/new-thread">
          <Button size="lg" className="w-full md:w-auto shadow-sm">
            Start a Topic
          </Button>
        </Link>
      </div>

      <div className="bg-card p-4 rounded-xl border border-border shadow-sm flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input 
            placeholder="Search discussions..." 
            className="pl-10 bg-background/50 h-11 border-border/60 focus-visible:ring-primary/20"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <div className="w-full md:w-[240px] flex gap-2">
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="h-11 bg-background/50 border-border/60">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-muted-foreground" />
                <SelectValue placeholder="All Categories" />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories?.map(c => (
                <SelectItem key={c.name} value={c.name}>{c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {(searchQuery || category !== "all") && (
          <Button variant="ghost" onClick={handleClearFilters} className="text-muted-foreground hover:text-foreground h-11 px-3">
            <X className="w-4 h-4 mr-2" />
            Clear
          </Button>
        )}
      </div>

      <div className="border border-border rounded-xl bg-card overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-4">
            {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-16 w-full" />)}
          </div>
        ) : threads && threads.length > 0 ? (
          <div className="divide-y divide-border">
            {threads.map(thread => (
              <Link key={thread.id} href={`/threads/${thread.id}`} className="block">
                <div className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 group hover:bg-muted/50 transition-colors cursor-pointer">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="inline-flex items-center rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                        {thread.category}
                      </span>
                    </div>
                    <h3 className="font-medium text-lg text-foreground truncate group-hover:text-primary transition-colors">{thread.title}</h3>
                    <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">{thread.author}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <MessageSquare className="w-3 h-3" />
                        {thread.replyCount} {thread.replyCount === 1 ? 'reply' : 'replies'}
                      </span>
                      <span>•</span>
                      <span>{format(new Date(thread.createdAt), 'MMM d, yyyy')}</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center text-muted-foreground">
            <MessageSquare className="w-12 h-12 mx-auto text-muted-foreground/30 mb-4" />
            <h3 className="text-xl font-medium text-foreground mb-2">No discussions found</h3>
            <p className="text-muted-foreground mb-6">Try adjusting your search or filters.</p>
            <Button variant="outline" onClick={handleClearFilters}>Clear all filters</Button>
          </div>
        )}
      </div>
    </div>
  );
}
