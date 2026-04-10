import { useState, useMemo } from "react";
import { Link, useLocation } from "wouter";
import { useListThreads, useListCategories } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, MessageSquare, Clock, Filter, X, ArrowRight } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function Threads() {
  const [location] = useLocation();
  // Get category from query string if present
  const searchParams = new URLSearchParams(window.location.search);
  const initialCategory = searchParams.get("category") || "all";

  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [category, setCategory] = useState(initialCategory);

  // Debounce search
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
    // Remove query param without reload
    window.history.pushState({}, "", "/threads");
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-3xl md:text-4xl font-serif font-bold text-foreground">Discussions</h1>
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

      <div className="space-y-4">
        {isLoading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="bg-card p-6 rounded-xl border border-border">
              <Skeleton className="h-6 w-2/3 mb-4" />
              <div className="flex gap-4">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-24" />
              </div>
            </div>
          ))
        ) : threads && threads.length > 0 ? (
          threads.map(thread => (
            <Link key={thread.id} href={`/threads/${thread.id}`}>
              <div className="bg-card p-5 sm:p-6 rounded-xl border border-border shadow-sm hover:shadow-md hover:border-primary/30 transition-all group cursor-pointer">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-3 flex-1 min-w-0">
                    <div className="flex items-center gap-3">
                      <Badge variant="secondary" className="bg-secondary/15 text-secondary-foreground hover:bg-secondary/20">
                        {thread.category}
                      </Badge>
                      <span className="text-sm text-muted-foreground flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        {formatDistanceToNow(new Date(thread.createdAt), { addSuffix: true })}
                      </span>
                    </div>
                    
                    <h3 className="text-xl font-medium font-serif group-hover:text-primary transition-colors line-clamp-2">
                      {thread.title}
                    </h3>
                    
                    <p className="text-muted-foreground line-clamp-2 text-sm leading-relaxed">
                      {thread.content}
                    </p>
                    
                    <div className="flex items-center gap-4 text-sm font-medium text-foreground/80 pt-1">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">
                          {thread.author.charAt(0).toUpperCase()}
                        </div>
                        <span>{thread.author}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-muted-foreground">
                        <MessageSquare className="w-4 h-4" />
                        <span>{thread.replyCount} {thread.replyCount === 1 ? 'reply' : 'replies'}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="hidden sm:flex items-center justify-center w-10 h-10 rounded-full bg-muted group-hover:bg-primary/10 group-hover:text-primary transition-colors flex-shrink-0">
                    <ArrowRight className="w-5 h-5" />
                  </div>
                </div>
              </div>
            </Link>
          ))
        ) : (
          <div className="text-center py-20 bg-card rounded-xl border border-dashed border-border">
            <MessageSquare className="w-12 h-12 mx-auto text-muted-foreground/30 mb-4" />
            <h3 className="text-xl font-serif font-medium text-foreground mb-2">No discussions found</h3>
            <p className="text-muted-foreground mb-6">Try adjusting your search or filters.</p>
            <Button variant="outline" onClick={handleClearFilters}>Clear all filters</Button>
          </div>
        )}
      </div>
    </div>
  );
}