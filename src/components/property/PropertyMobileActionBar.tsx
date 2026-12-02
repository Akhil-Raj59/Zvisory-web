"use client";

import Image from "next/image";

interface Props {
  phone?: string;
  onEnquireClick: () => void;
  price?: string;
}

export function PropertyMobileActionBar({
  phone = "+91 99999 99999",
  onEnquireClick,
  price,
}: Props) {
  const cleanPhone = phone.replace(/[^\d+]/g, "");

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-lg border-t border-slate-200/90 py-2.5 px-4 lg:hidden shadow-[0_-4px_20px_rgba(0,0,0,0.1)]">
      <div className="max-w-md mx-auto flex items-center justify-between gap-3">
        {/* Left: Price indication */}
        {price && (
          <div className="min-w-0 flex flex-col justify-center">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
              Starting From
            </span>
            <span className="text-xs sm:text-sm font-extrabold text-[#124446] truncate block">
              {price}
            </span>
          </div>
        )}

        <div className="flex items-center gap-2 flex-1 justify-end">
          {/* Call Button */}
          <a
            href={`tel:${cleanPhone}`}
            className="py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#124446] font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-colors border border-slate-200"
          >
            <Image
              src="/property-details/icons/call_24dp_124446_FILL0_wght400_GRAD0_opsz24-1--14-1573-7c39f491.svg"
              alt="Call"
              width={16}
              height={16}
            />
            <span>Call</span>
          </a>

          {/* Enquire Button */}
          <button
            type="button"
            onClick={onEnquireClick}
            className="py-2.5 px-5 rounded-xl bg-[#124446] hover:bg-[#0d3335] text-white font-extrabold text-xs uppercase tracking-wider transition-all shadow-md active:scale-95 cursor-pointer flex items-center gap-1.5"
          >
            <span>Enquire</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
