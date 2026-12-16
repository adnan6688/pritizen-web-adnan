export function ProductCardSkeletons({
  count,
  className,
}: {
  count: number;
  className: string;
}) {
  return (
    <div role="status" aria-label="Loading products" className={className}>
      <span className="sr-only">Loading products…</span>

      {Array.from({ length: count }, (_, index) => (
        <article
          key={index}
          aria-hidden="true"
          className="rounded-[1.5rem] border border-[#eee8d8] bg-[#fffaf0]/80 p-2.5 shadow-sm"
        >
          <div className="aspect-square animate-pulse rounded-2xl bg-[#ece8da]" />

          <div className="space-y-3 px-1 pb-1 pt-3">
            <div className="h-3 w-1/3 animate-pulse rounded bg-[#ece8da]" />
            <div className="h-5 w-4/5 animate-pulse rounded bg-[#ece8da]" />
            <div className="h-4 w-2/5 animate-pulse rounded bg-[#ece8da]" />

            <div className="flex items-center justify-between pt-2">
              <div className="h-4 w-1/4 animate-pulse rounded bg-[#ece8da]" />
              <div className="size-9 animate-pulse rounded-full bg-[#ece8da]" />
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}





export function CategoryCardSkeletons() {
  return (
    <div
      role="status"
      aria-label="Loading categories"
      className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6"
    >
      <span className="sr-only">Loading categories…</span>

      {Array.from({ length: 6 }, (_, index) => (
        <article
          key={index}
          aria-hidden="true"
          className="rounded-[1.75rem] border border-[#eee8d8] bg-[#fffaf0] p-3"
        >
          <div className="aspect-[4/5] animate-pulse rounded-t-[999px] rounded-b-2xl bg-[#ece8da]" />

          <div className="mx-auto mt-3 h-4 w-3/4 animate-pulse rounded bg-[#ece8da]" />
          <div className="mx-auto mt-2 h-3 w-1/2 animate-pulse rounded bg-[#ece8da]" />
        </article>
      ))}
    </div>
  );
}



export function CircleProductSkeletons() {
  return (
    <div
      role="status"
      aria-label="Loading featured products"
      className="grid grid-cols-2 justify-items-center gap-5 sm:grid-cols-3 lg:grid-cols-5"
    >
      <span className="sr-only">Loading featured products…</span>

      {Array.from({ length: 5 }, (_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className={`aspect-square w-full max-w-[220px] animate-pulse rounded-full bg-[#ece8da] ${index === 4 ? "col-span-2 sm:col-span-1" : ""
            }`}
        />
      ))}
    </div>
  );
}
