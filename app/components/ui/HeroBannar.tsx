import Image from "next/image";
import bannar from "@/public/images/pritizen-banner.png";

export default function HeroBanner() {
  return (
    <section aria-label="Pritizen handmade gifts and football jerseys" className="w-full">
      <div className="relative aspect-[33/14] w-full overflow-hidden bg-[#eee8d8]">
        <Image
          src={bannar}
          alt="Pritizen by Prity and Diya: handmade bouquets and jewellery beside football jerseys"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
      </div>
    </section>
  );
}
