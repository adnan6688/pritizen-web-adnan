import { ProductDetails } from "./productfirebaseactions";
import { CATEGORY_TYPES, CategoryType, ProductSpecification } from "./productType";

export  function inventoryStatus(stock: number) {
  if (stock <= 0) {
    return {
      label: "Out of stock",
      className: "bg-[#fde8e7] text-[#b42318]",
    };
  }

  if (stock < 5) {
    return {
      label: "Low stock",
      className: "bg-[#fff4dd] text-[#8a5a00]",
    };
  }

  return {
    label: "In stock",
    className: "bg-[#eaf1dc] text-[#506b20]",
  };
}


export function getProductImages(product?: ProductDetails): string[] {
  return Array.from({ length: 3 }, (_, index) => {
    return product?.imageUrls?.[index] ?? "";
  });
}


export function getInitialCategoryType(
  product?: ProductDetails
): CategoryType | "" {
  const value = String(product?.categoryType ?? "");

  return CATEGORY_TYPES.some((item) => item.value === value)
    ? (value as CategoryType)
    : "";
}



export function getInitialSpecifications(
  product?: ProductDetails
): ProductSpecification[] {
  if (!product?.specifications) return [];

  return product.specifications.map((item) => ({
    name: item.name ?? "",
    value: item.value ?? "",
    type: item.type ?? "text",
    options: [...(item.options ?? [])],
  }));
}
