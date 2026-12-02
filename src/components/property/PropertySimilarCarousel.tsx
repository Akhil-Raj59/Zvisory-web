"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Project } from "@/models/project";

interface Props {
  similarProjects: Project[];
  city: string;
}

const FALLBACK_IMG = "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80";

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/--+/g, "-");
}

export function PropertySimilarCarousel({ similarProjects, city }: Props) {
  const [errorMap, setErrorMap] = useState<Record<string, boolean>>({});

  if (!similarProjects || similarProjects.length === 0) return null;

  const citySlug = slugify(city);

  return (
    <section className="w-full bg-[#F8FFFB] py-14 sm:py-20 border-t border-slate-200/80">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 xl:px-[120px] space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-[#D3A479] block">
              Market Alternatives
            </span>
            <h3 className="text-2xl sm:text-3xl xl:text-4xl font-extrabold text-[#124446] tracking-tight">
              Similar Developments in {city}
            </h3>
          </div>

          <Link
            href={`/cities/${citySlug}`}
            className="text-xs sm:text-sm font-bold text-[#124446] hover:text-[#D3A479] transition-colors flex items-center gap-1 group shrink-0"
          >
            <span>Explore all properties in {city}</span>
            <span className="group-hover:translate-x-1 transition-transform">→</span>
          </Link>
        </div>

        {/* Carousel / Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {similarProjects.slice(0, 3).map((item) => {
            const imgSrc = errorMap[item.slug] || !item.image ? FALLBACK_IMG : item.image;
            return (
              <Link
                key={item.slug}
                href={`/properties/${item.slug}`}
                className="group bg-white rounded-3xl overflow-hidden border border-slate-200/90 shadow-sm hover:shadow-xl hover:border-[#124446]/30 transition-all flex flex-col justify-between"
              >
                {/* Image Container */}
                <div className="relative w-full h-48 sm:h-52 bg-slate-900 overflow-hidden">
                  <Image
                    src={imgSrc}
                    alt={item.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px"
                    className="object-cover group-hover:scale-108 transition-transform duration-500"
                    onError={() => setErrorMap((prev) => ({ ...prev, [item.slug]: true }))}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                  {/* Top Badges */}
                  <div className="absolute top-3 left-3 flex items-center gap-1.5 flex-wrap">
                    {item.categories?.[0] && (
                      <span className="px-2.5 py-0.5 rounded-full bg-[#124446]/90 text-white text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm">
                        {item.categories[0]}
                      </span>
                    )}
                  </div>

                  {/* Bottom Image Overlay: Price */}
                  <div className="absolute bottom-3 left-3 right-3 flex items-baseline justify-between text-white">
                    <span className="text-base sm:text-lg font-black tracking-tight text-[#F8FFFB]">
                      {item.startingPrice}
                    </span>
                    <span className="text-[11px] text-slate-300 font-medium">Starting</span>
                  </div>
                </div>

                {/* Card Content */}
                <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-1">
                    <h4 className="font-extrabold text-slate-900 text-base sm:text-lg group-hover:text-[#124446] transition-colors line-clamp-1">
                      {item.title}
                    </h4>
                    <p className="text-xs text-slate-500 font-medium">
                      By {item.developer} • 📍 {item.microMarket || item.city}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                    <span className="font-semibold truncate max-w-[150px]">
                      {item.unitType?.join(", ") || "Luxury Units"}
                    </span>
                    <span className="text-[#124446] font-bold group-hover:translate-x-0.5 transition-transform">
                      View Details →
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
