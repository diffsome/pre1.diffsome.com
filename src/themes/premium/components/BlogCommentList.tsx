import { useState } from "react";
import { MessageCircle, User, Clock, Edit, Trash2, Reply, Send, X, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useAuth } from "@/core/providers/AuthProvider";
import { useBlogComments } from "@/core/hooks/useBlogComments";
import { useCreateBlogComment } from "@/core/hooks/useCreateBlogComment";
import { useUpdateBlogComment } from "@/core/hooks/useUpdateBlogComment";
import { useDeleteBlogComment } from "@/core/hooks/useDeleteBlogComment";
import { useToast } from "@/core/hooks/use-toast";
import { Comment, CommentReply } from "@/types/comment";
import { formatDistanceToNow } from "date-fns";
import { enUS } from "date-fns/locale";

interface BlogCommentListProps {
  slug: string;
}

function CommentSkeleton() {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-4 w-16" />
      </div>
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-3/4" />
    </div>
  );
}

interface ReplyItemProps {
  reply: CommentReply;
  slug: string;
  onEdit: (id: string, content: string) => void;
  onDelete: (id: string) => void;
  isAuthenticated: boolean;
}

function ReplyItem({ reply, slug, onEdit, onDelete, isAuthenticated }: ReplyItemProps) {
  const relativeDate = formatDistanceToNow(new Date(reply.created_at), {
    addSuffix: true,
    locale: enUS,
  });

  return (
    <div className="pl-6 border-l-2 border-primary/20 py-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 text-sm text-muted-foreground mb-2">
          <span className="flex items-center gap-1.5">
            <User className="w-3.5 h-3.5" />
            <span className="font-medium text-foreground">{reply.author.name}</span>
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            {relativeDate}
          </span>
        </div>
        {isAuthenticated && (
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-muted-foreground hover:text-foreground"
              onClick={() => onEdit(String(reply.id), reply.content)}
            >
              <Edit className="w-3.5 h-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-muted-foreground hover:text-destructive"
              onClick={() => onDelete(String(reply.id))}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        )}
      </div>
      <p className="text-sm text-foreground/90">{reply.content}</p>
    </div>
  );
}

interface CommentItemProps {
  comment: Comment;
  slug: string;
  onEdit: (id: string, content: string) => void;
  onDelete: (id: string) => void;
  onReply: (parentId: string) => void;
  isAuthenticated: boolean;
}

