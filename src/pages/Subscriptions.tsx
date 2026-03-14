import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useThemeComponents } from "@/core/providers/ThemeProvider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/core/providers/AuthProvider";
import { diffsome } from "@/core/lib/diffsome";
import { Check, Sparkles, Zap, Crown, ArrowRight, Loader2, CreditCard } from "lucide-react";
import { toast } from "sonner";
import type { Product, SubscriptionPlan } from "@diffsome/sdk";

const Subscriptions = () => {
  const { Header, Footer } = useThemeComponents();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [selectedPlan, setSelectedPlan] = useState<number | null>(null);
  const [isSubscribing, setIsSubscribing] = useState(false);

  const { data: products, isLoading, error } = useQuery({
    queryKey: ["subscription-products"],
    queryFn: async () => {
      const response = await diffsome.shop.listProducts({ type: "subscription" });
      return response.data as Product[];
    },
  });

  const handleSubscribe = async (product: Product, plan?: SubscriptionPlan) => {
    if (!isAuthenticated) {
      toast.info("Please sign in to subscribe");
      navigate("/login", { state: { from: "/subscriptions" } });
      return;
    }

    if (!plan?.id) {
      toast.error("Please select a subscription plan");
      return;
    }

    const planId = plan.id;
    setSelectedPlan(planId);
    setIsSubscribing(true);

    try {
      // Create Stripe Checkout session for subscription
      const baseUrl = window.location.origin;
      const result = await diffsome.shop.createSubscriptionCheckout({
        plan_id: plan.id,
        success_url: `${baseUrl}/subscription/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${baseUrl}/subscriptions`,
      });

      if (result.url) {
        // Redirect to Stripe Checkout
        window.location.href = result.url;
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to create subscription checkout");
    } finally {
      setIsSubscribing(false);
      setSelectedPlan(null);
    }
  };

  const getPlanIcon = (index: number) => {
    const icons = [Zap, Sparkles, Crown];
    return icons[index % icons.length];
  };

  const getPlanColor = (index: number) => {
    const colors = [
      "from-blue-500 to-cyan-500",
      "from-violet-500 to-purple-500",
      "from-amber-500 to-orange-500",
    ];
    return colors[index % colors.length];
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      {/* Hero Section */}
      <section className="gradient-bg py-16 md:py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center">
          <Badge className="mb-4 bg-primary/10 text-primary hover:bg-primary/10">
            <Sparkles className="w-3 h-3 mr-1" />
            Premium Subscriptions
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            Unlock Premium
            <span className="gradient-text block mt-2">Features & Content</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Get unlimited access to exclusive content, premium features, and priority support
            with our flexible subscription plans.
          </p>
        </div>
      </section>

      {/* Plans Section */}
      <section className="flex-1 py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : error ? (
            <div className="text-center py-20">
              <p className="text-muted-foreground">Failed to load subscription plans</p>
            </div>
          ) : !products?.length ? (
            <div className="text-center py-20">
              <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-4">
                <CreditCard className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground">No subscription plans available</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product, index) => {
                const Icon = getPlanIcon(index);
                const gradientColor = getPlanColor(index);
                const isPopular = index === 1;
                const plans = (product.subscription_plans as SubscriptionPlan[]) || [];
                const mainPlan = plans[0];

                return (
                  <Card
                    key={product.id}
                    className={`relative overflow-hidden hover-lift ${
                      isPopular ? "border-primary shadow-xl" : ""
                    }`}
                  >
                    {isPopular && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10">
                        <Badge className="gradient-primary text-white border-0 shadow-lg">
                          Most Popular
                        </Badge>
                      </div>
                    )}

                    {/* Thumbnail */}
                    {product.thumbnail && (
                      <div className="aspect-[2/1] overflow-hidden">
                        <img
                          src={product.thumbnail}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    <CardContent className="p-6">
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradientColor} flex items-center justify-center mb-4 shadow-lg`}>
                        <Icon className="w-6 h-6 text-white" />
                      </div>

                      <h3 className="text-xl font-bold text-foreground mb-2">{product.name}</h3>

                      {product.description && (
                        <p className="text-sm text-muted-foreground mb-4">{product.description}</p>
                      )}

                      <div className="flex items-baseline gap-1 mb-6">
                        <span className="text-4xl font-bold text-foreground">
                          ${product.sale_price.toFixed(0)}
                        </span>
                        <span className="text-muted-foreground">
                          /{mainPlan?.interval_label || 'month'}
                        </span>
                      </div>

                      {mainPlan?.trial_days && mainPlan.trial_days > 0 && (
                        <Badge variant="secondary" className="mb-4 bg-green-50 text-green-700">
                          {mainPlan.trial_days}-day free trial
                        </Badge>
                      )}

                      {mainPlan?.features && mainPlan.features.length > 0 && (
                        <ul className="space-y-3 mb-6">
                          {mainPlan.features.map((feature, idx) => (
                            <li key={idx} className="flex items-start gap-3">
                              <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                                <Check className="w-3 h-3 text-green-600" />
                              </div>
                              <span className="text-muted-foreground text-sm">{feature}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      <Button
                        className={`w-full ${isPopular ? "gradient-primary" : ""}`}
                        variant={isPopular ? "default" : "outline"}
                        onClick={() => handleSubscribe(product, mainPlan)}
                        disabled={isSubscribing && selectedPlan === (mainPlan?.id || product.id)}
                      >
                        {isSubscribing && selectedPlan === (mainPlan?.id || product.id) ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Processing...
                          </>
                        ) : (
                          <>
                            Subscribe Now
                            <ArrowRight className="w-4 h-4 ml-2" />
                          </>
                        )}
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 bg-muted/50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <h2 className="text-2xl font-bold text-foreground text-center mb-10">
            Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            {[
              {
                q: "Can I cancel my subscription anytime?",
                a: "Yes, you can cancel your subscription at any time. You'll continue to have access until the end of your billing period.",
              },
              {
                q: "Is there a free trial?",
                a: "Some of our plans offer a free trial period. Check the plan details for specific trial offerings.",
              },
              {
                q: "How do I manage my subscription?",
                a: "You can manage your subscription from your account dashboard, including upgrading, downgrading, or canceling.",
              },
            ].map((faq, index) => (
              <Card key={index}>
                <CardContent className="p-6">
                  <h3 className="font-semibold text-foreground mb-2">{faq.q}</h3>
                  <p className="text-muted-foreground text-sm">{faq.a}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Subscriptions;
