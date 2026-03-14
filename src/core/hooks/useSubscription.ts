import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { diffsome } from "@/core/lib/diffsome";
import type { MemberSubscription, CreateSubscriptionData, Product } from "@diffsome/sdk";

export type { MemberSubscription, SubscriptionPlan, SubscriptionStatus, SubscriptionInterval } from "@diffsome/sdk";

// Get subscription products
export const useSubscriptionProducts = (page: number = 1) => {
  return useQuery({
    queryKey: ["subscription-products", page],
    queryFn: async () => {
      const response = await diffsome.shop.getSubscriptionProducts({ page });
      return response.data;
    },
  });
};

// Get my subscriptions
export const useMySubscriptions = (enabled: boolean = true) => {
  return useQuery({
    queryKey: ["my-subscriptions", enabled],
    queryFn: async () => {
      const result = await diffsome.shop.getSubscriptions();
      console.log("Subscriptions fetched:", result);
      return result;
    },
    enabled,
    staleTime: 0,
  });
};

// Get single subscription
export const useSubscription = (id: number) => {
  return useQuery({
    queryKey: ["subscription", id],
    queryFn: async () => {
      return diffsome.shop.getSubscription(id);
    },
    enabled: !!id,
  });
};

// Create subscription
export const useCreateSubscription = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateSubscriptionData) => {
      return diffsome.shop.createSubscription(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-subscriptions"] });
    },
  });
};

// Cancel subscription
export const useCancelSubscription = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, immediately = false }: { id: number; immediately?: boolean }) => {
      return diffsome.shop.cancelSubscription(id, immediately);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-subscriptions"] });
    },
  });
};

// Pause subscription
export const usePauseSubscription = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      return diffsome.shop.pauseSubscription(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-subscriptions"] });
    },
  });
};

// Resume subscription
export const useResumeSubscription = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      return diffsome.shop.resumeSubscription(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-subscriptions"] });
    },
  });
};

// Setup intent for payment method
export const useSetupIntent = () => {
  return useMutation({
    mutationFn: async () => {
      return diffsome.shop.createSetupIntent();
    },
  });
};

// Create subscription checkout session (Stripe Checkout)
export const useSubscriptionCheckout = () => {
  return useMutation({
    mutationFn: async (data: { plan_id: number; success_url: string; cancel_url: string }) => {
      return diffsome.shop.createSubscriptionCheckout(data);
    },
  });
};

// Verify subscription checkout session
export const useVerifySubscriptionCheckout = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (session_id: string) => {
      return diffsome.shop.verifySubscriptionCheckout(session_id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-subscriptions"] });
    },
  });
};
