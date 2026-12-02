"use client";

import { useState } from "react";
import Image from "next/image";
import { ProjectAmenitiesSection } from "@/models/project";

interface Props {
  amenities: ProjectAmenitiesSection;
}

const FALLBACK_AMENITY_IMG = "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=600&q=80";

export function PropertyAmenities({ amenities }: Props) {
  const items = amenities?.items || [];
  const [errorMap, setErrorMap] = useState<Record<number, boolean>>({});

  return (
    <div className="w-full bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/90 shadow-sm space-y-6">
      {/* Header */}
      <div className="space-y-1">
        <span className="text-xs font-bold uppercase tracking-wider text-[#D3A479] block">
          {amenities.heading || "Lifestyle & Leisure"}
        </span>
        <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          {amenities.title || "Designed to Meet the Highest International Criteria"}
        </h3>
      </div>

      {/* Amenities Grid / Card Row */}
      {items.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 sm:gap-4">
          {items.map((item, idx) => {
            const imgSrc = errorMap[idx] || !item.image ? FALLBACK_AMENITY_IMG : item.image;
            return (
              <div
                key={idx}
                className="group relative rounded-2xl overflow-hidden border border-slate-200/80 bg-slate-50 hover:shadow-md transition-all flex flex-col justify-between"
              >
                {/* Image Frame */}
                <div className="relative w-full h-28 sm:h-32 bg-slate-200 overflow-hidden">
                  <Image
                    src={imgSrc}
                    alt={item.name}
                    fill
                    sizes="(max-width: 640px) 50vw, 240px"
                    className="object-cover group-hover:scale-108 transition-transform duration-500"
                    onError={() => setErrorMap((prev) => ({ ...prev, [idx]: true }))}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                  <div className="absolute bottom-2 left-2 right-2">
                    <span className="text-white text-xs sm:text-sm font-bold block leading-tight drop-shadow-sm">
                      {item.name}
                    </span>
                  </div>
                </div>

                {/* Description if present */}
                {item.description && (
                  <div className="p-2.5 bg-white text-[11px] text-slate-600 line-clamp-2">
                    {item.description}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-8 text-center text-slate-500 bg-slate-50 rounded-2xl border border-slate-200">
          <p className="text-sm">Amenity catalog available upon request. Please consult our property advisor.</p>
        </div>
      )}
    </div>
  );
}
