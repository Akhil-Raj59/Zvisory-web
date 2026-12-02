"use client";

import { useState } from "react";
import Image from "next/image";

interface Props {
  title: string;
  images: string[];
  fallbackImage: string;
}

const FALLBACK_IMG = "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80";

export function PropertyHeroGallery({ title, images, fallbackImage }: Props) {
  // Combine all available images, ensuring no duplicates and at least one fallback
  const validImages = Array.from(
    new Set([fallbackImage, ...images].filter(Boolean))
  );
  const galleryList = validImages.length > 0 ? validImages : [FALLBACK_IMG];

  const [activeIndex, setActiveIndex] = useState(0);
  const [imageErrorMap, setImageErrorMap] = useState<Record<number, boolean>>({});

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? galleryList.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev === galleryList.length - 1 ? 0 : prev + 1));
  };

  const currentSrc = imageErrorMap[activeIndex] ? FALLBACK_IMG : galleryList[activeIndex];

  return (
    <div className="w-full flex flex-col gap-4 sm:gap-6">
      {/* Main Hero Image */}
      <div className="relative w-full h-[260px] xs:h-[300px] sm:h-[380px] lg:h-[360px] xl:h-[400px] rounded-2xl sm:rounded-3xl overflow-hidden bg-slate-900 shadow-sm border border-slate-200/80 group">
        <Image
          src={currentSrc}
          alt={`${title} - View ${activeIndex + 1}`}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 572px"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          onError={() => setImageErrorMap((prev) => ({ ...prev, [activeIndex]: true }))}
        />

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />

        {/* Counter Badge */}
        <div className="absolute top-4 right-4 px-3 py-1 rounded-full bg-slate-900/80 backdrop-blur-md text-white text-[11px] font-semibold tracking-wider">
          {activeIndex + 1} / {galleryList.length}
        </div>

        {/* Navigation Arrows */}
        {galleryList.length > 1 && (
          <div className="absolute inset-0 flex items-center justify-between px-3 pointer-events-none">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous image"
              className="pointer-events-auto w-10 h-10 rounded-full bg-white/90 hover:bg-white text-[#124446] shadow-md flex items-center justify-center transition-all hover:scale-110 active:scale-95 cursor-pointer"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next image"
              className="pointer-events-auto w-10 h-10 rounded-full bg-white/90 hover:bg-white text-[#124446] shadow-md flex items-center justify-center transition-all hover:scale-110 active:scale-95 cursor-pointer"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        )}
      </div>

      {/* Thumbnails Row */}
      {galleryList.length > 1 && (
        <div className="flex items-center gap-3 overflow-x-auto pb-1 max-w-full no-scrollbar">
          {galleryList.map((thumb, idx) => {
            const isSelected = idx === activeIndex;
            const thumbSrc = imageErrorMap[idx] ? FALLBACK_IMG : thumb;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`relative shrink-0 w-[100px] sm:w-[120px] lg:w-[130px] h-[64px] sm:h-[76px] rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                  isSelected
                    ? "border-[#124446] ring-2 ring-[#124446]/20 scale-102 opacity-100"
                    : "border-transparent opacity-65 hover:opacity-100"
                }`}
              >
                <Image
                  src={thumbSrc}
                  alt={`Thumbnail ${idx + 1}`}
                  fill
                  sizes="130px"
                  className="object-cover"
                  onError={() => setImageErrorMap((prev) => ({ ...prev, [idx]: true }))}
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
