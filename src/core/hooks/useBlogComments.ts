import { useQuery } from "@tanstack/react-query";
import { diffsome } from "@/core/lib/diffsome";

export function useBlogComments(slug: string) {
  return useQuery({
    queryKey: ["blogComments", slug],
    queryFn: async () => {
      const response = await diffsome.comments.blogPost(slug);
      // Use response directly if array, otherwise use response.data
      const comments = Array.isArray(response) ? response : (response.data ?? []);
      return { data: comments };
    },
    enabled: !!slug,
  });
}
