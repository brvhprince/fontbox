import { LoadingLabel, Skeleton } from "@/components/ui/skeleton";

export default function ProjectsLoading() {
  return (
    <div className="mx-auto max-w-[1400px] px-5 pt-8 pb-24 sm:px-8 lg:pt-10">
      <LoadingLabel>Loading projects…</LoadingLabel>
      <div className="mb-8 flex items-end justify-between">
        <div className="space-y-3">
          <Skeleton className="h-12 w-56 rounded-2xl" />
          <Skeleton className="h-4 w-80 max-w-full rounded-lg" />
        </div>
        <Skeleton className="h-10 w-36 rounded-full" />
      </div>
      <div className="grid gap-5 [grid-template-columns:repeat(auto-fill,minmax(300px,1fr))]">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="overflow-hidden rounded-[1.75rem] border border-line bg-card">
            <div className="space-y-3 bg-sunken/50 p-6 pt-24">
              <Skeleton className="h-9 w-4/5 rounded-xl" />
              <div className="flex gap-1.5">
                <Skeleton className="h-6 w-20 rounded-full" />
                <Skeleton className="h-6 w-24 rounded-full" />
              </div>
            </div>
            <div className="flex items-center justify-between px-6 py-4">
              <div className="space-y-2">
                <Skeleton className="h-4 w-36 rounded-lg" />
                <Skeleton className="h-3 w-20 rounded-lg" />
              </div>
              <Skeleton className="h-6 w-16 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
