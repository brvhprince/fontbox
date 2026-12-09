import { CardGridSkeleton, LoadingLabel, Skeleton } from "@/components/ui/skeleton";

export default function LibraryLoading() {
  return (
    <div className="mx-auto max-w-[1400px] px-5 pt-8 pb-24 sm:px-8 lg:pt-10">
      <LoadingLabel>Loading your library…</LoadingLabel>
      <div className="mb-7 space-y-3">
        <Skeleton className="h-4 w-32 rounded-lg" />
        <Skeleton className="h-12 w-80 max-w-full rounded-2xl" />
        <Skeleton className="h-4 w-56 rounded-lg" />
      </div>
      <Skeleton className="mb-6 h-[60px] rounded-[1.75rem]" />
      <CardGridSkeleton />
    </div>
  );
}
