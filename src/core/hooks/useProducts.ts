import { useQuery } from "@tanstack/react-query";
import { diffsome } from "@/core/lib/diffsome";
import type { Product } from "@diffsome/sdk";

export type { Product } from "@diffsome/sdk";

interface UseProductsOptions {
  page?: number;
  limit?: number;
}

export const useProducts = (options: UseProductsOptions = {}) => {
  const { page = 1, limit } = options;
  return useQuery({
    queryKey: ["products", page, limit],
    queryFn: async () => {
      const params: Record<string, any> = { page };
      if (limit) params.per_page = limit;
      const response = await diffsome.shop.listProducts(params);
      return response;
    },
  });
};

export const useProduct = (idOrSlug: number | string) => {
  return useQuery({
    queryKey: ["product", idOrSlug],
    queryFn: async () => {
      const product = await diffsome.shop.getProduct(idOrSlug);
      return product;
    },
    enabled: !!idOrSlug,
  });
};
