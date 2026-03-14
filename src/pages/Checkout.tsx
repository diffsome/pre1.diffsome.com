import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "@/core/hooks/useCart";
import { useCreateOrder } from "@/core/hooks/useOrder";
import { usePaymentStatus, useStripeCheckout } from "@/core/hooks/usePayment";
import { useAuth } from "@/core/providers/AuthProvider";
import { useThemeComponents } from "@/core/providers/ThemeProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, ShoppingCart, Loader2, ImageOff, CreditCard } from "lucide-react";
import { useToast } from "@/core/hooks/use-toast";

const Checkout = () => {
  const { Header, Footer, LoadingState } = useThemeComponents();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { data: cart, isLoading: cartLoading } = useCart();
  const { data: paymentStatus } = usePaymentStatus();
  const createOrder = useCreateOrder();
  const stripeCheckout = useStripeCheckout();

  const [isProcessing, setIsProcessing] = useState(false);
  const [formData, setFormData] = useState({
    orderer_name: "",
    orderer_email: "",
    orderer_phone: "",
    shipping_name: "",
    shipping_phone: "",
    shipping_zipcode: "",
    shipping_address: "",
    shipping_address_detail: "",
    shipping_memo: "",
  });

  const [sameAsOrderer, setSameAsOrderer] = useState(true);

  // Pre-fill with user info
  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        orderer_name: user.name || "",
        orderer_email: user.email || "",
        orderer_phone: user.phone || "",
        shipping_name: user.name || "",
        shipping_phone: user.phone || "",
      }));
    }
  }, [user]);

  // Sync shipping info with orderer info
  useEffect(() => {
    if (sameAsOrderer) {
      setFormData((prev) => ({
        ...prev,
        shipping_name: prev.orderer_name,
        shipping_phone: prev.orderer_phone,
      }));
    }
  }, [sameAsOrderer, formData.orderer_name, formData.orderer_phone]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const formatPrice = (price: number) => {
    return "$" + new Intl.NumberFormat("en-US").format(price);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!cart || cart.items.length === 0) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Your cart is empty.",
      });
      return;
    }

    // Validation
    if (!formData.orderer_name || !formData.orderer_email || !formData.orderer_phone) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please fill in all orderer information.",
      });
      return;
    }

    if (!formData.shipping_name || !formData.shipping_phone || !formData.shipping_zipcode || !formData.shipping_address) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please fill in all shipping information.",
      });
      return;
    }

    setIsProcessing(true);

    try {
      // 1. Create order
      const order = await createOrder.mutateAsync(formData);

      // 2. Check if Stripe payment is available
      if (paymentStatus?.stripe?.available) {
        // Create Stripe Checkout Session
        const baseUrl = window.location.origin;
        const checkoutData = await stripeCheckout.mutateAsync({
          order_number: order.order_number,
          success_url: `${baseUrl}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
          cancel_url: `${baseUrl}/payment/fail?order_number=${order.order_number}`,
        });

        // Redirect to Stripe Checkout
        window.location.href = checkoutData.url;
      } else {
        // No payment gateway configured - just complete order
        toast({
          title: "Order Complete",
          description: `Order number: ${order.order_number}`,
        });
        navigate(`/orders/${order.order_number}`);
      }
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Order Failed",
        description: err.message || "An error occurred while processing your order.",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  if (authLoading || cartLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <div className="flex-1 max-w-4xl mx-auto px-4 py-12 w-full">
          <LoadingState />
        </div>
        <Footer />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <div className="flex-1 max-w-4xl mx-auto px-4 py-12 w-full">
          <Card>
            <CardContent className="p-12 text-center">
              <h2 className="text-xl font-semibold mb-4">Login Required</h2>
              <p className="text-muted-foreground mb-6">Please log in to place an order.</p>
              <Button asChild>
                <Link to="/login">Log In</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  const items = cart?.items || [];
  const subtotal = cart?.subtotal || 0;
  const shippingFee = cart?.shipping_fee || 0;
  const total = cart?.total || subtotal;
  const shippingInfo = cart?.shipping_info;

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <div className="flex-1 max-w-4xl mx-auto px-4 py-12 w-full">
          <Card>
            <CardContent className="p-12 text-center">
              <ShoppingCart className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-4">Your cart is empty</h2>
              <p className="text-muted-foreground mb-6">Add some products before placing an order.</p>
              <Button asChild>
                <Link to="/products">Go Shopping</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1 max-w-4xl mx-auto px-4 py-12 w-full">
        {/* Back button */}
        <Button variant="ghost" size="sm" asChild className="mb-6">
          <Link to="/cart">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Cart
          </Link>
        </Button>

        <h1 className="text-2xl font-bold mb-8">Checkout</h1>

        <form onSubmit={handleSubmit}>
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Order Form */}
            <div className="lg:col-span-2 space-y-6">
              {/* Orderer Info */}
              <Card>
                <CardHeader>
                  <CardTitle>Orderer Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="orderer_name">Name *</Label>
                      <Input
                        id="orderer_name"
                        name="orderer_name"
                        value={formData.orderer_name}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="orderer_phone">Phone *</Label>
                      <Input
                        id="orderer_phone"
                        name="orderer_phone"
                        type="tel"
                        placeholder="123-456-7890"
                        value={formData.orderer_phone}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="orderer_email">Email *</Label>
                    <Input
                      id="orderer_email"
                      name="orderer_email"
                      type="email"
                      value={formData.orderer_email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Shipping Info */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    Shipping Information
                    <label className="flex items-center gap-2 text-sm font-normal cursor-pointer">
                      <input
                        type="checkbox"
                        checked={sameAsOrderer}
                        onChange={(e) => setSameAsOrderer(e.target.checked)}
                        className="rounded"
                      />
                      Same as orderer
                    </label>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="shipping_name">Recipient *</Label>
                      <Input
                        id="shipping_name"
                        name="shipping_name"
                        value={formData.shipping_name}
                        onChange={handleChange}
                        disabled={sameAsOrderer}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="shipping_phone">Phone *</Label>
                      <Input
                        id="shipping_phone"
                        name="shipping_phone"
                        type="tel"
                        placeholder="123-456-7890"
                        value={formData.shipping_phone}
                        onChange={handleChange}
                        disabled={sameAsOrderer}
                        required
                      />
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="space-y-2">
                      <Label htmlFor="shipping_zipcode">Zip Code *</Label>
                      <Input
                        id="shipping_zipcode"
                        name="shipping_zipcode"
                        placeholder="12345"
                        value={formData.shipping_zipcode}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    <div className="space-y-2 sm:col-span-2">
                      <Label htmlFor="shipping_address">Address *</Label>
                      <Input
                        id="shipping_address"
                        name="shipping_address"
                        placeholder="Street address"
                        value={formData.shipping_address}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="shipping_address_detail">Address Line 2</Label>
                    <Input
                      id="shipping_address_detail"
                      name="shipping_address_detail"
                      placeholder="Apt, Suite, Unit"
                      value={formData.shipping_address_detail}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="shipping_memo">Delivery Notes</Label>
                    <Textarea
                      id="shipping_memo"
                      name="shipping_memo"
                      placeholder="Enter any special delivery instructions"
                      value={formData.shipping_memo}
                      onChange={handleChange}
                      rows={3}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <Card className="sticky top-24">
                <CardHeader>
                  <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Product List */}
                  <div className="space-y-3 max-h-64 overflow-y-auto">
                    {items.map((item: any) => (
                      <div key={item.id} className="flex gap-3">
                        <div className="w-16 h-16 rounded bg-muted flex-shrink-0 overflow-hidden">
                          {item.thumbnail ? (
                            <img
                              src={item.thumbnail}
                              alt={item.product_name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <ImageOff className="w-6 h-6 text-muted-foreground/30" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{item.product_name}</p>
                          {item.variant_name && (
                            <p className="text-xs text-muted-foreground">{item.variant_name}</p>
                          )}
                          <p className="text-sm">
                            {formatPrice(item.price)} x {item.quantity}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <Separator />

                  {/* Price Summary */}
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span>{formatPrice(subtotal)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Shipping</span>
                      <span>
                        {shippingInfo?.is_free ? (
                          <span className="text-green-600">Free</span>
                        ) : (
                          formatPrice(shippingFee)
                        )}
                      </span>
                    </div>
                    {shippingInfo?.free_shipping_applied && (
                      <div className="text-xs text-green-600">
                        Free shipping applied
                      </div>
                    )}
                  </div>

                  <Separator />

                  <div className="flex justify-between font-semibold">
                    <span>Total</span>
                    <span className="text-lg text-primary">{formatPrice(total)}</span>
                  </div>

                  <Button
                    type="submit"
                    className="w-full"
                    size="lg"
                    disabled={isProcessing}
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <CreditCard className="w-4 h-4 mr-2" />
                        Pay {formatPrice(total)}
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </form>
      </main>
      <Footer />
    </div>
  );
};

export default Checkout;
