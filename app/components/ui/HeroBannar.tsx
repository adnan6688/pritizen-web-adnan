"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import featuredBanner from "@/public/images/pritizen-hero-featured.png";
import existingBanner from "@/public/images/pritizen-banner.png";

const SLIDE_DURATION = 5000;

const slides = [
  {
    image: featuredBanner,
    alt: "Pritizen by Prity and Diya: handmade bouquets and jewellery beside football jerseys",
    aspectRatio: "aspect-[33/14]",
    tag: "Handmade with care",
    title: "Flowers, jewellery, and matchday jerseys — all from Pritizen",
    ctaLabel: "Shop the collection",
    ctaHref: "/shop",
  },
  {
    image: existingBanner,
    alt: "Pritizen handmade flower bouquets, customised jewellery, gifts and football jerseys",
    aspectRatio: "aspect-[33/14]",
    tag: "For every occasion",
    title: "Gifts that feel personal, jerseys that feel like home",
    ctaLabel: "Explore the shop",
    ctaHref: "/shop",
    objectPosition: "object-center",
  },
];

export default function HeroBanner() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % slides.length);
      setCycle((current) => current + 1);
    }, SLIDE_DURATION);

    return () => window.clearInterval(timer);
  }, []);

  const goToSlide = (index: number) => {
    setActiveSlide(index);
    setCycle((current) => current + 1);
  };

  return (
    <section
      aria-label="Pritizen handmade gifts and football jerseys"
      aria-roledescription="carousel"
      className="w-full"
    >
      <style>{`
        @keyframes pritizen-thread-fill {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
        .pritizen-thread-active {
          animation: pritizen-thread-fill ${SLIDE_DURATION}ms linear forwards;
        }
        @media (prefers-reduced-motion: reduce) {
          .pritizen-thread-active {
            animation: none;
            transform: scaleX(1);
          }
        }
      `}</style>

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
              className={`absolute inset-0 transition-opacity duration-700 ${
                isActive ? "opacity-100" : "pointer-events-none opacity-0"
              }`}
            >
              <Image
                src={slide.image}
                alt={slide.alt}
                fill
                priority={index === 0}
                sizes="100vw"
                className={`object-cover ${index === 0 ? "object-[center_60%]" : slide.objectPosition ?? "object-center"}`}
              />

              {/* Readability scrim behind the text, not the whole image */}
              <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#1c2016]/70 via-[#1c2016]/20 to-transparent" />

              {/* Swing tag, hanging from the top edge of the banner */}
              <div className="absolute hidden sm:block left-6 top-0 sm:left-10">
                <span
                  aria-hidden="true"
                  className="block h-5 w-px bg-[#1c2016]/35"
                />
                <div
                  className="flex items-center gap-2 bg-[#414a37] py-2 pl-5 pr-4 shadow-[0_6px_16px_rgba(28,32,22,0.3)]"
                  style={{ clipPath: "polygon(14% 0, 100% 0, 100% 100%, 14% 100%, 0 50%)" }}
                >
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-[#eee8d8]/80" />
                  <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-white">
                    {slide.tag}
                  </span>
                </div>
              </div>

              {/* Headline + CTA */}
              <div className="absolute hidden sm:block  inset-x-0 bottom-0 flex flex-col items-start gap-4 p-6 sm:p-10">
                <h2 className="max-w-md text-xl  font-extrabold leading-tight tracking-tight text-white sm:max-w-lg sm:text-3xl">
                  {slide.title}
                </h2>
                <Link
                  href={slide.ctaHref}
                  className="group relative inline-flex items-center gap-2 rounded-full bg-[#eee8d8] px-5 py-2.5 text-sm font-bold text-[#1c2016] transition-transform duration-300 hover:-translate-y-0.5"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-1 rounded-full border border-dashed border-[#1c2016]/25"
                  />
                  <span className="relative">{slide.ctaLabel}</span>
                  <span aria-hidden="true" className="relative transition-transform duration-300 group-hover:translate-x-0.5">
                    →
                  </span>
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* Thread progress indicator, replaces plain dots */}
      <div
        role="group"
        aria-label="Choose a hero slide"
        className="mx-auto flex max-w-xs items-center gap-2 px-6 py-4"
      >
        {slides.map((slide, index) => {
          const isActive = index === activeSlide;
          const isPast = index < activeSlide;

          return (
            <button
              key={slide.image.src}
              type="button"
              aria-label={`Go to slide ${index + 1}`}
              aria-current={isActive ? "true" : undefined}
              onClick={() => goToSlide(index)}
              className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#414a37]/15 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#414a37]"
            >
              <span
                key={isActive ? cycle : `static-${index}`}
                aria-hidden="true"
                className={`block h-full origin-left rounded-full bg-[#414a37] ${
                  isActive ? "pritizen-thread-active" : ""
                }`}
                style={{ transform: isActive ? undefined : isPast ? "scaleX(1)" : "scaleX(0)" }}
              />
            </button>
          );
        })}
      </div>

      <span className="sr-only" role="status" aria-live="polite">
        {`Showing slide ${activeSlide + 1} of ${slides.length}: ${slides[activeSlide].title}`}
      </span>
    </section>
  );
}