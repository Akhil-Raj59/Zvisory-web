"use client";

import Image from "next/image";

interface Props {
  projectTitle: string;
  onScheduleTourClick?: () => void;
  previewImage?: string;
}

const DEFAULT_VR_PREVIEW = "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80";

export function PropertyVirtualTour({
  projectTitle,
  onScheduleTourClick,
  previewImage,
}: Props) {
  return (
    <div className="w-full bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/90 shadow-sm space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-[#D3A479] block">
            Immersive Technology
          </span>
          <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            360° Virtual Tour &amp; Walkthrough
          </h3>
        </div>
        <span className="px-3 py-1 rounded-full bg-[#E6FFF1] text-[#124446] border border-[#124446]/20 text-[11px] font-bold uppercase tracking-wider w-fit">
          Live 3D Model
        </span>
      </div>

      {/* VR Player Container */}
      <div className="relative w-full h-[260px] sm:h-[340px] rounded-2xl overflow-hidden bg-slate-900 border border-slate-200/80 group">
        <Image
          src={previewImage || DEFAULT_VR_PREVIEW}
          alt={`Virtual Tour for ${projectTitle}`}
          fill
          sizes="(max-width: 1024px) 100vw, 750px"
          className="object-cover opacity-85 group-hover:scale-105 transition-transform duration-700"
        />

        {/* Ambient Gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/30" />

        {/* Center 360 Interactive Badge */}
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center space-y-4">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#124446]/90 border-2 border-[#D3A479] text-white flex items-center justify-center shadow-2xl backdrop-blur-md group-hover:scale-110 transition-transform">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              <path d="M2 12h20" />
            </svg>
          </div>

          <div className="space-y-1">
            <h4 className="text-lg sm:text-xl font-bold text-white tracking-tight drop-shadow-sm">
              Explore {projectTitle} in 360°
            </h4>
            <p className="text-xs text-slate-200 max-w-md">
              Walk through living layouts, sample residences, and world-class club terraces from anywhere.
            </p>
          </div>

          <button
            type="button"
            onClick={onScheduleTourClick}
            className="py-3 px-6 rounded-xl bg-[#D3A479] hover:bg-[#b88c63] text-[#124446] font-bold text-xs uppercase tracking-wider transition-all shadow-md active:scale-95 cursor-pointer"
          >
            Schedule Guided Virtual Walkthrough
          </button>
        </div>
      </div>
    </div>
  );
}
