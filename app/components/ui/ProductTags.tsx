export type ProductTag = "Trending" | "Popular" | "New" | "Upcoming" | "Best Selling";

const tagStyles: Record<ProductTag, string> = {
  Trending: "border-[#b9d8fa] bg-[#dbeafe] text-[#1d4ed8]",
  Popular: "border-[#f3d996] bg-[#fef3c7] text-[#92400e]",
  New: "border-[#d3c7fa] bg-[#ede9fe] text-[#6d28d9]",
  Upcoming: "border-[#b8e4c4] bg-[#dcfce7] text-[#166534]",
  "Best Selling": "border-[#f6c6d9] bg-[#fce7f3] text-[#9d174d]",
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
          className={`rounded-full border px-3 py-1.5 text-xs font-bold leading-tight shadow-sm ${tagStyles[tag]}`}
        >
          {tag}
        </span>
      ))}
    </div>
  );
}
