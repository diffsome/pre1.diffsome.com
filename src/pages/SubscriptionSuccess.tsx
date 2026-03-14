import { useEffect, useState } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { useVerifySubscriptionCheckout } from "@/core/hooks/useSubscription";
import { useThemeComponents } from "@/core/providers/ThemeProvider";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, Loader2, XCircle, RefreshCw } from "lucide-react";

const SubscriptionSuccess = () => {
  const { Header, Footer } = useThemeComponents();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const verifyCheckout = useVerifySubscriptionCheckout();

  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [subscriptionName, setSubscriptionName] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");

  useEffect(() => {
    const sessionId = searchParams.get("session_id");

    if (!sessionId) {
      setStatus("error");
      setErrorMessage("Invalid session.");
      return;
    }

    // Verify subscription checkout
    verifyCheckout.mutate(sessionId, {
      onSuccess: (data) => {
        setStatus("success");
        setSubscriptionName(data.subscription.plan?.name || data.subscription.product?.name || "Subscription");
      },
      onError: (error: any) => {
        setStatus("error");
        setErrorMessage(error.message || "Failed to verify subscription.");
      },
    });
  }, [searchParams]);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1 max-w-lg mx-auto px-4 py-12 w-full flex items-center justify-center">
        <Card className="w-full">
          <CardContent className="p-8 text-center">
            {status === "loading" && (
              <>
                <Loader2 className="w-16 h-16 text-primary mx-auto mb-6 animate-spin" />
                <h1 className="text-2xl font-bold mb-2">Activating Subscription</h1>
                <p className="text-muted-foreground">
                  Please wait while we set up your subscription...
                </p>
              </>
            )}

            {status === "success" && (
              <>
                <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-6" />
                <h1 className="text-2xl font-bold mb-2">Subscription Active!</h1>
                <p className="text-muted-foreground mb-2">
                  Your subscription has been successfully activated.
                </p>
                <p className="text-sm text-muted-foreground mb-6">
                  Plan: <span className="font-semibold">{subscriptionName}</span>
                </p>
                <div className="flex flex-col gap-3">
                  <Button asChild>
                    <Link to="/my/subscriptions">
                      <RefreshCw className="w-4 h-4 mr-2" />
                      View My Subscriptions
                    </Link>
                  </Button>
                  <Button variant="outline" asChild>
                    <Link to="/">Back to Home</Link>
                  </Button>
                </div>
              </>
            )}

            {status === "error" && (
              <>
                <XCircle className="w-16 h-16 text-red-500 mx-auto mb-6" />
                <h1 className="text-2xl font-bold mb-2">Subscription Failed</h1>
                <p className="text-muted-foreground mb-6">
                  {errorMessage}
                </p>
                <div className="flex flex-col gap-3">
                  <Button asChild>
                    <Link to="/subscriptions">Try Again</Link>
                  </Button>
                  <Button variant="ghost" asChild>
                    <Link to="/">Back to Home</Link>
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
};

export default SubscriptionSuccess;
