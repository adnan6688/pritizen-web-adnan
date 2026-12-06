"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import initialProducts, { type Product } from "@/app/data/products";
import type {
  CatalogCategory,
  CustomerOrder,
  CustomerReview,
  OrderStatus,
  StoreItem,
} from "@/app/types/commerce";
import { getAmountPaidUpfront, getDeliveryFee } from "@/app/utils/orderPricing";

export type { StoreItem } from "@/app/types/commerce";

type NewOrder = Omit<CustomerOrder, "id" | "createdAt" | "items" | "subtotal" | "status"> & {
  payment: Omit<CustomerOrder["payment"], "advanceMethod" | "proofDataUrl"> & {
    advanceMethod: Exclude<CustomerOrder["payment"]["method"], "cash-on-delivery">;
    proofDataUrl: string;
  };
};
type NewReview = Omit<CustomerReview, "id" | "createdAt" | "moderationStatus">;
type NewProduct = Omit<Product, "id" | "createdAt" | "newTagAddedAt">;

type StoreContextValue = {
  cart: StoreItem[];
  orders: CustomerOrder[];
  reviews: CustomerReview[];
  products: Product[];
  categories: CatalogCategory[];
  favoriteProductIds: string[];
  hydrated: boolean;
  toggleFavorite: (productId: string) => void;
  addToCart: (item: Omit<StoreItem, "quantity">) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  updateCartDesign: (id: string, design?: { dataUrl: string; fileName: string }) => void;
  createOrder: (details: NewOrder) => CustomerOrder;
  updateOrderStatus: (orderId: string, status: OrderStatus) => boolean;
  addReview: (review: NewReview) => CustomerReview;
  updateReviewModeration: (reviewId: string, status: CustomerReview["moderationStatus"]) => boolean;
  addProduct: (product: NewProduct) => Product;
  updateProduct: (productId: string, changes: Partial<NewProduct>) => boolean;
  deleteProduct: (productId: string) => boolean;
  
  addCategory: (name: string, image: string) => CatalogCategory;

  updateCategory: (categoryId: string, name: string, image?: string) => boolean;
  addSubcategory: (categoryId: string, name: string) => boolean;
  updateSubcategory: (categoryId: string, currentName: string, name: string) => boolean;
  deleteSubcategory: (categoryId: string, name: string) => boolean;
};

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_STORAGE_KEY = "kitcraft-cart";
const ORDER_STORAGE_KEY = "kitcraft-orders";
const REVIEW_STORAGE_KEY = "kitcraft-reviews";
const PRODUCT_STORAGE_KEY = "kitcraft-products";
const CATEGORY_STORAGE_KEY = "kitcraft-categories";
const FAVORITES_STORAGE_KEY = "kitcraft-favorites";
const NEW_TAG_LIFETIME = 3 * 24 * 60 * 60 * 1000;

const defaultProducts: Product[] = initialProducts.map((product) => ({
  ...product,
  stock: product.stock ?? 10,
  createdAt: product.createdAt ?? new Date().toISOString(),
  newTagAddedAt: product.newTagAddedAt
    ?? (product.tags.includes("New") ? new Date().toISOString() : undefined),
}));

