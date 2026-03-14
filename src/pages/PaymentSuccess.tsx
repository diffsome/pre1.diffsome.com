import { useEffect, useState } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { useStripeVerify } from "@/core/hooks/usePayment";
import { useThemeComponents } from "@/core/providers/ThemeProvider";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, Loader2, XCircle } from "lucide-react";

const PaymentSuccess = () => {
  const { Header, Footer } = useThemeComponents();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const verifyPayment = useStripeVerify();

  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [orderNumber, setOrderNumber] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");

  useEffect(() => {
    const sessionId = searchParams.get("session_id");

    if (!sessionId) {
      setStatus("error");
      setErrorMessage("Invalid payment session.");
      return;
    }

    // Verify Stripe payment
    verifyPayment.mutate(
      {
        session_id: sessionId,
      },
      {
        onSuccess: (data) => {
          setStatus("success");
          setOrderNumber(data.order_number);
        },
        onError: (error: any) => {
          setStatus("error");
          setErrorMessage(error.message || "Payment verification failed.");
        },
      }
    );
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
                <h1 className="text-2xl font-bold mb-2">Verifying Payment</h1>
                <p className="text-muted-foreground">
                  Please wait...
                </p>
              </>
            )}

            {status === "success" && (
              <>
                <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-6" />
                <h1 className="text-2xl font-bold mb-2">Payment Complete</h1>
                <p className="text-muted-foreground mb-2">
                  Your order has been successfully processed.
                </p>
                <p className="text-sm text-muted-foreground mb-6">
                  Order #: <span className="font-mono font-semibold">{orderNumber}</span>
                </p>
                <div className="flex flex-col gap-3">
                  <Button asChild>
                    <Link to={`/orders/${orderNumber}`}>View Order Details</Link>
                  </Button>
                  <Button variant="outline" asChild>
                    <Link to="/products">Continue Shopping</Link>
                  </Button>
                </div>
              </>
            )}

            {status === "error" && (
              <>
                <XCircle className="w-16 h-16 text-red-500 mx-auto mb-6" />
                <h1 className="text-2xl font-bold mb-2">Payment Verification Failed</h1>
                <p className="text-muted-foreground mb-6">
                  {errorMessage}
                </p>
                <div className="flex flex-col gap-3">
                  <Button variant="outline" asChild>
                    <Link to="/orders">View Order History</Link>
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

export default PaymentSuccess;
