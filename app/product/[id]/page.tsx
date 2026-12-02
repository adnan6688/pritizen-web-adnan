import { Suspense } from "react";
import ProductPageExperience from "./ProductPageExperience";

async function ProductPageContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ProductPageExperience productId={id} />;
}

export default function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-muted" role="status">
          Loading product details…
        </div>
      }
    >
      <ProductPageContent params={params} />
    </Suspense>
  );
}
