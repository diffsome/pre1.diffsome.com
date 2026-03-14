import { Link } from "react-router-dom";
import { Heart, ShoppingBag, Eye } from "lucide-react";
import { useState } from "react";

interface ProductCardProps {
  product: {
    id: number;
    name: string;
    slug: string;
    sale_price: number;
    regular_price?: number | null;
    discount_percent?: number | null;
    thumbnail?: string | null;
    category?: {
      name: string;
    };
    is_new?: boolean;
    is_featured?: boolean;
  };
  index?: number;
}

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isLiked, setIsLiked] = useState(false);

  const hasDiscount = product.regular_price && product.regular_price > product.sale_price;
  const displayPrice = product.sale_price;

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(price);
  };

  return (
    <div
      className="group animate-fade-in opacity-0"
      style={{ animationDelay: `${index * 0.1}s`, animationFillMode: "forwards" }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Image Container */}
      <div className="relative aspect-[3/4] overflow-hidden bg-[hsl(40_15%_96%)] mb-4">
        <Link to={`/products/${product.slug}`}>
          <img
            src={product.thumbnail || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600"}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-4 left-4 flex flex-col gap-2">
          {product.is_new && (
            <span className="px-3 py-1 bg-[hsl(0_0%_12%)] text-white text-[10px] tracking-[0.15em] uppercase">
              New
            </span>
          )}
          {hasDiscount && (
            <span className="px-3 py-1 bg-[hsl(38_55%_55%)] text-white text-[10px] tracking-[0.15em] uppercase">
              Sale
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            setIsLiked(!isLiked);
          }}
          className={`absolute top-4 right-4 w-10 h-10 flex items-center justify-center bg-white/90 backdrop-blur-sm transition-all duration-300 ${
            isLiked ? "text-[hsl(0_72%_51%)]" : "text-[hsl(0_0%_30%)] hover:text-[hsl(38_55%_50%)]"
          }`}
        >
          <Heart className={`w-4 h-4 ${isLiked ? "fill-current" : ""}`} />
        </button>

        {/* Quick Actions */}
        <div
          className={`absolute bottom-0 left-0 right-0 p-4 flex gap-2 transition-all duration-500 ${
            isHovered ? "translate-y-0 opacity-100" : "translate-y-full opacity-0"
          }`}
        >
          <button className="flex-1 py-3 bg-white text-[hsl(0_0%_12%)] text-xs tracking-[0.1em] uppercase font-medium hover:bg-[hsl(0_0%_12%)] hover:text-white transition-colors flex items-center justify-center gap-2">
            <ShoppingBag className="w-4 h-4" />
            Add to Bag
          </button>
          <Link
            to={`/products/${product.slug}`}
            className="py-3 px-4 bg-white/90 backdrop-blur-sm text-[hsl(0_0%_12%)] hover:bg-[hsl(0_0%_12%)] hover:text-white transition-colors flex items-center justify-center"
          >
            <Eye className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Product Info */}
      <div className="text-center">
        {product.category && (
          <p className="text-[10px] tracking-[0.2em] uppercase text-[hsl(38_55%_55%)] mb-1">
            {product.category.name}
          </p>
        )}
        <Link to={`/products/${product.slug}`}>
          <h3 className="font-display text-lg mb-2 text-[hsl(0_0%_15%)] hover:text-[hsl(38_55%_50%)] transition-colors">
            {product.name}
          </h3>
        </Link>
        <div className="flex items-center justify-center gap-3">
          <span className={`text-sm tracking-wide ${hasDiscount ? "text-[hsl(38_55%_50%)]" : "text-[hsl(0_0%_25%)]"}`}>
            {formatPrice(displayPrice!)}
          </span>
          {hasDiscount && (
            <span className="text-sm text-[hsl(0_0%_60%)] line-through">
              {formatPrice(product.regular_price!)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
