import { Package } from "lucide-react";
import { Link } from "react-router-dom";

interface EmptyStateProps {
  title?: string;
  description?: string;
  actionLabel?: string;
  actionTo?: string;
  icon?: React.ReactNode;
}

export function EmptyState({
  title = "Nothing here yet",
  description = "Check back soon for new additions.",
  actionLabel,
  actionTo,
  icon,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="w-20 h-20 border border-[hsl(40_10%_90%)] flex items-center justify-center mb-6">
        {icon || <Package className="w-8 h-8 text-[hsl(38_55%_60%)]" />}
      </div>
      <h3 className="font-display text-2xl text-[hsl(0_0%_15%)] mb-2">{title}</h3>
      <p className="text-sm text-[hsl(0_0%_50%)] font-light max-w-md mb-8">{description}</p>
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="px-8 py-3 bg-[hsl(0_0%_12%)] text-white text-xs tracking-[0.15em] uppercase hover:bg-[hsl(38_55%_50%)] transition-colors"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
