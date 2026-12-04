"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type MouseEvent } from "react";
import { useStore } from "@/app/context/StoreContext";
import type { Product } from "@/app/data/products";
import ProductCard from "./ProductCard";
import ProductReviewForm from "./ProductReviewForm";
import ProductTags from "./ProductTags";
import { getProductOptions, getProductSpecifications } from "@/app/utils/productOptions";
import { animateProductToCart } from "@/app/utils/cartFlyAnimation";

export default function ProductDetail({ product }: { product: Product }) {
  const productOptions = getProductOptions(product);
  const productSpecifications = getProductSpecifications(product);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>(() =>
    Object.fromEntries(productOptions.map((option) => [option.name, option.values[0]])),
  );
  const [quantity, setQuantity] = useState(1);
  const { addToCart, cart, reviews, orders, products, hydrated } = useStore();
  const productReviews = reviews.filter((review) =>
    review.productId === product.id && review.moderationStatus === "approved",
  );
  const pendingReviewCount = reviews.filter((review) =>
    review.productId === product.id && review.moderationStatus === "pending",
  ).length;
  const averageRating = productReviews.length
    ? productReviews.reduce((total, review) => total + review.rating, 0) / productReviews.length
    : 0;
  const reviewableOrders = orders.filter((order) =>
    order.status === "handed-over"
    && !reviews.some((review) => review.orderId === order.id && review.productId === product.id)
    && order.items.some((item) =>
      item.id === `product-${product.id}` || item.id.startsWith(`product-${product.id}-`),
    ),
  );
  const relatedProducts = [
    ...products.filter((item) => item.category === product.category && item.id !== product.id),
    ...products.filter((item) => item.category !== product.category),
  ].slice(0, 4);
  const outOfStock = typeof product.stock === "number" && product.stock <= 0;
  const cartQuantity = cart
    .filter((item) => item.productId === product.id)
    .reduce((total, item) => total + item.quantity, 0);
  const remainingStock = typeof product.stock === "number"
    ? Math.max(0, product.stock - cartQuantity)
    : Number.MAX_SAFE_INTEGER;

  const selectView = (index: number) => {
    setSelectedImage(index);
  };

  const handleHover = (event: MouseEvent<HTMLDivElement>) => {
    if (product.category !== "Jerseys") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const position = (event.clientX - bounds.left) / bounds.width;
    setSelectedImage(Math.min(2, Math.max(0, Math.floor(position * 3))));
  };

  const addItem = (event: MouseEvent<HTMLButtonElement>) => {
    const source = event.currentTarget.closest("[data-product-detail]")?.querySelector("[data-product-image]") ?? null;
    const selectedProductImage = product.images[selectedImage] ?? product.image;
    animateProductToCart(source, selectedProductImage);
    const optionKey = Object.keys(selectedOptions).length
      ? `-options-${encodeURIComponent(JSON.stringify(selectedOptions))}`
      : "";
    const selectedSize = Object.entries(selectedOptions).find(([name]) => name.toLowerCase() === "size")?.[1];
    const selectedColor = Object.entries(selectedOptions).find(([name]) =>
      ["color", "colour"].includes(name.toLowerCase()),
    )?.[1];
    for (let index = 0; index < quantity; index += 1) {
      addToCart({
        id: `product-${product.id}-view-${selectedImage}${optionKey}`,
        productId: product.id,
        name: product.name,
        price: product.price,
        image: selectedProductImage,
        options: Object.keys(selectedOptions).length ? selectedOptions : undefined,
        size: selectedSize || undefined,
        color: selectedColor || undefined,
        stock: product.stock,
      });
    }
  };

  return (
    <div data-product-detail="true" className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-xs text-muted">
        <Link href="/" className="transition hover:text-[#181a18]">Home</Link>
        <span>/</span>
        <Link href="/shop" className="transition hover:text-[#181a18]">Shop</Link>
        <span>/</span>
        <span className="text-[#181a18]">{product.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(360px,0.95fr)] lg:gap-12">
        <section>
          <div
            onMouseMove={handleHover}
            className="relative aspect-[4/4.2] overflow-hidden rounded-[2rem] bg-[#edf0e9]"
          >
            <Image
              src={product.images[selectedImage]}
              alt={`${product.name} view ${selectedImage + 1}`}
              data-product-image={product.id}
              fill
              loading="eager"
              sizes="(max-width: 1024px) 100vw, 55vw"
              className="object-cover"
            />
            <ProductTags tags={product.tags} />
            {product.category === "Jerseys" && (
              <div className="absolute bottom-4 right-4 rounded-full bg-[#171b18]/75 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.12em] text-white backdrop-blur-md">
                Move cursor to view
              </div>
            )}
          </div>

          <div className="mt-3 grid grid-cols-3 gap-3">
            {product.images.map((image, index) => (
              <button
                key={`${image}-${index}`}
                type="button"
                onClick={() => selectView(index)}
                aria-label={`View image ${index + 1}`}
                className={`relative aspect-[1.35] overflow-hidden rounded-2xl border-2 bg-[#edf0e9] transition ${selectedImage === index ? "border-primary" : "border-transparent hover:border-[#181a18]/20"}`}
              >
                <Image src={image} alt="" fill sizes="(max-width: 640px) 30vw, 180px" className="object-cover" />
              </button>
            ))}
          </div>
        </section>

        <section className="lg:sticky lg:top-24 lg:h-fit">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#7e9d38]">
            {product.subcategory}
          </p>
          <h1 className="mt-3 text-3xl font-bold leading-tight tracking-normal sm:text-4xl">
            {product.name}
          </h1>
          {product.subtitle && <p className="mt-2 text-sm text-muted">{product.subtitle}</p>}
          {product.club && (
            <p className="mt-2 text-sm font-semibold text-muted">{product.club}</p>
          )}

          <div className="mt-5 flex items-center gap-3">
            <p className="text-2xl font-bold">৳{product.price.toLocaleString("en-US")}</p>
            {product.oldPrice && (
              <p className="text-sm text-muted line-through">৳{product.oldPrice.toLocaleString("en-US")}</p>
            )}
            {product.oldPrice && (
              <span className="rounded-full bg-[#edf4df] px-2.5 py-1 text-[10px] font-bold text-[#66802e]">
                Save ৳{(product.oldPrice - product.price).toLocaleString("en-US")}
              </span>
            )}
          </div>

          <p className="mt-6 border-t border-border pt-6 text-sm leading-7 text-muted">
            {product.description}
          </p>

          {productSpecifications.some((specification) =>
            specification.valueType !== "dropdown" && specification.name && specification.value,
          ) && (
            <dl className="mt-5 grid gap-2 rounded-2xl bg-[#f7f8f4] p-4 sm:grid-cols-2">
              {productSpecifications
                .filter((specification) =>
                  specification.valueType !== "dropdown" && specification.name && specification.value,
                )
                .map((specification) => (
                  <div
                    key={specification.name}
                    data-specification-type={specification.valueType ?? "text"}
                    className="flex justify-between gap-3 text-xs"
                  >
                    <dt className="font-bold text-muted">{specification.name}</dt>
                    <dd className={`text-right font-semibold ${specification.valueType === "textarea" ? "whitespace-pre-wrap" : ""}`}>
                      {specification.value}
                    </dd>
                  </div>
                ))}
            </dl>
          )}

          {outOfStock && (
            <p className="mt-5 inline-flex rounded-full bg-[#fde8e7] px-3 py-1.5 text-xs font-extrabold text-[#b42318]">
              Out of stock
            </p>
          )}

          {productOptions.map((option) => {
            const isSizeOption = option.name.trim().toLowerCase() === "size";
            return (
              <fieldset key={option.name} className="mt-7">
                <legend className="text-sm font-bold">
                  {isSizeOption ? "Choose size" : `Choose ${option.name.toLowerCase()}`}
                </legend>
                <div role="group" aria-label={`${option.name} options`} className="mt-3 grid grid-cols-4 gap-2">
                  {option.values.map((value) => {
                    const isSelected = selectedOptions[option.name] === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setSelectedOptions((current) => ({ ...current, [option.name]: value }))}
                        className={`h-12 rounded-xl border text-sm font-bold transition ${
                          isSelected
                            ? "border-[#181a18] bg-[#181a18] text-white"
                            : "border-border bg-white hover:border-primary"
                        }`}
                      >
                        {value}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            );
          })}

          <div className="mt-7 flex gap-3">
            <div className="flex h-12 items-center rounded-[1.25rem] border border-border bg-white p-1">
              <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity((value) => Math.max(1, value - 1))} className="grid h-10 w-9 place-items-center rounded-[0.75rem] text-lg hover:bg-[#f1f3ed]">−</button>
              <span className="w-8 text-center text-sm font-bold">{quantity}</span>
              <button type="button" aria-label="Increase quantity" onClick={() => setQuantity((value) => Math.min(remainingStock, value + 1))} disabled={quantity >= remainingStock} className="grid h-10 w-9 place-items-center rounded-[0.75rem] text-lg hover:bg-[#f1f3ed] disabled:opacity-40">+</button>
            </div>
            <button type="button" onClick={addItem} disabled={!hydrated || outOfStock || remainingStock < 1} className="h-12 flex-1 rounded-full bg-[#181a18] px-5 text-sm font-bold text-white transition hover:bg-primary hover:text-[#181a18] disabled:cursor-not-allowed disabled:bg-[#d8dad4] disabled:text-[#777d73]">
              {!hydrated ? "Preparing cart…" : outOfStock ? "Out of stock" : remainingStock < 1 ? "Stock limit reached" : "Add to cart"}
            </button>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-border bg-white p-4">
              <p className="text-xs font-bold">Fast delivery</p>
              <p className="mt-1 text-[11px] leading-4 text-muted">Across Bangladesh</p>
            </div>
            <div className="rounded-2xl border border-border bg-white p-4">
              <p className="text-xs font-bold">Secure checkout</p>
              <p className="mt-1 text-[11px] leading-4 text-muted">Safe payment options</p>
            </div>
          </div>
        </section>
      </div>

      <section id="reviews" className="mt-16 border-t border-border pt-12" aria-labelledby="reviews-title">
        <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-normal text-[#7e9d38]">
              Real stories, shared with care
            </p>
            <h2 id="reviews-title" className="mt-2 text-2xl font-extrabold tracking-normal sm:text-3xl">
              Customer reviews
            </h2>
            <div className="mt-5 flex items-center gap-3">
              <span className="text-3xl font-extrabold text-[#1b211a]">
                {productReviews.length ? averageRating.toFixed(1) : "—"}
              </span>
              <div>
                <p aria-label={`${averageRating.toFixed(1)} out of 5 stars`} className="tracking-widest text-[#dfa927]">
                  {"★".repeat(Math.round(averageRating))}{"☆".repeat(5 - Math.round(averageRating))}
                </p>
                <p className="text-xs text-muted">
                  {hydrated
                    ? `${productReviews.length} ${productReviews.length === 1 ? "review" : "reviews"}`
                    : "Loading reviews"}
                </p>
              </div>
            </div>

            {reviewableOrders.length > 0 ? (
              <div className="mt-7 space-y-4">
                {reviewableOrders.map((order) => (
                  <ProductReviewForm key={order.id} order={order} productId={product.id} />
                ))}
              </div>
            ) : (
              <p className="mt-7 rounded-2xl border border-[#e7ebdb] bg-[#f7f9f2] p-4 text-sm leading-6 text-[#555d4b]">
                {pendingReviewCount > 0
                  ? "Your review is waiting for store approval."
                  : "                  Reviewing is available after this product is delivered to you."}
              </p>
            )}
          </div>

          <div className="space-y-3">
            {productReviews.length === 0 ? (
              <div className="flex min-h-44 items-center justify-center rounded-3xl border border-dashed border-[#d9ddd2] bg-[#f7f8f4] p-8 text-center">
                <div>
                  <p className="text-lg font-bold text-[#3b4235]">Be the first to share.</p>
                  <p className="mt-2 text-sm text-muted">Your experience can help someone find their next favourite.</p>
                </div>
              </div>
            ) : (
              productReviews.map((review) => (
                <article key={review.id} className="rounded-3xl border border-border bg-white p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="grid size-10 place-items-center rounded-full bg-[#edf4df] text-sm font-extrabold text-[#516a27]">
                        {review.customerName.charAt(0).toUpperCase()}
                      </span>
                      <div>
                        <h3 className="text-sm font-extrabold">{review.customerName}</h3>
                        <p className="mt-0.5 text-xs text-muted">
                          {new Date(review.createdAt).toLocaleDateString("en-BD", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </p>
                      </div>
                    </div>
                    <span aria-label={`${review.rating} out of 5 stars`} className="tracking-widest text-[#dfa927]">
                      {"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}
                    </span>
                  </div>
                  <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-[#555b52]">{review.message}</p>
                </article>
              ))
            )}
          </div>
        </div>
      </section>

      {relatedProducts.length > 0 && (
        <section className="mt-16 border-t border-border pt-12" aria-labelledby="related-products-title">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-normal text-[#7e9d38]">Picked for you</p>
              <h2 id="related-products-title" className="mt-2 text-2xl font-extrabold tracking-normal sm:text-3xl">
                You might also like
              </h2>
            </div>
            <Link href="/shop" className="text-sm font-bold underline decoration-primary decoration-2 underline-offset-4">
              Browse everything
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">
            {relatedProducts.map((relatedProduct) => (
              <ProductCard
                key={relatedProduct.id}
                product={relatedProduct}
                href={`/product/${relatedProduct.id}`}
                cartId={`product-${relatedProduct.id}`}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
