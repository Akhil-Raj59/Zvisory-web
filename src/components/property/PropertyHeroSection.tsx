"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Project } from "@/models/project";
import { PropertyHeroGallery } from "./PropertyHeroGallery";
import {
  isPropertyBookmarked,
  togglePropertyBookmark,
  isPropertyCompared,
  togglePropertyCompare,
} from "@/lib/propertyStorage";

interface Props {
  project: Project;
  onEnquireClick: () => void;
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/--+/g, "-");
}

export function PropertyHeroSection({ project, onEnquireClick }: Props) {
  const [bookmarked, setBookmarked] = useState(false);
  const [compared, setCompared] = useState(false);

  useEffect(() => {
    setBookmarked(isPropertyBookmarked(project.slug));
    setCompared(isPropertyCompared(project.slug));

    const handleBookmarkUpdate = () => setBookmarked(isPropertyBookmarked(project.slug));
    const handleCompareUpdate = () => setCompared(isPropertyCompared(project.slug));

    window.addEventListener("zvisory_bookmarks_updated", handleBookmarkUpdate);
    window.addEventListener("zvisory_compare_updated", handleCompareUpdate);

    return () => {
      window.removeEventListener("zvisory_bookmarks_updated", handleBookmarkUpdate);
      window.removeEventListener("zvisory_compare_updated", handleCompareUpdate);
    };
  }, [project.slug]);

  const handleBookmarkToggle = () => {
    const next = togglePropertyBookmark(project.slug);
    setBookmarked(next);
  };

  const handleCompareToggle = () => {
    const next = togglePropertyCompare(project.slug);
    setCompared(next);
  };

  const developerSlug = slugify(project.developer);
  const citySlug = slugify(project.city);
  const advisorPhone = project.contact?.phone || "+91 99999 99999";
  const cleanPhone = advisorPhone.replace(/[^\d+]/g, "");

  // Format price range if max is available
  let displayPrice = project.startingPrice || "Price On Request";
  if (project.priceRaw > 0 && project.priceMaxNumeric && project.priceMaxNumeric > project.priceRaw) {
    const minCr = (project.priceRaw / 10000000).toFixed(2).replace(/\.00$/, "");
    const maxCr = (project.priceMaxNumeric / 10000000).toFixed(2).replace(/\.00$/, "");
    displayPrice = `₹ ${minCr} Cr - ${maxCr} Cr*`;
  }

  // Key facts to display
  const keyFacts = [
    {
      label: "Typology",
      value: project.unitType?.length > 0 ? project.unitType.join(", ") : "3 & 4 BHK",
      icon: "/property-details/icons/apartment_24dp_124446_FILL0_wght400_GRAD0_opsz24-1--14-1260-daf52ee2.svg",
    },
    {
      label: "Unit Sizes",
      value: project.unitSizes || "Custom Layouts",
      icon: "/property-details/icons/crop_free_24dp_124446_FILL0_wght400_GRAD0_opsz24-2--14-100-bbdefc28.svg",
    },
    {
      label: "Possession",
      value: project.possession || project.status || "Under Construction",
      icon: "/property-details/icons/calendar_month_24dp_124446_FILL0_wght400_GRAD0_opsz24-1--14-1272-5dc8c36a.svg",
    },
    {
      label: "Payment Plan",
      value: project.paymentPlan || "Construction Linked",
      icon: "/property-details/icons/credit_card_24dp_124446_FILL0_wght400_GRAD0_opsz24-1--14-1252-4de74b21.svg",
    },
    ...(project.landArea
      ? [
          {
            label: "Land Parcel",
            value: project.landArea,
            icon: "/property-details/icons/crop_free_24dp_124446_FILL0_wght400_GRAD0_opsz24-1--14-21673-2d996d85.svg",
          },
        ]
      : []),
    ...(project.elevation
      ? [
          {
            label: "Towers / Elevation",
            value: project.elevation,
            icon: "/property-details/icons/construction_24dp_124446_FILL0_wght400_GRAD0_opsz24-2--14-80-ebe6a6d1.svg",
          },
        ]
      : []),
  ];

  return (
    <section className="w-full bg-[#F8FFFB] pt-6 pb-12 sm:pb-16 border-b border-slate-200/60">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 xl:px-[120px] space-y-6">
        {/* Breadcrumbs */}
        <nav aria-label="Breadcrumb" className="text-xs text-slate-500 flex items-center gap-2 flex-wrap">
          <Link href="/" className="hover:text-[#124446] transition-colors">Home</Link>
          <span>/</span>
          <Link href="/search" className="hover:text-[#124446] transition-colors">Properties</Link>
          <span>/</span>
          <Link href={`/cities/${citySlug}`} className="hover:text-[#124446] transition-colors">{project.city}</Link>
          <span>/</span>
          <Link href={`/developers/${developerSlug}`} className="hover:text-[#124446] transition-colors">{project.developer}</Link>
          <span>/</span>
          <span className="text-[#124446] font-semibold truncate max-w-[200px] sm:max-w-none">{project.title}</span>
        </nav>

        {/* Hero Main Grid: 2 Columns on Desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          {/* Left Column: Gallery */}
          <div className="lg:col-span-6 w-full">
            <PropertyHeroGallery
              title={project.title}
              images={project.gallery?.images || []}
              fallbackImage={project.image || project.cardBanner || project.bannerUrl}
            />
          </div>

          {/* Right Column: Property Facts & Actions */}
          <div className="lg:col-span-6 flex flex-col space-y-6">
            {/* Header Badges & Title */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                {project.categories?.map((cat) => (
                  <span
                    key={cat}
                    className="px-3 py-1 rounded-full bg-[#124446] text-[#F8FFFB] text-[11px] font-bold uppercase tracking-wider"
                  >
                    {cat}
                  </span>
                ))}
                {project.status && (
                  <span className="px-3 py-1 rounded-full bg-[#E6FFF1] text-[#124446] border border-[#124446]/20 text-[11px] font-bold uppercase tracking-wider">
                    {project.status}
                  </span>
                )}
                {project.featured && (
                  <span className="px-3 py-1 rounded-full bg-[#D3A479] text-[#124446] text-[11px] font-extrabold uppercase tracking-wider">
                    Featured
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-4xl xl:text-[42px] font-black text-slate-900 tracking-tight leading-tight">
                {project.title}
              </h1>

              {/* Price & Starting Investment */}
              <div className="flex items-baseline gap-3 pt-1">
                <span className="text-2xl sm:text-3xl xl:text-4xl font-extrabold text-[#124446] tracking-tight">
                  {displayPrice}
                </span>
                <span className="text-xs text-slate-500 font-medium">Starting Investment</span>
              </div>

              {/* RERA Identifier */}
              {project.reraNumber && (
                <div className="flex items-center gap-2 text-xs text-slate-700 bg-white/80 p-2.5 rounded-xl border border-slate-200/80 w-fit">
                  <Image
                    src="/property-details/icons/badge-check--14-1595-d0e74e09.svg"
                    alt="RERA Certified"
                    width={18}
                    height={18}
                  />
                  <span className="font-semibold text-slate-500">RERA No:</span>
                  <span className="font-bold text-[#124446] font-mono tracking-wide">{project.reraNumber}</span>
                </div>
              )}

              {/* Location & Developer Attribution */}
              <div className="flex flex-wrap items-center gap-y-2 gap-x-3 text-xs sm:text-sm text-slate-600 pt-1">
                <span className="flex items-center gap-1 font-medium">
                  📍 {project.location || (project.locality ? `${project.locality}, ${project.city}` : project.city)}
                </span>
                <span className="text-slate-300">•</span>
                <Link
                  href={`/cities/${citySlug}`}
                  className="text-emerald-700 font-bold hover:underline"
                >
                  City: {project.city}
                </Link>
                <span className="text-slate-300">•</span>
                <Link
                  href={`/developers/${developerSlug}`}
                  className="text-[#124446] font-bold hover:underline inline-flex items-center gap-1"
                >
                  By {project.developer} ↗
                </Link>
              </div>
            </div>

            {/* Quick Fact Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-2 gap-3 p-4 rounded-2xl bg-white/90 border border-slate-200/80 shadow-sm">
              {keyFacts.map((fact, idx) => (
                <div key={idx} className="flex items-start gap-3 p-2.5 rounded-xl bg-slate-50/80 border border-slate-100">
                  <div className="w-8 h-8 rounded-lg bg-[#E6FFF1] flex items-center justify-center shrink-0">
                    <Image src={fact.icon} alt={fact.label} width={18} height={18} className="text-[#124446]" />
                  </div>
                  <div className="min-w-0">
                    <span className="block text-[10px] font-bold uppercase text-slate-400 tracking-wider">
                      {fact.label}
                    </span>
                    <span className="font-bold text-xs sm:text-sm text-slate-900 truncate block">
                      {fact.value}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Action Buttons Row */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onEnquireClick}
                className="flex-1 min-w-[160px] py-3.5 px-6 rounded-xl bg-[#124446] hover:bg-[#0d3335] text-white font-bold text-xs sm:text-sm uppercase tracking-wider transition-all shadow-md hover:shadow-lg active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Enquire Now</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>

              <a
                href={`tel:${cleanPhone}`}
                className="py-3.5 px-5 rounded-xl bg-white hover:bg-slate-50 text-[#124446] border border-slate-300 font-bold text-xs sm:text-sm uppercase tracking-wider transition-all flex items-center gap-2 shadow-sm"
              >
                <Image
                  src="/property-details/icons/call_24dp_124446_FILL0_wght400_GRAD0_opsz24-1--14-1573-7c39f491.svg"
                  alt="Call"
                  width={18}
                  height={18}
                />
                <span className="hidden sm:inline">Call Advisor</span>
              </a>

              <button
                type="button"
                onClick={handleCompareToggle}
                className={`py-3.5 px-4 rounded-xl border font-bold text-xs sm:text-sm uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer ${
                  compared
                    ? "bg-[#D3A479] text-[#124446] border-[#D3A479]"
                    : "bg-white hover:bg-slate-50 text-slate-700 border-slate-300"
                }`}
                title={compared ? "In Comparison List" : "Add to Comparison"}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="hidden md:inline">{compared ? "Compared" : "Compare"}</span>
              </button>

              <button
                type="button"
                onClick={handleBookmarkToggle}
                aria-label={bookmarked ? "Remove Bookmark" : "Bookmark Property"}
                className={`p-3.5 rounded-xl border transition-all flex items-center justify-center cursor-pointer ${
                  bookmarked
                    ? "bg-[#D3A479] text-[#124446] border-[#D3A479]"
                    : "bg-white hover:bg-slate-50 text-slate-600 border-slate-300"
                }`}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill={bookmarked ? "currentColor" : "none"}
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
