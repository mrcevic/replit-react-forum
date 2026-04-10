import { useLocation, Link } from "wouter";
import { useCreateThread, useListCategories, getListThreadsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Send } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const threadSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters").max(100),
  author: z.string().min(2, "Name must be at least 2 characters").max(50),
  category: z.string().min(1, "Please select a category"),
  content: z.string().min(20, "Please provide more details (at least 20 characters)").max(5000),
});

type ThreadFormValues = z.infer<typeof threadSchema>;

export default function NewThread() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: categories } = useListCategories();
  const createThread = useCreateThread();

  const form = useForm<ThreadFormValues>({
    resolver: zodResolver(threadSchema),
    defaultValues: {
      title: "",
      author: "",
      category: "",
      content: "",
    },
  });

  const onSubmit = (data: ThreadFormValues) => {
    createThread.mutate(
      { data },
      {
        onSuccess: (newThread) => {
          toast({
            title: "Discussion started",
            description: "Your topic has been posted successfully.",
          });
          queryClient.invalidateQueries({ queryKey: getListThreadsQueryKey() });
          setLocation(`/threads/${newThread.id}`);
        },
        onError: () => {
          toast({
            title: "Error",
            description: "Could not create discussion. Please try again.",
            variant: "destructive",
          });
        }
      }
    );
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-3xl mx-auto pb-12">
      <Link href="/threads" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to discussions
      </Link>

      <div className="space-y-2">
        <h1 className="text-3xl md:text-4xl font-serif font-bold text-foreground">Start a New Topic</h1>
        <p className="text-muted-foreground text-lg">Share a question, idea, or thought with the community.</p>
      </div>

      <div className="bg-card rounded-xl border border-border shadow-sm p-6 md:p-8">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-semibold">Title</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="What do you want to discuss?" 
                      className="h-12 text-lg bg-background" 
                      {...field} 
                    />
                  </FormControl>
                  <FormDescription>Keep it clear and concise.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="author"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-base font-semibold">Your Name</FormLabel>
                    <FormControl>
                      <Input placeholder="How should we call you?" className="bg-background" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-base font-semibold">Category</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="bg-background">
                          <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {categories?.map((cat) => (
                          <SelectItem key={cat.name} value={cat.name}>
                            {cat.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-semibold">Details</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Elaborate on your topic. Be kind and constructive..." 
                      className="min-h-[200px] resize-y bg-background text-base" 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex items-center justify-between pt-4 border-t border-border">
              <Link href="/threads">
                <Button type="button" variant="ghost" className="text-muted-foreground">
                  Cancel
                </Button>
              </Link>
              <Button type="submit" disabled={createThread.isPending} size="lg" className="min-w-[160px]">
                {createThread.isPending ? "Posting..." : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Post Topic
                  </>
                )}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}