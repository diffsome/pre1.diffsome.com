import { useQuery } from "@tanstack/react-query";
import { diffsome } from "@/core/lib/diffsome";

export function useForms() {
  return useQuery({
    queryKey: ["forms"],
    queryFn: async () => {
      const forms = await diffsome.forms.list();
      return forms;
    },
    staleTime: 1000 * 60 * 10,
  });
}
