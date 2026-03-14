import { useState } from "react";
import { Link } from "react-router-dom";
import { useBlog, useBlogCategories, useBlogTags } from "@/core/hooks/useBlog";
import { useThemeComponents } from "@/core/providers/ThemeProvider";
import { Search, X, ArrowRight, Clock } from "lucide-react";

interface BlogCategory {
  id: number;
  name: string;
  slug: string;
  description?: string;
  color?: string;
  icon?: string;
  posts_count?: number;
}

const Blog = () => {
  const { Header, Footer, LoadingState, ErrorState, EmptyState } = useThemeComponents();
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>();

  const { data, isLoading, isError, error, refetch } = useBlog({
    page: currentPage,
    search: searchQuery || undefined,
    category: selectedCategory,
  });

  const { data: categoriesData = [] } = useBlogCategories();

  const categories: BlogCategory[] = categoriesData.map((cat: any) =>
    typeof cat === "string" ? { id: 0, name: cat, slug: cat } : cat
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery(searchInput);
    setCurrentPage(1);
  };

  const handleClearSearch = () => {
    setSearchInput("");
    setSearchQuery("");
    setCurrentPage(1);
  };

  const handleCategorySelect = (category: string | undefined) => {
    setSelectedCategory(category);
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const posts = data?.data ?? [];
  const featuredPost = posts[0];
  const otherPosts = posts.slice(1);

  return (
    <div className="min-h-screen bg-[hsl(40_20%_98%)] flex flex-col">
      <Header />

      {/* Hero Banner */}
      <section className="relative py-20 md:py-32 bg-white border-b border-[hsl(40_10%_92%)]">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 text-center">
          <span className="text-[10px] tracking-[0.3em] uppercase text-[hsl(38_55%_55%)] block mb-4">
            Stories & Insights
          </span>
          <h1 className="font-display text-5xl md:text-6xl lg:text-7xl text-[hsl(0_0%_12%)] mb-6">
            The Journal
          </h1>
          <p className="text-[hsl(0_0%_50%)] font-light max-w-lg mx-auto text-lg">
            Discover the stories behind our collections, styling guides, and the world of timeless design.
          </p>
        </div>
      </section>

      <main className="flex-1 max-w-7xl mx-auto px-6 lg:px-8 py-16 w-full">
        {/* Toolbar */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-12 pb-8 border-b border-[hsl(40_10%_90%)]">
          {/* Categories */}
          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={() => handleCategorySelect(undefined)}
              className={`px-4 py-2 text-xs tracking-[0.1em] uppercase transition-all ${
                !selectedCategory
                  ? "bg-[hsl(0_0%_12%)] text-white"
                  : "text-[hsl(0_0%_40%)] hover:text-[hsl(0_0%_12%)]"
              }`}
            >
              All
            </button>
            {categories.map((category) => (
              <button
                key={category.slug}
                onClick={() => handleCategorySelect(category.slug)}
                className={`px-4 py-2 text-xs tracking-[0.1em] uppercase transition-all ${
                  selectedCategory === category.slug
                    ? "bg-[hsl(0_0%_12%)] text-white"
                    : "text-[hsl(0_0%_40%)] hover:text-[hsl(0_0%_12%)]"
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>

          {/* Search */}
          <form onSubmit={handleSearch} className="relative w-full md:w-72">
            <input
              type="text"
              placeholder="Search articles..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full py-3 px-5 pr-12 border border-[hsl(40_10%_88%)] bg-white text-sm tracking-wide focus:border-[hsl(38_55%_60%)] outline-none transition-colors"
            />
            {searchInput ? (
              <button
                type="button"
                onClick={handleClearSearch}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[hsl(0_0%_50%)] hover:text-[hsl(0_0%_12%)]"
              >
                <X className="w-4 h-4" />
              </button>
            ) : (
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[hsl(0_0%_50%)]" />
            )}
          </form>
        </div>

        {searchQuery && (
          <div className="mb-8">
            <p className="text-sm text-[hsl(0_0%_50%)]">
              Showing results for "<span className="text-[hsl(0_0%_12%)]">{searchQuery}</span>"
              <span className="ml-2 text-[hsl(38_55%_55%)]">({data?.meta?.total ?? 0} articles)</span>
            </p>
          </div>
        )}

        {isLoading && <LoadingState />}

        {isError && (
          <ErrorState
            message={error?.message || "Failed to load articles."}
            onRetry={() => refetch()}
          />
        )}

        {!isLoading && !isError && posts.length === 0 && (
          <EmptyState
            title="No articles found"
            description="Check back soon for new stories and insights."
          />
        )}

        {!isLoading && !isError && posts.length > 0 && (
          <>
            {/* Featured Post */}
            {featuredPost && !searchQuery && !selectedCategory && currentPage === 1 && (
              <Link
                to={`/blog/${featuredPost.slug}`}
                className="group block mb-16 animate-fade-in"
              >
                <div className="grid md:grid-cols-2 gap-8 items-center">
                  <div className="relative aspect-[4/3] overflow-hidden bg-[hsl(40_15%_96%)]">
                    {featuredPost.featured_image || featuredPost.thumbnail_url ? (
                      <img
                        src={featuredPost.featured_image || featuredPost.thumbnail_url}
                        alt={featuredPost.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-[hsl(40_15%_94%)] to-[hsl(40_15%_88%)]" />
                    )}
                  </div>
                  <div>
                    {featuredPost.category && (
                      <span className="text-[10px] tracking-[0.2em] uppercase text-[hsl(38_55%_55%)] block mb-4">
                        {typeof featuredPost.category === "string"
                          ? featuredPost.category
                          : (featuredPost.category as any)?.name}
                      </span>
                    )}
                    <h2 className="font-display text-3xl md:text-4xl lg:text-5xl text-[hsl(0_0%_12%)] group-hover:text-[hsl(38_55%_50%)] transition-colors mb-4 leading-tight">
                      {featuredPost.title}
                    </h2>
                    {featuredPost.excerpt && (
                      <p className="text-[hsl(0_0%_50%)] font-light text-lg leading-relaxed mb-6 line-clamp-3">
                        {featuredPost.excerpt}
                      </p>
                    )}
                    <div className="flex items-center gap-6 text-sm text-[hsl(0_0%_50%)]">
                      <span className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-[hsl(38_55%_60%)]" />
                        {formatDate(featuredPost.published_at || featuredPost.created_at)}
                      </span>
                      {featuredPost.author && <span>by {featuredPost.author}</span>}
                    </div>
                    <div className="mt-6 flex items-center gap-2 text-xs tracking-[0.1em] uppercase text-[hsl(0_0%_30%)] group-hover:text-[hsl(38_55%_50%)] transition-colors">
                      Read Article
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-2" />
                    </div>
                  </div>
                </div>
              </Link>
            )}

            {/* Divider */}
            {featuredPost && !searchQuery && !selectedCategory && currentPage === 1 && otherPosts.length > 0 && (
              <div className="divider-elegant mb-16">
                <span>More Stories</span>
              </div>
            )}

            {/* Articles Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {(searchQuery || selectedCategory || currentPage > 1 ? posts : otherPosts).map((post, index) => (
                <Link
                  key={post.id}
                  to={`/blog/${post.slug}`}
                  className="group animate-fade-in opacity-0"
                  style={{ animationDelay: `${index * 0.1}s`, animationFillMode: "forwards" }}
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-[hsl(40_15%_96%)] mb-5">
                    {post.featured_image || post.thumbnail_url ? (
                      <img
                        src={post.featured_image || post.thumbnail_url}
                        alt={post.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-[hsl(40_15%_94%)] to-[hsl(40_15%_88%)]" />
                    )}
                  </div>
                  {post.category && (
                    <span className="text-[10px] tracking-[0.2em] uppercase text-[hsl(38_55%_55%)] block mb-2">
                      {typeof post.category === "string"
                        ? post.category
                        : (post.category as any)?.name}
                    </span>
                  )}
                  <h3 className="font-display text-xl text-[hsl(0_0%_12%)] group-hover:text-[hsl(38_55%_50%)] transition-colors mb-3 line-clamp-2">
                    {post.title}
                  </h3>
                  <p className="text-sm text-[hsl(0_0%_50%)] font-light mb-4 line-clamp-2">
                    {post.excerpt}
                  </p>
                  <span className="text-xs text-[hsl(0_0%_50%)]">
                    {formatDate(post.published_at || post.created_at)}
                  </span>
                </Link>
              ))}
            </div>

            {/* Pagination */}
            {data?.meta && data.meta.last_page > 1 && (
              <div className="flex items-center justify-center gap-2 mt-16">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="px-4 py-2 border border-[hsl(40_10%_85%)] text-sm tracking-wide disabled:opacity-50 disabled:cursor-not-allowed hover:border-[hsl(38_55%_60%)] transition-colors"
                >
                  Previous
                </button>
                <span className="px-4 py-2 text-sm text-[hsl(0_0%_50%)]">
                  Page {currentPage} of {data.meta.last_page}
                </span>
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === data.meta.last_page}
                  className="px-4 py-2 border border-[hsl(40_10%_85%)] text-sm tracking-wide disabled:opacity-50 disabled:cursor-not-allowed hover:border-[hsl(38_55%_60%)] transition-colors"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default Blog;
