import { Link } from "react-router-dom";
import { MessageCircle, Clock, ArrowRight } from "lucide-react";

interface PostCardProps {
  post: {
    id: number;
    title: string;
    content?: string;
    author_name?: string;
    thumbnail_url?: string;
    created_at: string;
    comment_count?: number;
  };
  index?: number;
  variant?: "default" | "featured";
}

export function PostCard({ post, index = 0, variant = "default" }: PostCardProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const truncateContent = (content: string, maxLength: number = 150) => {
    const stripped = content.replace(/<[^>]*>/g, "");
    if (stripped.length <= maxLength) return stripped;
    return stripped.slice(0, maxLength).trim() + "...";
  };

  if (variant === "featured") {
    return (
      <Link
        to={`/posts/${post.id}`}
        className="group block animate-fade-in opacity-0"
        style={{ animationDelay: `${index * 0.1}s`, animationFillMode: "forwards" }}
      >
        <div className="relative aspect-[16/10] overflow-hidden bg-[hsl(40_15%_96%)] mb-6">
          {post.thumbnail_url ? (
            <img
              src={post.thumbnail_url}
              alt={post.title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[hsl(40_15%_94%)] to-[hsl(40_15%_90%)]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        </div>
        <div className="flex items-center gap-4 mb-3">
          <span className="text-[10px] tracking-[0.15em] uppercase text-[hsl(38_55%_55%)]">
            {formatDate(post.created_at)}
          </span>
          {post.comment_count !== undefined && post.comment_count > 0 && (
            <span className="flex items-center gap-1.5 text-xs text-[hsl(0_0%_50%)]">
              <MessageCircle className="w-3.5 h-3.5" />
              {post.comment_count}
            </span>
          )}
        </div>
        <h3 className="font-display text-2xl md:text-3xl text-[hsl(0_0%_15%)] group-hover:text-[hsl(38_55%_50%)] transition-colors mb-3">
          {post.title}
        </h3>
        {post.content && (
          <p className="text-sm text-[hsl(0_0%_50%)] font-light leading-relaxed line-clamp-3">
            {truncateContent(post.content, 200)}
          </p>
        )}
        <div className="mt-4 flex items-center gap-2 text-xs tracking-[0.1em] uppercase text-[hsl(0_0%_30%)] group-hover:text-[hsl(38_55%_50%)] transition-colors">
          Read More
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </div>
      </Link>
    );
  }

  return (
    <Link
      to={`/posts/${post.id}`}
      className="group block animate-fade-in opacity-0"
      style={{ animationDelay: `${index * 0.1}s`, animationFillMode: "forwards" }}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[hsl(40_15%_96%)] mb-4">
        {post.thumbnail_url ? (
          <img
            src={post.thumbnail_url}
            alt={post.title}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[hsl(40_15%_94%)] to-[hsl(40_15%_90%)]" />
        )}
      </div>
      <div className="flex items-center gap-3 mb-2">
        <Clock className="w-3.5 h-3.5 text-[hsl(38_55%_55%)]" />
        <span className="text-[10px] tracking-[0.15em] uppercase text-[hsl(0_0%_50%)]">
          {formatDate(post.created_at)}
        </span>
      </div>
      <h3 className="font-display text-lg text-[hsl(0_0%_15%)] group-hover:text-[hsl(38_55%_50%)] transition-colors line-clamp-2">
        {post.title}
      </h3>
    </Link>
  );
}
