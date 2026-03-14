import { useState } from "react";
import { useThemeComponents } from "@/core/providers/ThemeProvider";
import { useProducts } from "@/core/hooks/useProducts";
import { SlidersHorizontal, Grid3X3, LayoutGrid, ChevronDown, X } from "lucide-react";

const Products = () => {
  const { Header, Footer, ProductCard, LoadingState, EmptyState, ErrorState } = useThemeComponents();
  const { data: productsData, isLoading, error, refetch } = useProducts();
  const products = productsData?.data ?? [];

  const [gridCols, setGridCols] = useState<3 | 4>(4);
  const [sortBy, setSortBy] = useState("featured");
  const [filterOpen, setFilterOpen] = useState(false);

  const sortOptions = [
    { value: "featured", label: "Featured" },
    { value: "newest", label: "Newest" },
    { value: "price-asc", label: "Price: Low to High" },
    { value: "price-desc", label: "Price: High to Low" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[hsl(40_20%_98%)]">
      <Header />

      {/* Hero Banner */}
      <section className="relative h-[40vh] min-h-[300px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1920&q=80"
            alt="Shop collection"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-[hsl(0_0%_12%)]/50" />
        </div>
        <div className="relative z-10 text-center text-white">
          <span className="text-[10px] tracking-[0.3em] uppercase text-[hsl(38_55%_65%)] block mb-4">
            Our Collection
          </span>
          <h1 className="font-display text-5xl md:text-6xl lg:text-7xl mb-4">Shop All</h1>
          <p className="text-white/70 font-light max-w-lg mx-auto">
            Discover timeless pieces crafted with intention and care
          </p>
        </div>
      </section>

      <main className="flex-1 max-w-7xl mx-auto px-6 lg:px-8 py-12 w-full">
        {/* Toolbar */}
        <div className="flex items-center justify-between mb-10 pb-6 border-b border-[hsl(40_10%_90%)]">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setFilterOpen(!filterOpen)}
              className="flex items-center gap-2 px-4 py-2 border border-[hsl(40_10%_85%)] text-sm tracking-wide hover:border-[hsl(38_55%_60%)] transition-colors"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters
            </button>
            <span className="text-sm text-[hsl(0_0%_50%)]">
              {products.length} {products.length === 1 ? "product" : "products"}
            </span>
          </div>

          <div className="flex items-center gap-4">
            {/* Sort Dropdown */}
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="appearance-none px-4 py-2 pr-10 border border-[hsl(40_10%_85%)] bg-transparent text-sm tracking-wide cursor-pointer hover:border-[hsl(38_55%_60%)] transition-colors focus:outline-none focus:border-[hsl(38_55%_60%)]"
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none text-[hsl(0_0%_50%)]" />
            </div>

            {/* Grid Toggle */}
            <div className="hidden md:flex items-center gap-1 border border-[hsl(40_10%_85%)]">
              <button
                onClick={() => setGridCols(3)}
                className={`p-2 transition-colors ${
                  gridCols === 3
                    ? "bg-[hsl(0_0%_12%)] text-white"
                    : "text-[hsl(0_0%_50%)] hover:text-[hsl(0_0%_12%)]"
                }`}
              >
                <Grid3X3 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setGridCols(4)}
                className={`p-2 transition-colors ${
                  gridCols === 4
                    ? "bg-[hsl(0_0%_12%)] text-white"
                    : "text-[hsl(0_0%_50%)] hover:text-[hsl(0_0%_12%)]"
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Filter Sidebar (Overlay) */}
        {filterOpen && (
          <>
            <div
              className="fixed inset-0 bg-black/30 z-40"
              onClick={() => setFilterOpen(false)}
            />
            <div className="fixed top-0 left-0 h-full w-80 bg-white z-50 shadow-2xl animate-slide-in-right">
              <div className="flex items-center justify-between p-6 border-b border-[hsl(40_10%_90%)]">
                <h3 className="text-lg font-display">Filters</h3>
                <button
                  onClick={() => setFilterOpen(false)}
                  className="p-2 hover:bg-[hsl(40_15%_96%)] transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 space-y-8">
                {/* Category Filter */}
                <div>
                  <h4 className="text-xs tracking-[0.15em] uppercase text-[hsl(0_0%_40%)] mb-4">
                    Category
                  </h4>
                  <div className="space-y-3">
                    {["All", "New Arrivals", "Best Sellers", "Sale"].map((cat) => (
                      <label key={cat} className="flex items-center gap-3 cursor-pointer group">
                        <input
                          type="checkbox"
                          className="w-4 h-4 border-[hsl(40_10%_80%)] rounded-none accent-[hsl(38_55%_55%)]"
                        />
                        <span className="text-sm text-[hsl(0_0%_30%)] group-hover:text-[hsl(0_0%_12%)] transition-colors">
                          {cat}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Price Range */}
                <div>
                  <h4 className="text-xs tracking-[0.15em] uppercase text-[hsl(0_0%_40%)] mb-4">
                    Price Range
                  </h4>
                  <div className="space-y-3">
                    {["Under $100", "$100 - $250", "$250 - $500", "Over $500"].map((range) => (
                      <label key={range} className="flex items-center gap-3 cursor-pointer group">
                        <input
                          type="checkbox"
                          className="w-4 h-4 border-[hsl(40_10%_80%)] rounded-none accent-[hsl(38_55%_55%)]"
                        />
                        <span className="text-sm text-[hsl(0_0%_30%)] group-hover:text-[hsl(0_0%_12%)] transition-colors">
                          {range}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Apply Button */}
                <button
                  onClick={() => setFilterOpen(false)}
                  className="w-full py-3 bg-[hsl(0_0%_12%)] text-white text-xs tracking-[0.15em] uppercase hover:bg-[hsl(38_55%_50%)] transition-colors"
                >
                  Apply Filters
                </button>
              </div>
            </div>
          </>
        )}

        {/* Product Grid */}
        {isLoading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message="Failed to load products." onRetry={refetch} />
        ) : products.length === 0 ? (
          <EmptyState
            title="No products yet"
            description="Our collection is coming soon. Check back later for beautiful pieces."
          />
        ) : (
          <div
            className={`grid gap-6 md:gap-8 ${
              gridCols === 3
                ? "grid-cols-2 md:grid-cols-3"
                : "grid-cols-2 md:grid-cols-4"
            }`}
          >
            {products.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default Products;
