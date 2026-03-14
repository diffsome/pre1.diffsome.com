import { AlertCircle } from "lucide-react";

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({
  message = "Something went wrong. Please try again.",
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="w-20 h-20 border border-[hsl(0_72%_90%)] flex items-center justify-center mb-6">
        <AlertCircle className="w-8 h-8 text-[hsl(0_72%_51%)]" />
      </div>
      <h3 className="font-display text-2xl text-[hsl(0_0%_15%)] mb-2">An Error Occurred</h3>
      <p className="text-sm text-[hsl(0_0%_50%)] font-light max-w-md mb-8">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="px-8 py-3 bg-[hsl(0_0%_12%)] text-white text-xs tracking-[0.15em] uppercase hover:bg-[hsl(38_55%_50%)] transition-colors"
        >
          Try Again
        </button>
      )}
    </div>
  );
}
