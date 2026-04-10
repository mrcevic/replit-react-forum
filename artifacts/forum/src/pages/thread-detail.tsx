import { useParams, Link } from "wouter";
import { useState } from "react";
import { useGetThread, useCreateReply, useDeleteReply, getGetThreadQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Clock, MessageSquare, User, CornerDownRight, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";

const replySchema = z.object({
  author: z.string().min(2, "Name must be at least 2 characters").max(50),
  content: z.string().min(10, "Reply must be at least 10 characters").max(2000),
});

type ReplyFormValues = z.infer<typeof replySchema>;

export default function ThreadDetail() {
  const params = useParams();
  const threadId = parseInt(params.id || "0", 10);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [deleteReplyId, setDeleteReplyId] = useState<number | null>(null);

  const { data: thread, isLoading, isError } = useGetThread(threadId, {
    query: {
      enabled: !isNaN(threadId) && threadId > 0
    }
  });

  const createReply = useCreateReply();
  const deleteReply = useDeleteReply();

  const form = useForm<ReplyFormValues>({
    resolver: zodResolver(replySchema),
    defaultValues: {
      author: "",
      content: "",
    },
  });

  const onSubmit = (data: ReplyFormValues) => {
    createReply.mutate(
      { id: threadId, data },
      {
        onSuccess: () => {
          toast({
            title: "Reply posted",
            description: "Your thought has been added to the discussion.",
          });
          form.reset();
          queryClient.invalidateQueries({ queryKey: getGetThreadQueryKey(threadId) });
        },
        onError: () => {
          toast({
            title: "Error",
            description: "Could not post your reply. Please try again.",
            variant: "destructive",
          });
        }
      }
    );
  };

  const handleDeleteReply = () => {
    if (!deleteReplyId) return;
    deleteReply.mutate(
      { id: deleteReplyId },
      {
        onSuccess: () => {
          toast({ title: "Reply deleted successfully" });
          setDeleteReplyId(null);
          queryClient.invalidateQueries({ queryKey: getGetThreadQueryKey(threadId) });
        },
        onError: () => {
          toast({ title: "Failed to delete reply", variant: "destructive" });
        }
      }
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-8 animate-in fade-in duration-500">
        <Skeleton className="h-6 w-24" />
        <div className="space-y-4">
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-4 w-1/3" />
        </div>
        <div className="bg-card rounded-xl p-6 border border-border h-64" />
      </div>
    );
  }

  if (isError || !thread) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-serif font-bold mb-4">Discussion not found</h2>
        <p className="text-muted-foreground mb-8">This thread might have been removed or doesn't exist.</p>
        <Link href="/threads">
          <Button>Back to all discussions</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      <Link href="/threads" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to discussions
      </Link>

      <div className="space-y-6">
        <div className="space-y-4">
          <Badge className="bg-primary/10 text-primary hover:bg-primary/20 font-medium px-3 py-1 text-sm">
            {thread.category}
          </Badge>
          <h1 className="text-3xl md:text-4xl font-serif font-bold text-foreground leading-tight">
            {thread.title}
          </h1>
        </div>

        {/* Original Post */}
        <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
          <div className="bg-muted/30 px-6 py-4 border-b border-border flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-lg">
                {thread.author.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="font-medium text-foreground">{thread.author}</p>
                <p className="text-xs text-muted-foreground">Original Poster</p>
              </div>
            </div>
            <div className="flex items-center text-sm text-muted-foreground gap-2">
              <Clock className="w-4 h-4" />
              {format(new Date(thread.createdAt), "MMMM d, yyyy 'at' h:mm a")}
            </div>
          </div>
          <div className="p-6 md:p-8">
            <div className="prose prose-stone dark:prose-invert max-w-none prose-p:leading-relaxed">
              {thread.content.split('\n').map((paragraph, i) => (
                <p key={i} className="text-foreground/90">{paragraph}</p>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Replies */}
      <div className="space-y-6 pt-6">
        <div className="flex items-center gap-3 border-b border-border pb-4">
          <MessageSquare className="w-5 h-5 text-primary" />
          <h2 className="text-2xl font-serif font-semibold">
            {thread.replies.length} {thread.replies.length === 1 ? 'Reply' : 'Replies'}
          </h2>
        </div>

        <div className="space-y-6">
          {thread.replies.map((reply) => (
            <div key={reply.id} className="flex gap-4 group">
              <div className="flex flex-col items-center gap-2">
                <div className="w-10 h-10 rounded-full bg-secondary/10 text-secondary flex items-center justify-center font-bold">
                  {reply.author.charAt(0).toUpperCase()}
                </div>
                <div className="w-px h-full bg-border group-last:bg-transparent" />
              </div>
              <div className="flex-1 bg-card rounded-xl border border-border shadow-sm p-5 pb-6 relative">
                <div className="flex items-center justify-between mb-4">
                  <p className="font-medium text-foreground">{reply.author}</p>
                  <div className="flex items-center gap-3">
                    <p className="text-xs text-muted-foreground">
                      {format(new Date(reply.createdAt), "MMM d, h:mm a")}
                    </p>
                    <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-destructive sm:opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => setDeleteReplyId(reply.id)}>
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
                <div className="text-foreground/90 leading-relaxed whitespace-pre-wrap">
                  {reply.content}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Reply Form */}
      <div className="bg-muted/20 rounded-xl border border-border p-6 md:p-8 mt-8">
        <div className="flex items-center gap-3 mb-6">
          <CornerDownRight className="w-5 h-5 text-primary" />
          <h3 className="text-xl font-serif font-semibold">Join the discussion</h3>
        </div>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 max-w-3xl">
            <FormField
              control={form.control}
              name="author"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input placeholder="Your name" className="pl-10 bg-background" {...field} />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Textarea 
                      placeholder="Share your thoughts..." 
                      className="min-h-[150px] resize-y bg-background" 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="flex justify-end">
              <Button type="submit" disabled={createReply.isPending} size="lg" className="w-full sm:w-auto">
                {createReply.isPending ? "Posting..." : "Post Reply"}
              </Button>
            </div>
          </form>
        </Form>
      </div>

      <AlertDialog open={!!deleteReplyId} onOpenChange={(open) => !open && setDeleteReplyId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Reply?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this reply? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteReply} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}