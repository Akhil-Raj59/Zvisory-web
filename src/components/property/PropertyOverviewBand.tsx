"use client";

import { Project } from "@/models/project";

interface Props {
  project: Project;
}

export function PropertyOverviewBand({ project }: Props) {
  const overview = project.overview || {
    heading: "Project Overview",
    title: project.title,
    description: "",
    images: [],
  };

  // Derive highlight cards from detailSpecs, offers, or property highlights
  const highlights = project.detailSpecs && project.detailSpecs.length > 0
    ? project.detailSpecs.slice(0, 4)
    : [
        { label: "Prime Location", value: project.location || project.city },
        { label: "Developer Heritage", value: project.developer },
        { label: "Typology", value: project.unitType?.join(", ") || "Luxury Residences" },
        { label: "Current Status", value: project.status || "Under Construction" },
      ];

  return (
    <section className="w-full bg-[#124446] text-[#F8FFFB] py-14 sm:py-20 border-y border-[#173B3D]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 xl:px-[120px]">
        {/* On Mobile: Highlights First, then Description (as in Figma Mobile spec 14:5709). On Desktop: Left/Right 2 columns */}
        <div className="flex flex-col-reverse lg:flex-row gap-10 lg:gap-16 items-start justify-between">
          {/* Main Narrative */}
          <div className="lg:w-7/12 space-y-5">
            <span className="text-xs sm:text-sm font-bold uppercase tracking-widest text-[#D3A479] block">
              {overview.heading || "Project Overview"}
            </span>

            <h2 className="text-2xl sm:text-3xl xl:text-4xl font-extrabold text-[#F8FFFB] tracking-tight leading-snug">
              {overview.title || `About ${project.title}`}
            </h2>

            <p className="text-sm sm:text-base text-slate-200/90 leading-relaxed whitespace-pre-line font-normal">
              {overview.description || "Detailed project specifications and architectural overview available upon request."}
            </p>

            {/* Special Offers Banner if present */}
            {project.offers && project.offers.length > 0 && (
              <div className="p-4 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-sm space-y-2 mt-4">
                <span className="text-xs font-bold uppercase tracking-wider text-[#D3A479]">
                  Exclusive Incentives
                </span>
                <div className="space-y-1">
                  {project.offers.map((offer, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs sm:text-sm text-[#F8FFFB]">
                      <span className="text-[#D3A479]">✦</span>
                      <span>{offer}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Highlights Cards Rail */}
          <div className="w-full lg:w-5/12 grid grid-cols-2 gap-3.5 sm:gap-4 shrink-0">
            {highlights.map((item, idx) => (
              <div
                key={idx}
                className="p-4 sm:p-5 rounded-2xl bg-[#173B3D]/80 border border-white/10 hover:border-[#D3A479]/40 transition-colors space-y-1.5 shadow-sm"
              >
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#D3A479] block">
                  {item.label}
                </span>
                <span className="text-xs sm:text-sm xl:text-base font-bold text-[#F8FFFB] block leading-snug">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
