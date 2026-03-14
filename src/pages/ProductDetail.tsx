import { useParams, Link, useNavigate } from "react-router-dom";
import { useProduct } from "@/core/hooks/useProducts";
import { useAddToCart } from "@/core/hooks/useCart";
import { useThemeComponents } from "@/core/providers/ThemeProvider";
import { ArrowLeft, Package, ImageOff, Heart, Minus, Plus, Loader2, Truck, Shield, RefreshCw } from "lucide-react";
import { useState, useMemo, useEffect } from "react";
import { useToast } from "@/core/hooks/use-toast";

const ProductDetail = () => {
  const { Header, Footer, LoadingState, ErrorState } = useThemeComponents();
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { data: product, isLoading, isError, error, refetch } = useProduct(slug || "");
  const addToCart = useAddToCart();
  const [quantity, setQuantity] = useState(1);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [isLiked, setIsLiked] = useState(false);

  // Initialize selected options when product loads
  useEffect(() => {
    if (product?.attributes && product.attributes.length > 0) {
      const initialOptions: Record<string, string> = {};
      product.attributes.forEach((attr) => {
        if (attr.values && attr.values.length > 0) {
          initialOptions[attr.name] = attr.values[0].value;
        }
      });
      setSelectedOptions(initialOptions);
    }
  }, [product]);

  // Find matching variant based on selected options
  const selectedVariant = useMemo(() => {
    if (!product?.has_options || !product.variants || Object.keys(selectedOptions).length === 0) {
      return null;
    }

    return product.variants.find((variant) => {
      if (!variant.is_active) return false;
      return Object.entries(selectedOptions).every(
        ([optionName, optionValue]) => variant.option_values[optionName] === optionValue
      );
    }) || null;
  }, [product, selectedOptions]);

  const currentPrice = selectedVariant?.final_price ?? product?.sale_price ?? 0;
  const currentRegularPrice = selectedVariant?.regular_price ?? product?.regular_price;
  const currentStock = selectedVariant?.stock_quantity ?? product?.stock_quantity ?? 0;
  const isInStock = product?.has_options
    ? selectedVariant?.is_active && selectedVariant?.in_stock
    : product?.in_stock;

  const handleOptionChange = (optionName: string, value: string) => {
    setSelectedOptions((prev) => ({
      ...prev,
      [optionName]: value,
    }));
    setQuantity(1);
  };

  const isOptionValueInStock = (attrName: string, value: string) => {
    if (!product?.variants) return true;
    const matchingVariants = product.variants.filter(variant =>
      variant.option_values[attrName] === value
    );
    return matchingVariants.some(variant => variant.is_active && variant.in_stock);
  };

  const handleAddToCart = async () => {
    if (!product) return;

    if (product.has_options && !selectedVariant) {
      toast({
        variant: "destructive",
        title: "Option Required",
        description: "Please select product options.",
      });
      return;
    }

    try {
      await addToCart.mutateAsync({
        product_id: product.id,
        variant_id: selectedVariant?.id,
        quantity,
      });

      const optionText = selectedVariant
        ? ` (${selectedVariant.option_string})`
        : "";

      toast({
        title: "Added to Bag",
        description: `${product.name}${optionText} has been added to your bag.`,
      });
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: err.message || "Failed to add to cart.",
      });
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
    }).format(price);
  };

  const discountPercent = product?.discount_percent ?? (
    currentRegularPrice && currentRegularPrice > currentPrice
      ? Math.round(((currentRegularPrice - currentPrice) / currentRegularPrice) * 100)
      : null
  );

  const handleQuantityChange = (delta: number) => {
    const newQuantity = quantity + delta;
    const maxStock = product?.track_inventory ? currentStock : 999;
    if (newQuantity >= 1 && newQuantity <= maxStock) {
      setQuantity(newQuantity);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[hsl(40_20%_98%)] flex flex-col">
        <Header />
        <div className="flex-1 max-w-7xl mx-auto px-6 lg:px-8 py-12 w-full">
          <LoadingState />
        </div>
        <Footer />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="min-h-screen bg-[hsl(40_20%_98%)] flex flex-col">
        <Header />
        <div className="flex-1 max-w-7xl mx-auto px-6 lg:px-8 py-12 w-full">
          <ErrorState
            message={error?.message || "Failed to load product."}
            onRetry={() => refetch()}
          />
        </div>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-[hsl(40_20%_98%)] flex flex-col">
        <Header />
        <div className="flex-1 max-w-7xl mx-auto px-6 lg:px-8 py-12 w-full text-center">
          <p className="text-[hsl(0_0%_50%)]">Product not found.</p>
          <Link
            to="/products"
            className="inline-block mt-6 px-8 py-3 bg-[hsl(0_0%_12%)] text-white text-xs tracking-[0.15em] uppercase hover:bg-[hsl(38_55%_50%)] transition-colors"
          >
            Back to Shop
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[hsl(40_20%_98%)] flex flex-col">
      <Header />
      <main className="flex-1 max-w-7xl mx-auto px-6 lg:px-8 py-12 w-full">
        {/* Breadcrumb */}
        <div className="flex items-center gap-3 text-sm text-[hsl(0_0%_50%)] mb-8">
          <Link to="/" className="hover:text-[hsl(0_0%_12%)] transition-colors">Home</Link>
          <span>/</span>
          <Link to="/products" className="hover:text-[hsl(0_0%_12%)] transition-colors">Shop</Link>
          <span>/</span>
          <span className="text-[hsl(0_0%_12%)]">{product.name}</span>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16">
          {/* Product Image */}
          <div className="space-y-4">
            <div className="relative aspect-square overflow-hidden bg-[hsl(40_15%_96%)]">
              {product.thumbnail ? (
                <img
                  src={product.thumbnail}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <ImageOff className="w-24 h-24 text-[hsl(0_0%_80%)]" />
                </div>
              )}
              {discountPercent && discountPercent > 0 && (
                <span className="absolute top-6 left-6 px-4 py-2 bg-[hsl(38_55%_55%)] text-white text-xs tracking-[0.1em] uppercase">
                  {discountPercent}% Off
                </span>
              )}
              {!isInStock && (
                <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
                  <span className="px-6 py-3 border border-[hsl(0_0%_12%)] text-sm tracking-[0.1em] uppercase">
                    Sold Out
                  </span>
                </div>
              )}
              {/* Wishlist */}
              <button
                onClick={() => setIsLiked(!isLiked)}
                className={`absolute top-6 right-6 w-12 h-12 bg-white flex items-center justify-center transition-colors ${
                  isLiked ? "text-[hsl(0_72%_51%)]" : "text-[hsl(0_0%_50%)] hover:text-[hsl(38_55%_50%)]"
                }`}
              >
                <Heart className={`w-5 h-5 ${isLiked ? "fill-current" : ""}`} />
              </button>
            </div>
          </div>

          {/* Product Info */}
          <div className="space-y-8">
            {product.category?.name && (
              <span className="text-[10px] tracking-[0.2em] uppercase text-[hsl(38_55%_55%)]">
                {product.category.name}
              </span>
            )}

            <div>
              <h1 className="font-display text-3xl md:text-4xl text-[hsl(0_0%_12%)] mb-3">
                {product.name}
              </h1>
              {(selectedVariant?.sku || product.sku) && (
                <p className="text-xs tracking-wide text-[hsl(0_0%_50%)]">
                  SKU: {selectedVariant?.sku || product.sku}
                </p>
              )}
            </div>

            {/* Price */}
            <div className="pb-6 border-b border-[hsl(40_10%_90%)]">
              {product.has_options && !selectedVariant && product.min_sale_price !== product.max_sale_price ? (
                <span className="text-2xl text-[hsl(0_0%_12%)]">
                  {formatPrice(product.min_sale_price ?? product.sale_price)} — {formatPrice(product.max_sale_price ?? product.sale_price)}
                </span>
              ) : (
                <div className="flex items-baseline gap-4">
                  <span className={`text-2xl ${discountPercent ? "text-[hsl(38_55%_50%)]" : "text-[hsl(0_0%_12%)]"}`}>
                    {formatPrice(currentPrice)}
                  </span>
                  {currentRegularPrice && currentRegularPrice > currentPrice && (
                    <span className="text-lg text-[hsl(0_0%_60%)] line-through">
                      {formatPrice(currentRegularPrice)}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Description (short) */}
            {product.short_description && (
              <p className="text-[hsl(0_0%_50%)] font-light leading-relaxed">
                {product.short_description}
              </p>
            )}

            {/* Options Selector */}
            {product.has_options && product.attributes && product.attributes.length > 0 && (
              <div className="space-y-6">
                {product.attributes.map((attr) => (
                  <div key={attr.id}>
                    <label className="block text-xs tracking-[0.1em] uppercase text-[hsl(0_0%_40%)] mb-3">
                      {attr.name}: <span className="text-[hsl(0_0%_12%)]">{selectedOptions[attr.name]}</span>
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {attr.values?.map((value) => {
                        const isSelected = selectedOptions[attr.name] === value.value;
                        const inStock = isOptionValueInStock(attr.name, value.value);
                        return (
                          <button
                            key={value.id}
                            onClick={() => handleOptionChange(attr.name, value.value)}
                            disabled={!inStock}
                            className={`px-5 py-3 border text-sm tracking-wide transition-all ${
                              isSelected
                                ? "border-[hsl(0_0%_12%)] bg-[hsl(0_0%_12%)] text-white"
                                : inStock
                                ? "border-[hsl(40_10%_85%)] hover:border-[hsl(0_0%_12%)]"
                                : "border-[hsl(40_10%_90%)] text-[hsl(0_0%_70%)] cursor-not-allowed"
                            }`}
                          >
                            {value.color_code && (
                              <span
                                className="inline-block w-4 h-4 rounded-full mr-2 border align-middle"
                                style={{ backgroundColor: value.color_code }}
                              />
                            )}
                            {value.value}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Stock Info */}
            {product.track_inventory && isInStock && (
              <div className="flex items-center gap-2 text-sm text-[hsl(0_0%_50%)]">
                <Package className="w-4 h-4 text-[hsl(38_55%_60%)]" />
                <span>{currentStock} in stock</span>
                {product.is_low_stock && (
                  <span className="text-[hsl(38_55%_50%)]">— Low stock</span>
                )}
              </div>
            )}

            {/* Quantity & Add to Cart */}
            {isInStock && (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <span className="text-xs tracking-[0.1em] uppercase text-[hsl(0_0%_40%)]">Quantity</span>
                  <div className="flex items-center border border-[hsl(40_10%_85%)]">
                    <button
                      onClick={() => handleQuantityChange(-1)}
                      disabled={quantity <= 1}
                      className="w-12 h-12 flex items-center justify-center text-[hsl(0_0%_50%)] hover:text-[hsl(0_0%_12%)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-12 text-center font-medium">{quantity}</span>
                    <button
                      onClick={() => handleQuantityChange(1)}
                      disabled={product.track_inventory && quantity >= currentStock}
                      className="w-12 h-12 flex items-center justify-center text-[hsl(0_0%_50%)] hover:text-[hsl(0_0%_12%)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <button
                  onClick={handleAddToCart}
                  disabled={addToCart.isPending || (product.has_options && !selectedVariant)}
                  className="w-full py-4 bg-[hsl(0_0%_12%)] text-white text-xs tracking-[0.15em] uppercase hover:bg-[hsl(38_55%_50%)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                >
                  {addToCart.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Adding...
                    </>
                  ) : product.has_options && !selectedVariant ? (
                    "Select Options"
                  ) : (
                    `Add to Bag — ${formatPrice(currentPrice * quantity)}`
                  )}
                </button>
              </div>
            )}

            {!isInStock && (
              <button
                disabled
                className="w-full py-4 border border-[hsl(40_10%_85%)] text-[hsl(0_0%_50%)] text-xs tracking-[0.15em] uppercase cursor-not-allowed"
              >
                Sold Out
              </button>
            )}

            {/* Features */}
            <div className="pt-8 border-t border-[hsl(40_10%_90%)] space-y-4">
              {[
                { icon: Truck, text: "Complimentary shipping on orders over $200" },
                { icon: RefreshCw, text: "Free returns within 30 days" },
                { icon: Shield, text: "Authenticity guaranteed" },
              ].map((feature, index) => (
                <div key={index} className="flex items-center gap-3 text-sm text-[hsl(0_0%_50%)]">
                  <feature.icon className="w-4 h-4 text-[hsl(38_55%_60%)]" />
                  <span>{feature.text}</span>
                </div>
              ))}
            </div>

            {/* Description */}
            {product.description && (
              <div className="pt-8 border-t border-[hsl(40_10%_90%)]">
                <h2 className="text-xs tracking-[0.15em] uppercase text-[hsl(0_0%_40%)] mb-4">Details</h2>
                <div
                  className="prose prose-neutral max-w-none text-[hsl(0_0%_50%)] font-light leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: product.description }}
                />
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ProductDetail;
