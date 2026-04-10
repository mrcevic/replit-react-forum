import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { format } from "date-fns";
import { Trash2, ArrowLeft, MessageSquare, Pencil } from "lucide-react";
import { 
  useListAdminThreads, 
  useUpdateThread,
  useDeleteThread,
  useListCategories,
  getListAdminThreadsQueryKey,
  getListThreadsQueryKey,
  getGetForumStatsQueryKey,
  getGetRecentActivityQueryKey
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";

export default function AdminThreads() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: threads, isLoading } = useListAdminThreads();
  const { data: categories } = useListCategories();
  const updateThread = useUpdateThread();
  const deleteThread = useDeleteThread();

  const [editingThread, setEditingThread] = useState<any>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [formData, setFormData] = useState({ title: "", content: "", category: "" });

  const invalidateQueries = () => {
    queryClient.invalidateQueries({ queryKey: getListAdminThreadsQueryKey() });
    queryClient.invalidateQueries({ queryKey: getListThreadsQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetForumStatsQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetRecentActivityQueryKey() });
  };

  const openEdit = (thread: any) => {
    setEditingThread(thread);
    setFormData({ title: thread.title, content: thread.content, category: thread.category });
  };

  const handleUpdate = () => {
    if (!formData.title.trim() || !editingThread) return;
    updateThread.mutate({ id: editingThread.id, data: formData }, {
      onSuccess: () => {
        toast({ title: "Thread updated successfully" });
        setEditingThread(null);
        setFormData({ title: "", content: "", category: "" });
        invalidateQueries();
      },
      onError: () => {
        toast({ title: "Failed to update thread", variant: "destructive" });
      }
    });
  };

  const handleDelete = () => {
    if (!deleteId) return;
    deleteThread.mutate({ id: deleteId }, {
      onSuccess: () => {
        toast({ title: "Thread deleted successfully" });
        setDeleteId(null);
        invalidateQueries();
      },
      onError: () => {
        toast({ title: "Failed to delete thread", variant: "destructive" });
      }
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Link href="/admin" className="text-muted-foreground hover:text-foreground">
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <h1 className="text-3xl font-semibold text-foreground tracking-tight">Threads</h1>
          </div>
          <p className="text-muted-foreground">Moderate community discussions</p>
        </div>
      </div>

      <div className="border border-border rounded-xl bg-card overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-4">
            {[1,2,3,4,5].map(i => <Skeleton key={i} className="h-16 w-full" />)}
          </div>
        ) : threads?.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground">
            No threads found.
          </div>
        ) : (
          <div className="divide-y divide-border">
            {threads?.map((thread: any) => (
              <div key={thread.id} className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 group hover:bg-muted/50 transition-colors">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="inline-flex items-center rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                      {thread.category}
                    </span>
                  </div>
                  <h3 className="font-medium text-lg text-foreground truncate">{thread.title}</h3>
                  <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">{thread.author}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <MessageSquare className="w-3 h-3" />
                      {thread.replyCount} replies
                    </span>
                    <span>•</span>
                    <span>{format(new Date(thread.createdAt), 'MMM d, yyyy')}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button variant="outline" size="sm" onClick={() => openEdit(thread)}>
                    <Pencil className="w-4 h-4 mr-2" />
                    Edit
                  </Button>
                  <Link href={`/threads/${thread.id}`}>
                    <Button variant="outline" size="sm">
                      View
                    </Button>
                  </Link>
                  <Button variant="destructive" size="sm" onClick={() => setDeleteId(thread.id)}>
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Dialog open={!!editingThread} onOpenChange={(open) => {
        if (!open) {
          setEditingThread(null);
          setFormData({ title: "", content: "", category: "" });
        }
      }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Thread</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Title</label>
              <Input value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Category</label>
              <Select value={formData.category} onValueChange={(val) => setFormData({ ...formData, category: val })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {categories?.map(c => (
                    <SelectItem key={c.name} value={c.name}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Content</label>
              <Textarea value={formData.content} onChange={e => setFormData({ ...formData, content: e.target.value })} rows={6} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingThread(null)}>Cancel</Button>
            <Button onClick={handleUpdate} disabled={updateThread.isPending || !formData.title.trim()}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Thread?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this thread? This action cannot be undone and will permanently remove all associated replies.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
