"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import featuredBanner from "@/public/images/pritizen-hero-featured.png";
import existingBanner from "@/public/images/pritizen-banner.png";

const slides = [
  {
    image: featuredBanner,
    alt: "Pritizen by Prity and Diya: handmade bouquets and jewellery beside football jerseys",
    aspectRatio: "aspect-[33/14]",
  },
  {
    image: existingBanner,
    alt: "Pritizen handmade flower bouquets, customised jewellery, gifts and football jerseys",
    aspectRatio: "aspect-[33/14]",
  }
];

export default function HeroBanner() {
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % slides.length);
    }, 5000);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <section
      aria-label="Pritizen handmade gifts and football jerseys"
      aria-roledescription="carousel"
      className="w-full"
    >
      <div
        className={`relative w-full overflow-hidden bg-[#eee8d8] transition-[aspect-ratio] duration-700 ${slides[activeSlide].aspectRatio}`}
      >
        {slides.map((slide, index) => {
          const isActive = index === activeSlide;

          return (
            <div
              key={slide.image.src}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${slides.length}`}
              aria-hidden={!isActive}
              className={`absolute inset-0 transition-opacity duration-700 ${isActive ? "opacity-100" : "opacity-0"
                }`}
            >
              <Image
                src={slide.image}
                alt={slide.alt}
                fill
                priority={index === 0}
                sizes="100vw"
                className={`object-cover ${index === 0 ? "object-[center_60%]" : "object-center"
                  }`}
              />
            </div>
          );
        })}
      </div>
      <div
        role="group"
        aria-label="Choose a hero slide"
        className="flex items-center justify-center gap-2 py-3"
      >
        {slides.map((slide, index) => (
          <button
            key={slide.image.src}
            type="button"
            aria-label={`Go to slide ${index + 1}`}
            aria-current={index === activeSlide ? "true" : undefined}
            onClick={() => setActiveSlide(index)}
            className={`h-2.5 rounded-full transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#414a37] ${index === activeSlide ? "w-7 bg-[#414a37]" : "w-2.5 bg-[#414a37]/35 hover:bg-[#414a37]/65"
              }`}
          />
        ))}
      </div>
    </section>
  );
}
