"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Developer } from "@/models/developer";
import { getDeveloperLogo } from "@/lib/developerLogo";

interface Props {
  developers: Developer[];
  eyebrow?: string;
  heading?: string;
  subtitle?: string;
  viewAllHref?: string;
  viewAllLabel?: string;
  limit?: number;
  /**
   * "grid" (default) keeps the existing Homepage showcase unchanged.
   * "carousel" renders the City Page row with desktop previous/next controls
   * and horizontal scrolling on mobile.
   */
  variant?: "grid" | "carousel";
}

function CarouselArrow({ direction, onClick, disabled }: { direction: "prev" | "next"; onClick: () => void; disabled: boolean }) {
  return (
    <button
      type="button"
      className="city-devs__arrow"
      onClick={onClick}
      disabled={disabled}
      aria-label={direction === "prev" ? "Previous developers" : "Next developers"}
    >
      <svg
        width={32}
        height={32}
        viewBox="0 0 32 32"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
        aria-hidden="true"
        style={{ transform: direction === "prev" ? "rotate(180deg)" : undefined }}
      >
        <circle cx="16" cy="16" r="14" />
        <path d="M13 10.5L19 16l-6 5.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

function DeveloperCarousel({ developers, limit }: { developers: Developer[]; limit: number }) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const items = developers.slice(0, limit);

  function updateEdges() {
    const el = viewportRef.current;
    if (!el) return;
    setAtStart(el.scrollLeft <= 4);
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
  }

  function scrollByCard(direction: 1 | -1) {
    const el = viewportRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * (el.clientWidth * 0.6), behavior: "smooth" });
  }

  return (
    <div className="city-devs">
      <CarouselArrow direction="prev" onClick={() => scrollByCard(-1)} disabled={atStart} />
      <div className="city-devs__viewport" ref={viewportRef} onScroll={updateEdges}>
        {items.map((dev) => (
          <Link key={dev.slug || dev.name} href={`/developers/${dev.slug}`} className="city-dev-card">
            {getDeveloperLogo(dev.name, dev.logo) ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={getDeveloperLogo(dev.name, dev.logo)}
                alt={dev.name}
                className="city-dev-card__logo"
              />
            ) : (
              <span className="city-dev-card__initials">
                {dev.name
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((part) => part[0])
                  .join("")
                  .toUpperCase()}
              </span>
            )}
            <span className="city-dev-card__name">{dev.name}</span>
          </Link>
        ))}
      </div>
      <CarouselArrow direction="next" onClick={() => scrollByCard(1)} disabled={atEnd} />
    </div>
  );
}

export function DeveloperShowcase({
  developers,
  eyebrow = "Trusted Builders",
  heading = "India's Leading Luxury Developers",
  subtitle = "Explore portfolio highlights, verified credentials, and upcoming landmark projects from premier real estate developers.",
  viewAllHref = "/developers",
  viewAllLabel = "View All Developers",
  limit = 8,
  variant = "grid",
}: Props) {
  if (!developers || developers.length === 0) return null;

  if (variant === "carousel") {
    return <DeveloperCarousel developers={developers} limit={limit} />;
  }

  return (
    <section className="py-12 bg-white border-y border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#D3A479]">
              {eyebrow}
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#124446] tracking-tight mt-1">
              {heading}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-xl">{subtitle}</p>
          </div>

          <Link
            href={viewAllHref}
            className="text-xs font-bold text-[#124446] hover:text-[#D3A479] flex items-center gap-1.5 shrink-0 transition-colors"
          >
            <span>{viewAllLabel}</span>
            <span>→</span>
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {developers.slice(0, limit).map((dev) => (
            <Link
              key={dev.slug || dev.name}
              href={`/developers/${dev.slug}`}
              className="p-5 rounded-2xl border border-slate-100 hover:border-[#D3A479] bg-slate-50/70 hover:bg-white shadow-xs hover:shadow-md transition-all group flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center overflow-hidden p-2 group-hover:scale-105 transition-transform shadow-xs">
                  {getDeveloperLogo(dev.name, dev.logo) ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={getDeveloperLogo(dev.name, dev.logo)}
                      alt={dev.name}
                      className="max-h-full max-w-full object-contain"
                    />
                  ) : (
                    <span className="text-lg font-black text-[#124446]">
                      {dev.name.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="font-bold text-sm text-slate-900 group-hover:text-[#124446] transition-colors leading-snug line-clamp-1">
                    {dev.name}
                  </h3>
                  {dev.headquarters && (
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">
                      📍 {dev.headquarters}
                    </p>
                  )}
                </div>
              </div>

              <div className="pt-4 mt-3 border-t border-slate-200/60 flex items-center justify-between text-xs">
                <span className="font-bold text-[#124446]">
                  {dev.projectCount || 0} Developments
                </span>
                <span className="text-[11px] text-[#D3A479] font-bold group-hover:translate-x-0.5 transition-transform">
                  Explore →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
