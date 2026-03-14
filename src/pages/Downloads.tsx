import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useThemeComponents } from "@/core/providers/ThemeProvider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { diffsome } from "@/core/lib/diffsome";
import { useAddToCart } from "@/core/hooks/useCart";
import { Download, FileText, Image, Video, Music, Archive, Loader2, ShoppingCart, Eye } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@diffsome/sdk";

const Downloads = () => {
  const { Header, Footer } = useThemeComponents();
  const navigate = useNavigate();
  const addToCart = useAddToCart();

  const { data: products, isLoading, error } = useQuery({
    queryKey: ["digital-products"],
    queryFn: async () => {
      const response = await diffsome.shop.listProducts({ type: "digital" });
      return response.data as Product[];
    },
  });

  const handleAddToCart = async (product: Product) => {
    try {
      await addToCart.mutateAsync({
        product_id: product.id,
        quantity: 1,
      });
      toast.success(`${product.name} added to cart`);
    } catch (err: any) {
      toast.error(err.message || "Failed to add to cart");
    }
  };

  const getFileIcon = (fileType?: string) => {
    if (!fileType) return FileText;
    if (fileType.includes("image")) return Image;
    if (fileType.includes("video")) return Video;
    if (fileType.includes("audio")) return Music;
    if (fileType.includes("zip") || fileType.includes("archive")) return Archive;
    return FileText;
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      {/* Hero Section */}
      <section className="gradient-bg py-16 md:py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center">
          <Badge className="mb-4 bg-primary/10 text-primary hover:bg-primary/10">
            <Download className="w-3 h-3 mr-1" />
            Digital Products
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            Instant Digital
            <span className="gradient-text block mt-2">Downloads</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Get instant access to premium digital content. Templates, assets, courses,
            and more - delivered directly to your inbox.
          </p>
        </div>
      </section>

      {/* Products Section */}
      <section className="flex-1 py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : error ? (
            <div className="text-center py-20">
              <p className="text-muted-foreground">Failed to load digital products</p>
            </div>
          ) : !products?.length ? (
            <div className="text-center py-20">
              <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Download className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground">No digital products available yet</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => {
                const hasDiscount = product.regular_price && product.regular_price > product.sale_price;

                return (
                  <Card key={product.id} className="group overflow-hidden hover-lift">
                    {/* Thumbnail */}
                    <div className="relative aspect-[4/3] bg-muted overflow-hidden">
                      {product.thumbnail ? (
                        <img
                          src={product.thumbnail}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Download className="w-12 h-12 text-muted-foreground/30" />
                        </div>
                      )}

                      {hasDiscount && (
                        <Badge className="absolute top-3 left-3 bg-destructive text-destructive-foreground border-0">
                          {product.discount_percent}% OFF
                        </Badge>
                      )}

                      {/* Quick View Overlay */}
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => navigate(`/products/${product.slug}`)}
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          View Details
                        </Button>
                      </div>
                    </div>

                    {/* Content */}
                    <CardContent className="p-5">
                      <h3 className="font-semibold text-foreground mb-2 line-clamp-1">
                        {product.name}
                      </h3>

                      {product.description && (
                        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                          {product.description}
                        </p>
                      )}

                      {/* Category Badge */}
                      {product.category && (
                        <Badge variant="secondary" className="mb-4">
                          {product.category.name}
                        </Badge>
                      )}

                      {/* Price & Action */}
                      <div className="flex items-center justify-between pt-4 border-t">
                        <div className="flex items-baseline gap-2">
                          <span className="text-xl font-bold text-foreground">
                            ${product.sale_price.toFixed(2)}
                          </span>
                          {hasDiscount && (
                            <span className="text-sm text-muted-foreground line-through">
                              ${product.regular_price?.toFixed(2)}
                            </span>
                          )}
                        </div>

                        <Button
                          size="sm"
                          className="gradient-primary"
                          onClick={() => handleAddToCart(product)}
                          disabled={addToCart.isPending}
                        >
                          <ShoppingCart className="w-4 h-4 mr-1" />
                          Add
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-muted/50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Download,
                title: "Instant Delivery",
                description: "Get immediate access to your purchases via email and dashboard",
              },
              {
                icon: Archive,
                title: "Lifetime Access",
                description: "Download your files anytime, as many times as you need",
              },
              {
                icon: FileText,
                title: "Premium Quality",
                description: "Professionally crafted digital content for your projects",
              },
            ].map((feature, index) => (
              <div key={index} className="text-center">
                <div className="w-14 h-14 gradient-primary rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <feature.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Downloads;
