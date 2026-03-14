import { useState, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { useAuth } from "@/core/providers/AuthProvider";
import { usePostDetail } from "@/core/hooks/usePostDetail";
import { useUpdatePost } from "@/core/hooks/useUpdatePost";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/core/hooks/use-toast";
import { ArrowLeft, Loader2, Edit } from "lucide-react";
import { z } from "zod";

const postSchema = z.object({
  title: z.string().min(1, "Please enter a title.").max(255, "Title must be 255 characters or less."),
  content: z.string().min(1, "Please enter content."),
});

function EditPostSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <Skeleton className="h-5 w-40 mb-6" />
        <Card className="border-border/50 shadow-lg">
          <CardHeader>
            <Skeleton className="h-8 w-32" />
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Skeleton className="h-4 w-12" />
              <Skeleton className="h-10 w-full" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-12" />
              <Skeleton className="h-[300px] w-full" />
            </div>
            <div className="flex justify-end gap-2">
              <Skeleton className="h-10 w-20" />
              <Skeleton className="h-10 w-24" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

const EditPost = () => {
  const { id } = useParams<{ id: string }>();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [errors, setErrors] = useState<{ title?: string; content?: string }>({});
  const [isInitialized, setIsInitialized] = useState(false);

  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { data, isLoading, error } = usePostDetail(id || "");
  const updatePost = useUpdatePost(id || "");

  // Check if the post belongs to the current user (is_mine field from SDK)
  const isOwner = data?.data?.is_mine ?? false;

  useEffect(() => {
    if (data?.data && !isInitialized) {
      setTitle(data.data.title);
      setContent(data.data.content);
      setIsInitialized(true);
    }
  }, [data, isInitialized]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = postSchema.safeParse({ title, content });
    if (!result.success) {
      const fieldErrors: { title?: string; content?: string } = {};
      result.error.errors.forEach((err) => {
        if (err.path[0] === "title") fieldErrors.title = err.message;
        if (err.path[0] === "content") fieldErrors.content = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    if (!isAuthenticated) {
      toast({
        title: "Login Required",
        description: "Please log in to edit this post.",
        variant: "destructive",
      });
      navigate("/login");
      return;
    }

    try {
      await updatePost.mutateAsync({ title, content });

      toast({
        title: "Post Updated",
        description: "Your post has been successfully updated.",
      });
      navigate(`/posts/${id}`);
    } catch (error) {
      toast({
        title: "Failed to Update",
        description: error instanceof Error ? error.message : "Failed to update post.",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return <EditPostSkeleton />;
  }

  if (error || !data?.data) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md border-destructive/30 bg-destructive/5">
          <CardContent className="pt-6 text-center space-y-4">
            <p className="text-muted-foreground">
              {error?.message || "Post not found."}
            </p>
            <Button variant="outline" asChild>
              <Link to="/">Go Back</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md border-border/50 shadow-lg">
          <CardContent className="pt-6 text-center space-y-4">
            <Edit className="w-12 h-12 text-muted-foreground mx-auto" />
            <p className="text-muted-foreground">Please log in to edit this post.</p>
            <div className="flex gap-2 justify-center">
              <Button variant="outline" asChild>
                <Link to={`/posts/${id}`}>Go Back</Link>
              </Button>
              <Button asChild>
                <Link to="/login">Login</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!isOwner && !isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md border-destructive/30 bg-destructive/5">
          <CardContent className="pt-6 text-center space-y-4">
            <Edit className="w-12 h-12 text-destructive mx-auto" />
            <p className="text-muted-foreground">You can only edit your own posts.</p>
            <Button variant="outline" asChild>
              <Link to={`/posts/${id}`}>Go Back</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <Link
          to={`/posts/${id}`}
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Post
        </Link>

        <Card className="border-border/50 shadow-lg">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-primary/10 rounded-xl">
                <Edit className="w-6 h-6 text-primary" />
              </div>
              <CardTitle className="text-xl font-bold">Edit Post</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  placeholder="Enter title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className={errors.title ? "border-destructive" : ""}
                  disabled={updatePost.isPending}
                />
                {errors.title && (
                  <p className="text-sm text-destructive">{errors.title}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="content">Content</Label>
                <Textarea
                  id="content"
                  placeholder="Enter content"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className={`min-h-[300px] resize-y ${errors.content ? "border-destructive" : ""}`}
                  disabled={updatePost.isPending}
                />
                {errors.content && (
                  <p className="text-sm text-destructive">{errors.content}</p>
                )}
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" asChild>
                  <Link to={`/posts/${id}`}>Cancel</Link>
                </Button>
                <Button type="submit" disabled={updatePost.isPending}>
                  {updatePost.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Updating...
                    </>
                  ) : (
                    "Update"
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default EditPost;
