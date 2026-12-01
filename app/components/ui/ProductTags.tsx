export type ProductTag = "Offer" | "Trending" | "Popular" | "New";

const tagStyles: Record<ProductTag, string> = {
  Offer: "bg-[#fee2e2] text-[#b42318]",
  Trending: "bg-[#dbeafe] text-[#1d4ed8]",
  Popular: "bg-[#fef3c7] text-[#92400e]",
  New: "bg-[#ede9fe] text-[#6d28d9]",
};

export default function ProductTags({ tags }: { tags: readonly ProductTag[] }) {
  return (
    <div aria-label="Product tags" className="absolute left-3 top-3 flex flex-wrap gap-1">
      {tags.map((tag) => (
        <span key={tag} className={`rounded-full px-2 py-1 text-[9px] font-bold leading-none shadow-sm ${tagStyles[tag]}`}>
          {tag}
        </span>
      ))}
    </div>
  );
}
