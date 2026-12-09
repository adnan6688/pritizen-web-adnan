import type { Product, ProductOption } from "@/app/data/products";
import type { StoreItem } from "@/app/types/commerce";
import { ProductSpecification } from "../server/services/product/productType";

type ProductChoiceFields = Pick<Product, "options" | "sizes" | "colors" | "specifications">;

function getLegacyProductOptions(product: ProductChoiceFields): ProductOption[] {
  const options = product.options?.length
    ? product.options
    : [
        ...(product.sizes?.length ? [{ name: "Size", values: product.sizes }] : []),
        ...(product.colors?.length ? [{ name: "Colour", values: product.colors }] : []),
      ];
  return options
    .filter((option) => option.name.trim() && option.values.length)
    .map((option) => ({
      name: option.name.trim(),
      values: [...new Set(option.values.map((value) => value.trim()).filter(Boolean))],
    }))
    .filter((option) => option.values.length > 0);
}

export function getProductOptions(product: ProductChoiceFields): ProductOption[] {
  const specificationOptions = (product.specifications ?? [])
    .filter((specification) =>
      specification.type === "dropdown"
      && specification.name.trim()
      && specification.options?.length,
    )
    .map((specification) => ({
      name: specification.name.trim(),
      values: [...new Set((specification.options ?? []).map((value) => value.trim()).filter(Boolean))],
    }))
    .filter((option) => option.values.length > 0);
  const optionNames = new Set(specificationOptions.map((option) => option.name.toLowerCase()));
  const legacyOptions = getLegacyProductOptions(product)
    .filter((option) => !optionNames.has(option.name.toLowerCase()));
  return [...specificationOptions, ...legacyOptions];
}

export function getProductSpecifications(product: ProductChoiceFields): ProductSpecification[] {
  const specifications = [...(product.specifications ?? [])];
  for (const option of getProductOptions(product)) {
    const specificationIndex = specifications.findIndex((specification) =>
      specification.name.trim().toLowerCase() === option.name.toLowerCase(),
    );
    const customerChoiceField: ProductSpecification = {
      name: option.name,
      value: "",
      type: "dropdown",
      options: option.values,
    };
    if (specificationIndex < 0) {
      specifications.push(customerChoiceField);
    } else if (specifications[specificationIndex].type !== "dropdown") {
      specifications[specificationIndex] = customerChoiceField;
    } else if (!specifications[specificationIndex].options?.length) {
      specifications[specificationIndex] = customerChoiceField;
    }
  }
  return specifications;
}

export function formatStoreItemOptions(item: Pick<StoreItem, "options" | "size" | "color">) {
  const options = Object.entries(item.options ?? {})
    .filter(([, value]) => value)
    .map(([name, value]) => `${name}: ${value}`);
  if (options.length) return options;
  return [
    ...(item.size ? [`Size: ${item.size}`] : []),
    ...(item.color ? [`Colour: ${item.color}`] : []),
  ];
}
