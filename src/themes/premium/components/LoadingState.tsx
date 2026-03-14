export function LoadingState() {
  return (
    <div className="flex flex-col items-center justify-center py-24">
      {/* Elegant spinner */}
      <div className="relative w-16 h-16">
        <div className="absolute inset-0 border border-[hsl(40_10%_90%)] rounded-full" />
        <div className="absolute inset-0 border-t border-[hsl(38_55%_60%)] rounded-full animate-spin" />
      </div>
      <p className="mt-6 text-xs tracking-[0.2em] uppercase text-[hsl(0_0%_50%)]">
        Loading
      </p>
    </div>
  );
}
