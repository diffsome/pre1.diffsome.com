import { useMutation, useQueryClient } from "@tanstack/react-query";
import { diffsome } from "@/core/lib/diffsome";
import { useAuth } from "@/core/providers/AuthProvider";

interface UpdateBlogCommentData {
  commentId: string;
  slug: string;
  content: string;
}

export function useUpdateBlogComment() {
  const { token } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: UpdateBlogCommentData) => {
      if (!token) {
        throw new Error("Please log in to continue.");
      }
      diffsome.setToken(token);
      const response = await diffsome.comments.update(Number(data.commentId), {
        content: data.content,
      });
      return response;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["blogComments", variables.slug] });
    },
  });
}
