import { cn } from "@/lib/utils";

/** Soft shimmering placeholder (see the `skeleton` utility in globals.css) */
export function Skeleton({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return <div aria-hidden className={cn("skeleton rounded-2xl", className)} style={style} />;
}

export function CardGridSkeleton({ count = 8, min = 280, cardClass }: { count?: number; min?: number; cardClass?: string }) {
  return (
    <div className="grid gap-5" style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${min}px, 1fr))` }}>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={cn("overflow-hidden rounded-3xl border border-line bg-card", cardClass)}
          style={{ animationDelay: `${i * 60}ms` }}
        >
          <div className="flex gap-2 px-4 pt-4">
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
          <div className="space-y-3 px-5 py-6">
            <Skeleton className="h-9 w-4/5 rounded-xl" />
            <Skeleton className="h-9 w-3/5 rounded-xl" />
          </div>
          <div className="flex items-end justify-between border-t border-line/70 bg-sunken/40 px-5 py-3.5">
            <div className="space-y-2">
              <Skeleton className="h-4 w-28 rounded-lg" />
              <Skeleton className="h-3 w-20 rounded-lg" />
            </div>
            <Skeleton className="h-4 w-12 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Announces loading to screen readers without showing anything */
export function LoadingLabel({ children }: { children: React.ReactNode }) {
  return (
    <span role="status" className="sr-only">
      {children}
    </span>
  );
}
