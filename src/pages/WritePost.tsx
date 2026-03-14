import { useState } from "react";
import { useNavigate, Link, useParams } from "react-router-dom";
import { useAuth } from "@/core/providers/AuthProvider";
import { useCreatePost } from "@/core/hooks/useCreatePost";
import { useBoard } from "@/core/hooks/useBoards";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/core/hooks/use-toast";
import { ArrowLeft, Loader2, FileText } from "lucide-react";
import { z } from "zod";

const postSchema = z.object({
  title: z.string().min(1, "Please enter a title.").max(255, "Title must be 255 characters or less."),
  content: z.string().min(1, "Please enter content."),
});

const WritePost = () => {
  const { boardSlug } = useParams<{ boardSlug: string }>();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [errors, setErrors] = useState<{ title?: string; content?: string }>({});

  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const createPost = useCreatePost();
  const { data: board, isLoading: boardLoading } = useBoard(boardSlug || "");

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
        description: "Please log in to write a post.",
        variant: "destructive",
      });
      navigate("/login");
      return;
    }

    if (!board) {
      toast({
        title: "Error",
        description: "Could not load board information.",
        variant: "destructive",
      });
      return;
    }

    try {
      await createPost.mutateAsync({
        board_id: board.id,
        title,
        content,
      });

      toast({
        title: "Post Created",
        description: "Your post has been successfully created.",
      });
      navigate(`/`);
    } catch (error) {
      toast({
        title: "Failed to Create Post",
        description: error instanceof Error ? error.message : "Failed to create post.",
        variant: "destructive",
      });
    }
  };

  if (boardLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md border-border/50 shadow-lg">
          <CardContent className="pt-6 text-center space-y-4">
            <FileText className="w-12 h-12 text-muted-foreground mx-auto" />
            <p className="text-muted-foreground">Please log in to write a post.</p>
            <div className="flex gap-2 justify-center">
              <Button variant="outline" asChild>
                <Link to="/">Go Back</Link>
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

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Board
        </Link>

        <Card className="border-border/50 shadow-lg">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-primary/10 rounded-xl">
                <FileText className="w-6 h-6 text-primary" />
              </div>
              <CardTitle className="text-xl font-bold">
                {board?.name ? `Write in ${board.name}` : "Write New Post"}
              </CardTitle>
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
                  disabled={createPost.isPending}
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
                  disabled={createPost.isPending}
                />
                {errors.content && (
                  <p className="text-sm text-destructive">{errors.content}</p>
                )}
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" asChild>
                  <Link to="/">Cancel</Link>
                </Button>
                <Button type="submit" disabled={createPost.isPending}>
                  {createPost.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Posting...
                    </>
                  ) : (
                    "Post"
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

export default WritePost;
