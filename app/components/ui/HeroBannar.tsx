"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import bannar from "@/public/images/Bannar.png";

const slides = [
  {
    eyebrow: "THE MATCHDAY EDIT",
    title: "Bring your team everywhere.",
    description:
      "Find your favourite club jerseys and make every match day feel like your own.",
    link: "/shop?category=jerseys",
    linkLabel: "Shop jerseys",
    theme: "dark",
    position: "left",
  },
  {
    eyebrow: "MADE WITH HEART",
    title: "Little things. Big feelings.",
    description:
      "Discover handmade jewellery, thoughtful gifts and bouquets made to make someone smile.",
    link: "/shop?category=crafts",
    linkLabel: "Explore handmade",
    theme: "light",
    position: "right",
  },
] as const;

export default function HeroBanner() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const slide = slides[activeSlide];

  useEffect(() => {
    if (
      isPaused ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % slides.length);
    }, 5000);

    return () => window.clearInterval(intervalId);
  }, [isPaused]);

  const goToSlide = (index: number) => {
    setActiveSlide((index + slides.length) % slides.length);
  };

  return (
    <section
      aria-label="Featured collections"
      aria-roledescription="carousel"
      className="w-full pb-8  sm:pb-10 sm:pt-0"
    >
      <div className="relative isolate overflow-hidden bg-[#171b18] sm:min-h-[620px]">
        <div className="relative aspect-[21/10] sm:absolute sm:inset-0 sm:aspect-auto">
          <Image
            src={bannar}
            alt="Football jerseys alongside handmade jewellery and bouquets"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          <div
            aria-hidden="true"
            className={`absolute inset-0 hidden sm:block ${
              slide.theme === "dark"
                ? "bg-gradient-to-r from-[#101410]/75 via-[#101410]/20 to-transparent"
                : "bg-gradient-to-l from-white/55 via-white/10 to-transparent"
            }`}
          />
        </div>

        <div
          role="group"
          aria-label={`${activeSlide + 1} of ${slides.length}: ${slide.title}`}
          aria-roledescription="slide"
          className={`relative z-10 mx-4 mb-5 sm:mb-0 -mt-5 rounded-[1.75rem] border p-6 shadow-[0_20px_60px_rgba(23,27,24,0.2)] transition-all duration-700 ease-in-out motion-reduce:transition-none sm:absolute sm:top-1/2 sm:mx-0 sm:w-[min(90%,560px)] sm:-translate-y-1/2 sm:p-9 lg:p-10 ${
            slide.position === "left"
              ? "sm:left-[6%] sm:translate-x-0"
              : "sm:left-[94%] sm:-translate-x-full"
          } ${
            slide.theme === "dark"
              ? "border-white/15 bg-[#171b18]/95 text-white sm:bg-[#171b18]/75 sm:backdrop-blur-md"
              : "border-white/80 bg-[#fff8f1]/95 text-[#171b18] sm:bg-[#fff8f1]/80 sm:backdrop-blur-md"
          }`}
        >
          <p
            className={`text-xs font-extrabold uppercase tracking-[0.24em] ${
              slide.theme === "dark" ? "text-primary" : "text-[#738f30]"
            }`}
          >
            {slide.eyebrow}
          </p>
          <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
            {slide.title}
          </h1>
          <p
            className={`mt-3 max-w-md text-sm leading-6 sm:text-base sm:leading-7 ${
              slide.theme === "dark" ? "text-white/75" : "text-[#55534f]"
            }`}
          >
            {slide.description}
          </p>
          <Link
            href={slide.link}
            className={`mt-6 inline-flex min-h-12 items-center justify-center rounded-full px-6 py-3 text-sm font-bold transition hover:-translate-y-0.5 ${
              slide.theme === "dark"
                ? "bg-primary text-[#171b18] hover:bg-primary-hover"
                : "bg-[#171b18] text-white hover:bg-[#303730]"
            }`}
          >
            {slide.linkLabel}
            <span aria-hidden="true" className="ml-2 text-lg leading-none">
              →
            </span>
          </Link>

          <div className="mt-7 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              {slides.map((item, index) => (
                <button
                  key={item.eyebrow}
                  type="button"
                  aria-label={`Go to slide ${index + 1}: ${item.eyebrow}`}
                  aria-current={activeSlide === index ? "true" : undefined}
                  onClick={() => goToSlide(index)}
                  className={`h-2.5 rounded-full transition-all ${
                    activeSlide === index
                      ? "w-8 bg-primary"
                      : slide.theme === "dark"
                        ? "w-2.5 bg-white/45 hover:bg-white/75"
                        : "w-2.5 bg-[#171b18]/30 hover:bg-[#171b18]/60"
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous slide"
                onClick={() => goToSlide(activeSlide - 1)}
                className={`grid size-10 place-items-center rounded-[0.9rem] border transition ${
                  slide.theme === "dark"
                    ? "border-white/25 text-white hover:bg-white/10"
                    : "border-[#171b18]/20 text-[#171b18] hover:bg-[#171b18]/5"
                }`}
              >
                <span aria-hidden="true">←</span>
              </button>
              <button
                type="button"
                aria-label={isPaused ? "Play automatic slides" : "Pause automatic slides"}
                aria-pressed={isPaused}
                onClick={() => setIsPaused((paused) => !paused)}
                className={`grid size-10 place-items-center rounded-[0.9rem] border transition ${
                  slide.theme === "dark"
                    ? "border-white/25 text-white hover:bg-white/10"
                    : "border-[#171b18]/20 text-[#171b18] hover:bg-[#171b18]/5"
                }`}
              >
                <span aria-hidden="true">{isPaused ? "▶" : "Ⅱ"}</span>
              </button>
              <button
                type="button"
                aria-label="Next slide"
                onClick={() => goToSlide(activeSlide + 1)}
                className={`grid size-10 place-items-center rounded-[0.9rem] border transition ${
                  slide.theme === "dark"
                    ? "border-white/25 text-white hover:bg-white/10"
                    : "border-[#171b18]/20 text-[#171b18] hover:bg-[#171b18]/5"
                }`}
              >
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