function CommentItem({ comment, slug, onEdit, onDelete, onReply, isAuthenticated }: CommentItemProps) {
  const relativeDate = formatDistanceToNow(new Date(comment.created_at), {
    addSuffix: true,
    locale: enUS,
  });

  return (
    <div className="py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 text-sm text-muted-foreground mb-3">
          <span className="flex items-center gap-1.5">
            <User className="w-4 h-4 text-primary/70" />
            <span className="font-medium text-foreground">{comment.author.name}</span>
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-primary/70" />
            {relativeDate}
          </span>
        </div>
        {isAuthenticated && (
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-muted-foreground hover:text-foreground"
              onClick={() => onReply(String(comment.id))}
            >
              <Reply className="w-3.5 h-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-muted-foreground hover:text-foreground"
              onClick={() => onEdit(String(comment.id), comment.content)}
            >
              <Edit className="w-3.5 h-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-muted-foreground hover:text-destructive"
              onClick={() => onDelete(String(comment.id))}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        )}
      </div>
      <p className="text-foreground/90 leading-relaxed">{comment.content}</p>

      {comment.replies && comment.replies.length > 0 && (
        <div className="mt-4 space-y-2">
          {comment.replies.map((reply) => (
            <ReplyItem
              key={reply.id}
              reply={reply}
              slug={slug}
              onEdit={onEdit}
              onDelete={onDelete}
              isAuthenticated={isAuthenticated}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function BlogCommentList({ slug }: BlogCommentListProps) {
  const { isAuthenticated } = useAuth();
  const { data, isLoading, isError } = useBlogComments(slug);
  const createComment = useCreateBlogComment();
  const updateComment = useUpdateBlogComment();
  const deleteComment = useDeleteBlogComment();
  const { toast } = useToast();

  const [newComment, setNewComment] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleCreateComment = async () => {
    if (!newComment.trim()) return;

    try {
      await createComment.mutateAsync({
        slug,
        content: newComment.trim(),
      });
      setNewComment("");
      toast({
        title: "Comment posted",
        description: "Your comment has been added.",
      });
    } catch (error) {
      toast({
        title: "Failed to post comment",
        description: error instanceof Error ? error.message : "Failed to post comment.",
        variant: "destructive",
      });
    }
  };

  const handleCreateReply = async () => {
    if (!replyContent.trim() || !replyingTo) return;

    try {
      await createComment.mutateAsync({
        slug,
        content: replyContent.trim(),
        parentId: parseInt(replyingTo),
      });
      setReplyContent("");
      setReplyingTo(null);
      toast({
        title: "Reply posted",
        description: "Your reply has been added.",
      });
    } catch (error) {
      toast({
        title: "Failed to post reply",
        description: error instanceof Error ? error.message : "Failed to post reply.",
        variant: "destructive",
      });
    }
  };

  const handleEdit = (id: string, content: string) => {
    setEditingId(id);
    setEditContent(content);
  };

  const handleUpdateComment = async () => {
    if (!editContent.trim() || !editingId) return;

    try {
      await updateComment.mutateAsync({
        commentId: editingId,
        slug,
        content: editContent.trim(),
      });
      setEditingId(null);
      setEditContent("");
      toast({
        title: "Comment updated",
        description: "Your comment has been updated.",
      });
    } catch (error) {
      toast({
        title: "Failed to update comment",
        description: error instanceof Error ? error.message : "Failed to update comment.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteClick = (id: string) => {
    setDeletingId(id);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deletingId) return;

    try {
      await deleteComment.mutateAsync({
        commentId: deletingId,
        slug,
      });
      toast({
        title: "Comment deleted",
        description: "Your comment has been deleted.",
      });
    } catch (error) {
      toast({
        title: "Failed to delete comment",
        description: error instanceof Error ? error.message : "Failed to delete comment.",
        variant: "destructive",
      });
    }
    setDeleteDialogOpen(false);
    setDeletingId(null);
  };

  return (
    <>
      <Card className="border-border/50 shadow-lg mt-8">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-lg">
            <MessageCircle className="w-5 h-5 text-primary" />
            Comments
            {data?.data && (
              <span className="text-sm font-normal text-muted-foreground">
                ({data.data.length})
              </span>
            )}
          </CardTitle>
        </CardHeader>
        <Separator />
        <CardContent className="pt-4">
          {/* Comment Form */}
          {isAuthenticated ? (
            <div className="mb-6">
              <Textarea
                placeholder="Write a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="min-h-[80px] resize-none"
                maxLength={1000}
              />
              <div className="flex justify-end mt-2">
                <Button
                  onClick={handleCreateComment}
                  disabled={!newComment.trim() || createComment.isPending}
                  size="sm"
                  className="gap-1.5"
                >
                  {createComment.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  Post
                </Button>
              </div>
            </div>
          ) : (
            <div className="mb-6 p-4 bg-muted/50 rounded-lg text-center">
              <p className="text-sm text-muted-foreground">
                Please log in to write a comment.
              </p>
            </div>
          )}

          {/* Edit Form */}
          {editingId && (
            <div className="mb-6 p-4 bg-muted/50 rounded-lg">
              <p className="text-sm font-medium mb-2">Edit Comment</p>
              <Textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="min-h-[80px] resize-none"
                maxLength={1000}
              />
              <div className="flex justify-end gap-2 mt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setEditingId(null);
                    setEditContent("");
                  }}
                >
                  <X className="w-4 h-4 mr-1" />
                  Cancel
                </Button>
                <Button
                  onClick={handleUpdateComment}
                  disabled={!editContent.trim() || updateComment.isPending}
                  size="sm"
                >
                  {updateComment.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-1" />
                  ) : (
                    <Edit className="w-4 h-4 mr-1" />
                  )}
                  Update
                </Button>
              </div>
            </div>
          )}

          {/* Reply Form */}
          {replyingTo && (
            <div className="mb-6 p-4 bg-muted/50 rounded-lg">
              <p className="text-sm font-medium mb-2">Write a Reply</p>
              <Textarea
                value={replyContent}
                onChange={(e) => setReplyContent(e.target.value)}
                className="min-h-[80px] resize-none"
                placeholder="Write a reply..."
                maxLength={1000}
              />
              <div className="flex justify-end gap-2 mt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setReplyingTo(null);
                    setReplyContent("");
                  }}
                >
                  <X className="w-4 h-4 mr-1" />
                  Cancel
                </Button>
                <Button
                  onClick={handleCreateReply}
                  disabled={!replyContent.trim() || createComment.isPending}
                  size="sm"
                >
                  {createComment.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-1" />
                  ) : (
                    <Reply className="w-4 h-4 mr-1" />
                  )}
                  Reply
                </Button>
              </div>
            </div>
          )}

          {isLoading && (
            <div className="space-y-6">
              <CommentSkeleton />
              <CommentSkeleton />
            </div>
          )}

          {isError && (
            <p className="text-sm text-muted-foreground text-center py-6">
              Failed to load comments.
            </p>
          )}

          {data?.data && data.data.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-6">
              No comments yet.
            </p>
          )}

          {data?.data && data.data.length > 0 && (
            <div className="divide-y divide-border/50">
              {data.data.map((comment) => (
                <CommentItem
                  key={comment.id}
                  comment={comment}
                  slug={slug}
                  onEdit={handleEdit}
                  onDelete={handleDeleteClick}
                  onReply={(parentId) => setReplyingTo(parentId)}
                  isAuthenticated={isAuthenticated}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Comment</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this comment? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              disabled={deleteComment.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteComment.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
