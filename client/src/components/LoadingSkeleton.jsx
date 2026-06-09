export const LoadingSkeleton = ({ rows = 3 }) => (
  <div className="space-y-4">
    {Array.from({ length: rows }).map((_, index) => (
      <div key={index} className="h-28 animate-pulse rounded-xl border border-white/10 bg-white/[0.06]" />
    ))}
  </div>
);