function makeDefaultCategories(): CatalogCategory[] {
  const grouped = new Map<string, Set<string>>();
  for (const product of defaultProducts) {
    const subcategories = grouped.get(product.category) ?? new Set<string>();
    if (product.subcategory) subcategories.add(product.subcategory);
    grouped.set(product.category, subcategories);
  }

  return [...grouped.entries()].map(([name, subcategories]) => ({
    id: `category-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    name,
    subcategories: [...subcategories],
  }));
}

function restoreProductOptions(product: Product): Product {
  if (product.options !== undefined || product.sizes !== undefined || product.colors !== undefined) {
    return product;
  }
  const seedOptions = initialProducts.find((seed) => seed.id === product.id)?.options;
  return seedOptions ? { ...product, options: seedOptions } : product;
}

function expireNewTags(items: Product[]): Product[] {
  const now = Date.now();
  let changed = false;
  const updatedItems = items.map((product) => {
    const addedAt = product.newTagAddedAt ?? product.createdAt;
    if (
      !addedAt
      || !product.tags.includes("New")
      || now - new Date(addedAt).getTime() < NEW_TAG_LIFETIME
    ) {
      return product;
    }

    changed = true;
    return { ...product, tags: product.tags.filter((tag) => tag !== "New") };
  });
  return changed ? updatedItems : items;
}

function getProductId(item: StoreItem, catalog: Product[]) {
  if (item.productId) return item.productId;
  return catalog.find((product) =>
    item.id === `product-${product.id}` || item.id.startsWith(`product-${product.id}-`),
  )?.id;
}

export function getAvailableOrderStatuses(status: OrderStatus): Exclude<OrderStatus, "placed">[] {
  if (status === "placed") return ["approved", "rejected"];
  if (status === "approved") return ["handed-over", "rejected"];
  return [];
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<StoreItem[]>([]);
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [reviews, setReviews] = useState<CustomerReview[]>([]);
  const [products, setProducts] = useState<Product[]>(defaultProducts);
  const [categories, setCategories] = useState<CatalogCategory[]>(makeDefaultCategories);
  const [favoriteProductIds, setFavoriteProductIds] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const savedCart = localStorage.getItem(CART_STORAGE_KEY);
    const savedOrders = localStorage.getItem(ORDER_STORAGE_KEY);
    const savedReviews = localStorage.getItem(REVIEW_STORAGE_KEY);
    const savedProducts = localStorage.getItem(PRODUCT_STORAGE_KEY);
    const savedCategories = localStorage.getItem(CATEGORY_STORAGE_KEY);
    const savedFavorites = localStorage.getItem(FAVORITES_STORAGE_KEY);
    queueMicrotask(() => {
      if (savedCart) setCart(JSON.parse(savedCart));
      if (savedOrders) {
        const restoredOrders = JSON.parse(savedOrders) as CustomerOrder[];
        setOrders(restoredOrders.map((order) => ({
          ...order,
          deliveryFee: order.deliveryFee ?? 0,
          payment: {
            ...order.payment,
            advanceMethod: order.payment.advanceMethod
              ?? (order.payment.method === "cash-on-delivery" ? undefined : order.payment.method),
            amountPaidUpfront: order.payment.amountPaidUpfront
              ?? (order.payment.method === "cash-on-delivery" ? 0 : order.subtotal),
          },
          status: (order.status as string) === "delivered" ? "handed-over" : order.status,
        })));
      }
      if (savedReviews) {
        const restoredReviews = JSON.parse(savedReviews) as CustomerReview[];
        setReviews(restoredReviews.map((review) => ({
          ...review,
          orderId: review.orderId ?? "",
          moderationStatus: review.moderationStatus ?? "pending",
        })));
      }
      if (savedProducts) {
        const restoredProducts = JSON.parse(savedProducts) as Product[];
        setProducts(expireNewTags(restoredProducts.map((product) => ({
          ...restoreProductOptions(product),
          stock: product.stock ?? 10,
        }))));
      } else {
        setProducts(expireNewTags(defaultProducts));
      }
      if (savedCategories) setCategories(JSON.parse(savedCategories));
      if (savedFavorites) {
        try {
          const restoredFavorites: unknown = JSON.parse(savedFavorites);
          if (Array.isArray(restoredFavorites) && restoredFavorites.every((id) => typeof id === "string")) {
            setFavoriteProductIds(restoredFavorites);
          } else {
            console.error("Saved favorites data is invalid.");
          }
        } catch (error) {
          console.error("Could not restore saved favorites:", error);
        }
      }
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(PRODUCT_STORAGE_KEY, JSON.stringify(products));
    localStorage.setItem(CATEGORY_STORAGE_KEY, JSON.stringify(categories));
  }, [products, categories, hydrated]);

  useEffect(() => {
    if (hydrated) localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favoriteProductIds));
  }, [favoriteProductIds, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    const timer = window.setInterval(() => {
      setProducts((current) => expireNewTags(current));
    }, 60_000);
    return () => window.clearInterval(timer);
  }, [hydrated]);

  const addToCart = (item: Omit<StoreItem, "quantity">) => {
    setCart((current) => {
      const existing = current.find((entry) => entry.id === item.id);
      const currentQuantity = current
        .filter((entry) => item.productId ? entry.productId === item.productId : entry.id === item.id)
        .reduce((total, entry) => total + entry.quantity, 0);
      const availableStock = item.stock ?? existing?.stock;
      if (availableStock !== undefined && currentQuantity >= availableStock) return current;
      if (existing) {
        return current.map((entry) =>
          entry.id === item.id
            ? { ...entry, ...item, quantity: entry.quantity + 1 }
            : entry,
        );
      }
      return [...current, { ...item, quantity: 1 }];
    });
  };

  const toggleFavorite = (productId: string) => {
    setFavoriteProductIds((current) =>
      current.includes(productId)
        ? current.filter((id) => id !== productId)
        : [...current, productId],
    );
  };

  const removeFromCart = (id: string) => {
    setCart((current) => current.filter((item) => item.id !== id));
  };

  const updateQuantity = (id: string, quantity: number) => {
    setCart((current) => {
      if (quantity < 1) return current.filter((item) => item.id !== id);
      const selectedItem = current.find((item) => item.id === id);
      if (!selectedItem) return current;
      const otherVariantQuantity = current
        .filter((entry) => entry.id !== id && selectedItem.productId && entry.productId === selectedItem.productId)
        .reduce((total, entry) => total + entry.quantity, 0);
      const maxQuantity = Math.max(0, (selectedItem.stock ?? Number.MAX_SAFE_INTEGER) - otherVariantQuantity);
      const updatedQuantity = Math.min(maxQuantity, quantity);
      if (updatedQuantity === 0) return current.filter((item) => item.id !== id);
      return current.map((item) => item.id === id ? { ...item, quantity: updatedQuantity } : item);
    });
  };

  const updateCartDesign = (id: string, design?: { dataUrl: string; fileName: string }) => {
    setCart((current) => current.map((item) => {
      if (item.id !== id) return item;
      return design
        ? { ...item, customDesignDataUrl: design.dataUrl, customDesignFileName: design.fileName }
        : { ...item, customDesignDataUrl: undefined, customDesignFileName: undefined };
    }));
  };

  const createOrder = (details: NewOrder) => {
    if (cart.length === 0) throw new Error("Cannot place an order with an empty cart.");
    if (!details.customer.district.trim()) throw new Error("Enter a delivery district before placing the order.");

    const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
    const expectedDeliveryFee = getDeliveryFee(details.customer.district);
    const expectedUpfrontAmount = getAmountPaidUpfront(
      subtotal,
      expectedDeliveryFee,
      details.payment.method,
    );
    if (details.deliveryFee !== expectedDeliveryFee) {
      throw new Error("The delivery fee does not match the delivery district.");
    }
    if (details.payment.amountPaidUpfront !== expectedUpfrontAmount) {
      throw new Error("The advance payment amount does not match the order total.");
    }
    if (!details.payment.transactionId.trim() || !details.payment.proofDataUrl) {
      throw new Error("Add the advance payment transaction ID and screenshot before placing the order.");
    }

    const requestedQuantities = new Map<string, number>();
    for (const item of cart) {
      const productId = getProductId(item, products);
      if (productId) {
        requestedQuantities.set(productId, (requestedQuantities.get(productId) ?? 0) + item.quantity);
      }
    }
    for (const [productId, quantity] of requestedQuantities) {
      const product = products.find((item) => item.id === productId);
      if (product && typeof product.stock === "number" && quantity > product.stock) {
        throw new Error(`${product.name} no longer has enough stock. Update your cart and try again.`);
      }
    }

    const nextProducts = products.map((product) => {
      const quantity = requestedQuantities.get(product.id);
      return quantity ? { ...product, stock: Math.max(0, (product.stock ?? 0) - quantity) } : product;
    });
    const order: CustomerOrder = {
      ...details,
      id: `KC-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      createdAt: new Date().toISOString(),
      items: cart,
      subtotal,
      status: "placed",
    };
    const nextOrders = [order, ...orders];

    localStorage.setItem(PRODUCT_STORAGE_KEY, JSON.stringify(nextProducts));
    localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(nextOrders));
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify([]));
    setProducts(nextProducts);
    setOrders(nextOrders);
    setCart([]);
    return order;
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    const order = orders.find((item) => item.id === orderId);
    if (!order || !getAvailableOrderStatuses(order.status).some((availableStatus) => availableStatus === status)) return false;

    const nextProducts = status === "rejected"
      ? products.map((product) => {
          const restockQuantity = order.items
            .filter((item) => getProductId(item, products) === product.id)
            .reduce((total, item) => total + item.quantity, 0);
          return restockQuantity
            ? { ...product, stock: (product.stock ?? 0) + restockQuantity }
            : product;
        })
      : products;
    const nextOrders = orders.map((item) =>
      item.id === orderId
        ? {
            ...item,
            status,
            ...(status === "handed-over" ? { handedOverAt: new Date().toISOString() } : {}),
          }
        : item,
    );
    if (status === "rejected") {
      localStorage.setItem(PRODUCT_STORAGE_KEY, JSON.stringify(nextProducts));
      setProducts(nextProducts);
    }
    localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(nextOrders));
    setOrders(nextOrders);
    return true;
  };

  const addReview = (review: NewReview) => {
    const eligibleOrder = orders.find((order) =>
      order.id === review.orderId
      && order.status === "handed-over"
      && order.items.some((item) =>
        item.id === `product-${review.productId}`
        || item.id.startsWith(`product-${review.productId}-`),
      ),
    );
    if (!eligibleOrder) throw new Error("Reviews are available only for products in handed-over orders.");
    if (reviews.some((item) => item.orderId === review.orderId && item.productId === review.productId)) {
      throw new Error("A review has already been submitted for this order and product.");
    }

    const newReview: CustomerReview = {
      ...review,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      moderationStatus: "pending",
    };
    const nextReviews = [newReview, ...reviews];
    localStorage.setItem(REVIEW_STORAGE_KEY, JSON.stringify(nextReviews));
    setReviews(nextReviews);
    return newReview;
  };

  const updateReviewModeration = (
    reviewId: string,
    status: CustomerReview["moderationStatus"],
  ) => {
    if (!reviews.some((review) => review.id === reviewId)) return false;
    const nextReviews = reviews.map((review) =>
      review.id === reviewId ? { ...review, moderationStatus: status } : review,
    );
    localStorage.setItem(REVIEW_STORAGE_KEY, JSON.stringify(nextReviews));
    setReviews(nextReviews);
    return true;
  };

  const addProduct = (productData: NewProduct) => {
    const now = new Date().toISOString();
    const product: Product = {
      ...productData,
      id: `admin-${crypto.randomUUID().slice(0, 12)}`,
      createdAt: now,
      newTagAddedAt: productData.tags.includes("New") ? now : undefined,
    };
    const nextProducts = [product, ...products];
    localStorage.setItem(PRODUCT_STORAGE_KEY, JSON.stringify(nextProducts));
    setProducts(nextProducts);
    return product;
  };

  const updateProduct = (productId: string, changes: Partial<NewProduct>) => {
    const existing = products.find((product) => product.id === productId);
    if (!existing) return false;

    const addsNewTag = changes.tags?.includes("New") && !existing.tags.includes("New");
    const nextProducts = products.map((product) =>
      product.id === productId
        ? {
            ...product,
            ...changes,
            ...(addsNewTag ? { newTagAddedAt: new Date().toISOString() } : {}),
          }
        : product,
    );
    localStorage.setItem(PRODUCT_STORAGE_KEY, JSON.stringify(nextProducts));
    setProducts(nextProducts);
    return true;
  };

  const deleteProduct = (productId: string) => {
    if (!products.some((product) => product.id === productId)) return false;
    const nextProducts = products.filter((product) => product.id !== productId);
    localStorage.setItem(PRODUCT_STORAGE_KEY, JSON.stringify(nextProducts));
    setProducts(nextProducts);
    return true;
  };

  const addCategory = (name: string, image: string) => {
    const categoryName = name.trim();
    if (!categoryName) {
      throw new Error("Enter a category name.");
    }
    if (!image.trim()) {
      throw new Error("Add a category image.");
    }
    if (categories.some((category) => category.name.toLowerCase() === categoryName.toLowerCase())) {
      throw new Error("A category with this name already exists.");
    }
    const category: CatalogCategory = {
      id: `category-${crypto.randomUUID().slice(0, 12)}`,
      name: categoryName,
      image,
      subcategories: [],
    };
    const nextCategories = [...categories, category];
    localStorage.setItem(CATEGORY_STORAGE_KEY, JSON.stringify(nextCategories));
    setCategories(nextCategories);
    return category;
  };

  const updateCategory = (categoryId: string, name: string, image?: string) => {
    const category = categories.find((item) => item.id === categoryId);
    if (!category) return false;
    const categoryName = name.trim();
    if (!categoryName) throw new Error("Enter a category name.");
    if (categories.some((item) =>
      item.id !== categoryId && item.name.toLowerCase() === categoryName.toLowerCase(),
    )) {
      throw new Error("A category with this name already exists.");
    }

    const nextCategories = categories.map((item) =>
      item.id === categoryId
        ? { ...item, name: categoryName, ...(image?.trim() ? { image } : {}) }
        : item,
    );
    const nextProducts = products.map((product) =>
      product.category === category.name ? { ...product, category: categoryName } : product,
    );
    localStorage.setItem(CATEGORY_STORAGE_KEY, JSON.stringify(nextCategories));
    localStorage.setItem(PRODUCT_STORAGE_KEY, JSON.stringify(nextProducts));
    setCategories(nextCategories);
    setProducts(nextProducts);
    return true;
  };

  const addSubcategory = (categoryId: string, name: string) => {
    const category = categories.find((item) => item.id === categoryId);
    const subcategoryName = name.trim();
    if (!category || !subcategoryName || category.subcategories.some((item) => item.toLowerCase() === subcategoryName.toLowerCase())) {
      return false;
    }
    const nextCategories = categories.map((item) =>
      item.id === categoryId ? { ...item, subcategories: [...item.subcategories, subcategoryName] } : item,
    );
    localStorage.setItem(CATEGORY_STORAGE_KEY, JSON.stringify(nextCategories));
    setCategories(nextCategories);
    return true;
  };

  const updateSubcategory = (categoryId: string, currentName: string, name: string) => {
    const category = categories.find((item) => item.id === categoryId);
    const subcategoryName = name.trim();
    if (
      !category
      || !subcategoryName
      || !category.subcategories.includes(currentName)
      || category.subcategories.some((item) =>
        item !== currentName && item.toLowerCase() === subcategoryName.toLowerCase(),
      )
    ) {
      return false;
    }

    const nextCategories = categories.map((item) =>
      item.id === categoryId
        ? {
            ...item,
            subcategories: item.subcategories.map((subcategory) =>
              subcategory === currentName ? subcategoryName : subcategory,
            ),
          }
        : item,
    );
    const nextProducts = products.map((product) =>
      product.category === category.name && product.subcategory === currentName
        ? { ...product, subcategory: subcategoryName }
        : product,
    );
    localStorage.setItem(CATEGORY_STORAGE_KEY, JSON.stringify(nextCategories));
    localStorage.setItem(PRODUCT_STORAGE_KEY, JSON.stringify(nextProducts));
    setCategories(nextCategories);
    setProducts(nextProducts);
    return true;
  };

  const deleteSubcategory = (categoryId: string, name: string) => {
    const category = categories.find((item) => item.id === categoryId);
    if (!category || !category.subcategories.includes(name)) return false;

    const nextCategories = categories.map((item) =>
      item.id === categoryId
        ? { ...item, subcategories: item.subcategories.filter((subcategory) => subcategory !== name) }
        : item,
    );
    const nextProducts = products.map((product) =>
      product.category === category.name && product.subcategory === name
        ? { ...product, subcategory: undefined }
        : product,
    );
    localStorage.setItem(CATEGORY_STORAGE_KEY, JSON.stringify(nextCategories));
    localStorage.setItem(PRODUCT_STORAGE_KEY, JSON.stringify(nextProducts));
    setCategories(nextCategories);
    setProducts(nextProducts);
    return true;
  };

  return (
    <StoreContext.Provider
      value={{
        cart,
        orders,
        reviews,
        products,
        categories,
        favoriteProductIds,
        hydrated,
        toggleFavorite,
        addToCart,
        removeFromCart,
        updateQuantity,
        updateCartDesign,
        createOrder,
        updateOrderStatus,
        addReview,
        updateReviewModeration,
        addProduct,
        updateProduct,
        deleteProduct,
        addCategory,
        updateCategory,
        addSubcategory,
        updateSubcategory,
        deleteSubcategory,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStore must be used inside StoreProvider");
  return context;
}
