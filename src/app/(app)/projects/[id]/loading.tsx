import { LoadingLabel, Skeleton } from "@/components/ui/skeleton";

export default function ProjectLoading() {
  return (
    <div className="mx-auto max-w-[1200px] px-5 pt-6 pb-24 sm:px-8 lg:pt-8">
      <LoadingLabel>Loading project…</LoadingLabel>
      <div className="mb-6 flex items-center justify-between">
        <Skeleton className="h-6 w-24 rounded-full" />
        <div className="flex gap-2">
          <Skeleton className="h-10 w-20 rounded-full" />
          <Skeleton className="h-10 w-28 rounded-full" />
        </div>
      </div>
      <div className="mb-10 space-y-4 rounded-[2.5rem] bg-sunken/60 px-8 py-12 sm:px-12">
        <Skeleton className="h-4 w-24 rounded-lg" />
        <Skeleton className="h-14 w-96 max-w-full rounded-2xl" />
        <Skeleton className="h-4 w-40 rounded-lg" />
      </div>
      <div className="space-y-4">
        {[64, 96, 48].map((h, i) => (
          <div key={i} className="space-y-5 rounded-[1.75rem] border border-line bg-card p-8">
            <Skeleton className="h-7 w-40 rounded-full" />
            <Skeleton className="rounded-2xl" style={{ height: h }} />
          </div>
        ))}
      </div>
    </div>
  );
}
