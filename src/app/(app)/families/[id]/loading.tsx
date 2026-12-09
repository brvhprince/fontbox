import { LoadingLabel, Skeleton } from "@/components/ui/skeleton";

export default function FamilyLoading() {
  return (
    <div className="mx-auto max-w-[1400px] px-5 pt-6 pb-24 sm:px-8 lg:pt-8">
      <LoadingLabel>Loading font…</LoadingLabel>
      <div className="mb-6 flex items-center justify-between">
        <Skeleton className="h-6 w-20 rounded-full" />
        <div className="flex gap-2">
          <Skeleton className="size-10 rounded-full" />
          <Skeleton className="h-10 w-36 rounded-full" />
          <Skeleton className="h-10 w-32 rounded-full" />
        </div>
      </div>
      <div className="mb-8 space-y-4">
        <Skeleton className="h-16 w-[28rem] max-w-full rounded-2xl sm:h-20" />
        <div className="flex gap-2">
          <Skeleton className="h-5 w-28 rounded-lg" />
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-5 w-12 rounded-full" />
        </div>
      </div>
      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-8">
          <div className="overflow-hidden rounded-[2rem] border border-line bg-card">
            <div className="flex items-center justify-between border-b border-line px-6 py-3">
              <Skeleton className="h-9 w-28 rounded-full" />
              <Skeleton className="h-6 w-64 rounded-full" />
            </div>
            <div className="space-y-4 px-10 py-14">
              <Skeleton className="h-20 w-11/12 rounded-2xl" />
              <Skeleton className="h-20 w-2/3 rounded-2xl" />
            </div>
          </div>
          <div className="flex gap-6 border-b border-line pb-3">
            {[72, 56, 52, 64, 48].map((w, i) => (
              <Skeleton key={i} className="h-4 rounded-lg" style={{ width: w }} />
            ))}
          </div>
          <Skeleton className="h-72 rounded-[1.75rem]" />
        </div>
        <div className="space-y-6 rounded-[1.75rem] border border-line bg-card/60 p-5">
          {[44, 44, 72, 44, 96].map((h, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-3 w-20 rounded-md" />
              <Skeleton className="rounded-2xl" style={{ height: h }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
