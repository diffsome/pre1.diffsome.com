import { useMutation, useQueryClient } from "@tanstack/react-query";
import { diffsome } from "@/core/lib/diffsome";
import { useAuth } from "@/core/providers/AuthProvider";

interface CreateBlogCommentData {
  slug: string;
  content: string;
  parentId?: number | null;
}

export function useCreateBlogComment() {
  const { token } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateBlogCommentData) => {
      if (!token) {
        throw new Error("Please log in to continue.");
      }
      diffsome.setToken(token);
      const response = await diffsome.comments.createBlogPost(data.slug, {
        content: data.content,
        parent_id: data.parentId ?? undefined,
      });
      return response;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["blogComments", variables.slug] });
    },
  });
}
