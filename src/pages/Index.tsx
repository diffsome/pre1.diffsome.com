import { Link } from "react-router-dom";
import { useProducts } from "@/core/hooks/useProducts";
import { useBlog } from "@/core/hooks/useBlog";
import { useThemeComponents } from "@/core/providers/ThemeProvider";
import { ArrowRight, Star, Truck, Shield, RefreshCw } from "lucide-react";

const Index = () => {
  const { Header, Footer, ProductCard, LoadingState } = useThemeComponents();
  const { data: productsData, isLoading: productsLoading } = useProducts({ limit: 8 });
  const { data: blogData } = useBlog({ limit: 3 });

  const products = productsData?.data ?? [];
  const posts = blogData?.data ?? [];

  return (
    <div className="min-h-screen bg-[hsl(40_20%_98%)] flex flex-col">
      <Header />

      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden grain-overlay">
        {/* Background */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-r from-[hsl(40_20%_98%)] via-[hsl(40_20%_98%)]/90 to-transparent z-10" />
          <img
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1920&q=80"
            alt="Luxury lifestyle"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="relative z-20 max-w-7xl mx-auto px-6 lg:px-8 py-20">
          <div className="max-w-2xl">
            {/* Overline */}
            <div className="flex items-center gap-4 mb-8 animate-fade-in">
              <div className="w-12 h-px bg-[hsl(38_55%_60%)]" />
              <span className="text-xs tracking-[0.3em] uppercase text-[hsl(38_55%_55%)]">
                New Collection 2026
              </span>
            </div>

            {/* Main Title */}
            <h1 className="hero-title text-5xl md:text-7xl lg:text-8xl text-[hsl(0_0%_12%)] mb-8 animate-slide-up">
              Timeless
              <br />
              <span className="italic text-[hsl(38_55%_50%)]">Elegance</span>
            </h1>

            {/* Description */}
            <p className="text-lg md:text-xl text-[hsl(0_0%_40%)] font-light leading-relaxed mb-12 max-w-lg animate-fade-in stagger-3">
              Discover our curated collection of exceptional pieces, crafted for those who appreciate the finer things in life.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 animate-fade-in stagger-4">
              <Link
                to="/products"
                className="btn-gold inline-flex items-center justify-center gap-3"
              >
                Shop Collection
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/blog"
                className="btn-outline-dark inline-flex items-center justify-center gap-3"
              >
                Read Journal
              </Link>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-float">
          <span className="text-[10px] tracking-[0.2em] uppercase text-[hsl(0_0%_50%)]">
            Scroll
          </span>
          <div className="w-px h-12 bg-gradient-to-b from-[hsl(38_55%_60%)] to-transparent" />
        </div>
      </section>

      {/* Features Bar */}
      <section className="bg-[hsl(0_0%_12%)] py-6">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex flex-wrap justify-center gap-8 md:gap-16">
            {[
              { icon: Truck, text: "Complimentary Shipping" },
              { icon: Shield, text: "Authenticity Guaranteed" },
              { icon: RefreshCw, text: "Easy Returns" },
              { icon: Star, text: "Exclusive Access" },
            ].map((feature, index) => (
              <div key={index} className="flex items-center gap-3 text-white/80">
                <feature.icon className="w-4 h-4 text-[hsl(38_55%_60%)]" />
                <span className="text-xs tracking-[0.1em] uppercase">{feature.text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="section-padding">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          {/* Section Header */}
          <div className="text-center mb-16">
            <span className="text-[10px] tracking-[0.3em] uppercase text-[hsl(38_55%_55%)] block mb-4">
              Curated Selection
            </span>
            <h2 className="font-display text-4xl md:text-5xl text-[hsl(0_0%_12%)] mb-4">
              Featured Products
            </h2>
            <p className="text-[hsl(0_0%_50%)] font-light max-w-lg mx-auto">
              Hand-picked pieces that embody our commitment to quality and timeless design.
            </p>
          </div>

          {productsLoading ? (
            <LoadingState />
          ) : products.length > 0 ? (
            <>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
                {products.slice(0, 8).map((product, index) => (
                  <ProductCard key={product.id} product={product} index={index} />
                ))}
              </div>

              <div className="text-center mt-16">
                <Link
                  to="/products"
                  className="inline-flex items-center gap-3 px-8 py-4 border border-[hsl(0_0%_12%)] text-[hsl(0_0%_12%)] text-xs tracking-[0.15em] uppercase hover:bg-[hsl(0_0%_12%)] hover:text-white transition-all duration-300"
                >
                  View All Products
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </>
          ) : (
            <div className="text-center py-16">
              <p className="text-[hsl(0_0%_50%)]">Products coming soon.</p>
            </div>
          )}
        </div>
      </section>

      {/* Editorial Banner */}
      <section className="relative py-32 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1920&q=80"
            alt="Craftsmanship"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-[hsl(0_0%_12%)]/70" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center text-white">
            <span className="text-[10px] tracking-[0.3em] uppercase text-[hsl(38_55%_65%)] block mb-6">
              Our Philosophy
            </span>
            <h2 className="font-display text-4xl md:text-6xl mb-6 leading-tight">
              Crafted with
              <br />
              <span className="italic">Intention</span>
            </h2>
            <p className="text-white/70 font-light text-lg leading-relaxed mb-10">
              Every piece in our collection tells a story of meticulous craftsmanship,
              sustainable practices, and enduring beauty. We believe in creating less,
              but better—products that stand the test of time.
            </p>
            <Link
              to="/contact"
              className="inline-flex items-center gap-3 text-[hsl(38_55%_65%)] text-sm tracking-[0.15em] uppercase group"
            >
              Learn Our Story
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-2" />
            </Link>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="section-padding bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-[10px] tracking-[0.3em] uppercase text-[hsl(38_55%_55%)] block mb-4">
              Shop by Category
            </span>
            <h2 className="font-display text-4xl md:text-5xl text-[hsl(0_0%_12%)]">
              Explore Collections
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: "New Arrivals",
                description: "The latest additions",
                image: "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=800&q=80",
              },
              {
                title: "Best Sellers",
                description: "Customer favorites",
                image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=800&q=80",
              },
              {
                title: "Sale",
                description: "Limited time offers",
                image: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=800&q=80",
              },
            ].map((category, index) => (
              <Link
                key={category.title}
                to="/products"
                className="group relative aspect-[3/4] overflow-hidden animate-fade-in opacity-0"
                style={{ animationDelay: `${index * 0.15}s`, animationFillMode: "forwards" }}
              >
                <img
                  src={category.image}
                  alt={category.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-8">
                  <p className="text-[10px] tracking-[0.2em] uppercase text-white/70 mb-2">
                    {category.description}
                  </p>
                  <h3 className="font-display text-2xl text-white mb-4">{category.title}</h3>
                  <span className="inline-flex items-center gap-2 text-xs tracking-[0.1em] uppercase text-white/80 group-hover:text-[hsl(38_55%_65%)] transition-colors">
                    Shop Now
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Journal Section */}
      {posts.length > 0 && (
        <section className="section-padding">
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <div className="flex items-end justify-between mb-16">
              <div>
                <span className="text-[10px] tracking-[0.3em] uppercase text-[hsl(38_55%_55%)] block mb-4">
                  From the Journal
                </span>
                <h2 className="font-display text-4xl md:text-5xl text-[hsl(0_0%_12%)]">
                  Latest Stories
                </h2>
              </div>
              <Link
                to="/blog"
                className="hidden md:inline-flex items-center gap-2 text-xs tracking-[0.1em] uppercase text-[hsl(0_0%_40%)] hover:text-[hsl(38_55%_50%)] transition-colors"
              >
                View All
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {posts.map((post, index) => (
                <Link
                  key={post.id}
                  to={`/blog/${post.slug}`}
                  className="group animate-fade-in opacity-0"
                  style={{ animationDelay: `${index * 0.1}s`, animationFillMode: "forwards" }}
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-[hsl(40_15%_96%)] mb-5">
                    {post.thumbnail_url ? (
                      <img
                        src={post.thumbnail_url}
                        alt={post.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-[hsl(40_15%_94%)] to-[hsl(40_15%_88%)]" />
                    )}
                  </div>
                  <p className="text-[10px] tracking-[0.2em] uppercase text-[hsl(38_55%_55%)] mb-2">
                    {new Date(post.created_at).toLocaleDateString("en-US", {
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                  <h3 className="font-display text-xl text-[hsl(0_0%_15%)] group-hover:text-[hsl(38_55%_50%)] transition-colors line-clamp-2">
                    {post.title}
                  </h3>
                </Link>
              ))}
            </div>

            <div className="md:hidden text-center mt-10">
              <Link
                to="/blog"
                className="inline-flex items-center gap-2 text-xs tracking-[0.1em] uppercase text-[hsl(0_0%_40%)] hover:text-[hsl(38_55%_50%)] transition-colors"
              >
                View All Stories
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Instagram Section */}
      <section className="py-16 bg-white overflow-hidden">
        <div className="text-center mb-10">
          <span className="text-[10px] tracking-[0.3em] uppercase text-[hsl(38_55%_55%)] block mb-2">
            @diffsome
          </span>
          <h2 className="font-display text-2xl text-[hsl(0_0%_12%)]">Follow Us</h2>
        </div>

        <div className="flex gap-4">
          <div className="flex animate-[marquee_40s_linear_infinite] gap-4 hover:[animation-play-state:paused]">
            {[
              "photo-1441984904996-e0b6ba687e04",
              "photo-1490481651871-ab68de25d43d",
              "photo-1445205170230-053b83016050",
              "photo-1441986300917-64674bd600d8",
              "photo-1558618666-fcd25c85cd64",
              "photo-1523275335684-37898b6baf30",
              "photo-1526170375885-4d8ecf77b99f",
              "photo-1505740420928-5e560c06d30e",
            ].map((photoId, i) => (
              <a
                key={i}
                href="#"
                className="relative w-64 h-64 flex-shrink-0 overflow-hidden group"
              >
                <img
                  src={`https://images.unsplash.com/${photoId}?w=400&h=400&fit=crop`}
                  alt=""
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-[hsl(0_0%_12%)]/0 group-hover:bg-[hsl(0_0%_12%)]/40 transition-colors flex items-center justify-center">
                  <span className="text-white text-xs tracking-[0.15em] uppercase opacity-0 group-hover:opacity-100 transition-opacity">
                    View
                  </span>
                </div>
              </a>
            ))}
            {/* Duplicate for seamless loop */}
            {[
              "photo-1441984904996-e0b6ba687e04",
              "photo-1490481651871-ab68de25d43d",
              "photo-1445205170230-053b83016050",
              "photo-1441986300917-64674bd600d8",
              "photo-1558618666-fcd25c85cd64",
              "photo-1523275335684-37898b6baf30",
              "photo-1526170375885-4d8ecf77b99f",
              "photo-1505740420928-5e560c06d30e",
            ].map((photoId, i) => (
              <a
                key={`dup-${i}`}
                href="#"
                className="relative w-64 h-64 flex-shrink-0 overflow-hidden group"
              >
                <img
                  src={`https://images.unsplash.com/${photoId}?w=400&h=400&fit=crop`}
                  alt=""
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-[hsl(0_0%_12%)]/0 group-hover:bg-[hsl(0_0%_12%)]/40 transition-colors flex items-center justify-center">
                  <span className="text-white text-xs tracking-[0.15em] uppercase opacity-0 group-hover:opacity-100 transition-opacity">
                    View
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
