import { useQuery } from "@tanstack/react-query";
import { diffsome } from "@/core/lib/diffsome";

export function useBoards() {
  return useQuery({
    queryKey: ["boards"],
    queryFn: async () => {
      const boards = await diffsome.boards.list();
      return boards;
    },
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
}

export function useBoard(slug: string) {
  return useQuery({
    queryKey: ["board", slug],
    queryFn: async () => {
      const board = await diffsome.boards.get(slug);
      return board;
    },
    enabled: !!slug,
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
}
