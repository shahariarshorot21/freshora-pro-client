import { ProductGridSkeleton } from "@/components/shared/loading";

export default function GlobalLoading() {
  return (
    <div className="container-shell space-y-8 py-10">
      <div className="space-y-3">
        <div className="h-8 w-56 animate-pulse rounded-lg bg-muted" />
        <div className="h-4 w-80 max-w-full animate-pulse rounded-md bg-muted" />
      </div>
      <ProductGridSkeleton count={6} />
    </div>
  );
}
