import { Link } from "react-router-dom";
import { MessageCircle, Eye, Clock, User } from "lucide-react";

interface Post {
  id: number;
  title: string;
  content?: string;
  author_name?: string;
  view_count?: number;
  comment_count?: number;
  created_at: string;
}

interface PostListProps {
  posts: Post[];
}

export function PostList({ posts }: PostListProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const truncateContent = (content: string, maxLength: number = 120) => {
    const stripped = content.replace(/<[^>]*>/g, "");
    if (stripped.length <= maxLength) return stripped;
    return stripped.slice(0, maxLength).trim() + "...";
  };

  return (
    <div className="space-y-0">
      {posts.map((post, index) => (
        <Link
          key={post.id}
          to={`/posts/${post.id}`}
          className="group block py-8 border-b border-[hsl(40_10%_92%)] last:border-b-0 animate-fade-in opacity-0"
          style={{ animationDelay: `${index * 0.05}s`, animationFillMode: "forwards" }}
        >
          <div className="flex items-start justify-between gap-8">
            <div className="flex-1 min-w-0">
              {/* Meta */}
              <div className="flex items-center gap-4 mb-3">
                <span className="flex items-center gap-1.5 text-xs text-[hsl(0_0%_50%)]">
                  <User className="w-3.5 h-3.5" />
                  {post.author_name || "Anonymous"}
                </span>
                <span className="flex items-center gap-1.5 text-xs text-[hsl(0_0%_50%)]">
                  <Clock className="w-3.5 h-3.5" />
                  {formatDate(post.created_at)}
                </span>
              </div>

              {/* Title */}
              <h3 className="font-display text-xl md:text-2xl text-[hsl(0_0%_15%)] group-hover:text-[hsl(38_55%_50%)] transition-colors mb-2 line-clamp-1">
                {post.title}
              </h3>

              {/* Excerpt */}
              {post.content && (
                <p className="text-sm text-[hsl(0_0%_50%)] font-light line-clamp-2 leading-relaxed">
                  {truncateContent(post.content)}
                </p>
              )}
            </div>

            {/* Stats */}
            <div className="hidden sm:flex items-center gap-6 text-xs text-[hsl(0_0%_50%)]">
              <span className="flex items-center gap-1.5">
                <Eye className="w-4 h-4" />
                {post.view_count || 0}
              </span>
              <span className="flex items-center gap-1.5">
                <MessageCircle className="w-4 h-4" />
                {post.comment_count || 0}
              </span>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
