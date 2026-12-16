export type ProductTag = "Trending" | "Popular" | "New" | "Upcoming" | "Best Selling";

const tagStyles: Record<ProductTag, string> = {
  Trending: "border-[#d6dec8] bg-[#edf0e3] text-[#596646]",
  Popular: "border-[#e4d7b4] bg-[#f7f0dc] text-[#77623c]",
  New: "border-[#e8d5ca] bg-[#f8eee7] text-[#835d50]",
  Upcoming: "border-[#d6dec8] bg-[#edf0e3] text-[#596646]",
  "Best Selling": "border-[#e2d9c9] bg-[#f1ece2] text-[#695c46]",
};

export default function ProductTags({
  tags,
  inline = false,
}: {
  tags: readonly ProductTag[];
  inline?: boolean;
}) {
  return (
    <div
      role="list"
      aria-label="Product tags"
      className={inline ? "flex flex-wrap gap-1.5" : "absolute left-3 top-3 flex flex-wrap gap-1.5"}
    >
      {tags.map((tag) => (
        <span
          key={tag}
          role="listitem"
          className={`rounded-full border px-3 py-1.5 text-xs font-bold leading-normal shadow-sm ${tagStyles[tag]}`}
        >
          {tag}
        </span>
      ))}
    </div>
  );
}
