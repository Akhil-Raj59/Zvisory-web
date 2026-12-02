"use client";

import { useState } from "react";
import { ProjectLocationAdvantageSection } from "@/models/project";

interface Props {
  locationAdvantages: ProjectLocationAdvantageSection;
  locationMapUrl?: string;
  projectTitle: string;
  locationText: string;
}

export function PropertyLocationConnectivity({
  locationAdvantages,
  locationMapUrl,
  projectTitle,
  locationText,
}: Props) {
  const categories = locationAdvantages?.categories || [];
  const [activeCatIdx, setActiveCatIdx] = useState(0);

  const fallbackCategories = [
    {
      category: "Connectivity & Transit",
      items: ["Expressway Access (2 mins)", "Metro Station (7 mins)", "International Airport (25 mins)"],
    },
    {
      category: "Schools & Academies",
      items: ["Leading International School (5 mins)", "Heritage Experiential School (12 mins)"],
    },
    {
      category: "Hospitals & Care",
      items: ["Multi-Speciality Hospital (8 mins)", "Super-Care Medical Centre (15 mins)"],
    },
    {
      category: "Shopping & Dining",
      items: ["High-Street Retail Boulevard (5 mins)", "Premium Dining & Cafes (8 mins)"],
    },
  ];

  const activeCategories = categories.length > 0 ? categories : fallbackCategories;
  const currentCategory = activeCategories[activeCatIdx] || activeCategories[0];

  const mapSrc = locationMapUrl || `https://maps.google.com/maps?q=${encodeURIComponent(locationText || projectTitle)}&t=&z=13&ie=UTF8&iwloc=&output=embed`;

  return (
    <div className="w-full bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/90 shadow-sm space-y-6">
      {/* Header */}
      <div className="space-y-1">
        <span className="text-xs font-bold uppercase tracking-wider text-[#D3A479] block">
          Strategic Location
        </span>
        <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          Location &amp; Proximity Advantage
        </h3>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full no-scrollbar">
        {activeCategories.map((cat, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setActiveCatIdx(idx)}
            className={`py-2 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer ${
              activeCatIdx === idx
                ? "bg-[#124446] text-white shadow-sm"
                : "bg-slate-100 hover:bg-slate-200 text-slate-700"
            }`}
          >
            {cat.category}
          </button>
        ))}
      </div>

      {/* Selected Category POIs Grid */}
      {currentCategory && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-2xl bg-[#F8FFFB] border border-slate-200/70">
          {currentCategory.items.map((poi, i) => (
            <div key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-800 font-medium">
              <span className="text-[#D3A479] font-black mt-0.5">•</span>
              <span>{poi}</span>
            </div>
          ))}
        </div>
      )}

      {/* Interactive Map Embed */}
      <div className="relative w-full h-[280px] sm:h-[340px] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
        <iframe
          src={mapSrc}
          className="w-full h-full border-0"
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          title={`Map view for ${projectTitle}`}
        />
      </div>
    </div>
  );
}
