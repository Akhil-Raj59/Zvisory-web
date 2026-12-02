"use client";

import { useState } from "react";
import Image from "next/image";
import { ProjectFloorPlansSection } from "@/models/project";

interface Props {
  floorPlans: ProjectFloorPlansSection;
  onEnquirePlan?: (planName: string) => void;
}

const FALLBACK_PLAN_IMG = "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1000&q=80";

export function PropertyFloorPlans({ floorPlans, onEnquirePlan }: Props) {
  const plans = floorPlans?.plans || [];
  const [activePlanIdx, setActivePlanIdx] = useState(0);
  const [imgError, setImgError] = useState(false);

  const activePlan = plans[activePlanIdx] || plans[0];

  return (
    <div className="w-full bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/90 shadow-sm flex flex-col justify-between space-y-6">
      {/* Header */}
      <div className="space-y-1">
        <span className="text-xs font-bold uppercase tracking-wider text-[#D3A479] block">
          {floorPlans.heading || "Floor Plans & Layouts"}
        </span>
        <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          {floorPlans.title || "Spacious & Ergonomic Living Layouts"}
        </h3>
      </div>

      {plans.length > 0 ? (
        <>
          {/* Plan Selector Tab Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full no-scrollbar">
            {plans.map((plan, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setActivePlanIdx(idx);
                  setImgError(false);
                }}
                className={`py-2 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer ${
                  activePlanIdx === idx
                    ? "bg-[#124446] text-white shadow-sm"
                    : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                }`}
              >
                {plan.name}
              </button>
            ))}
          </div>

          {/* Active Plan Card */}
          {activePlan && (
            <div className="space-y-4">
              {/* Metrics Row */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-[#F8FFFB] border border-slate-200/70 text-xs">
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">
                    Configuration
                  </span>
                  <span className="font-extrabold text-sm sm:text-base text-slate-900 block mt-0.5">
                    {activePlan.name}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">
                    Super / Carpet Area
                  </span>
                  <span className="font-extrabold text-sm sm:text-base text-slate-900 block mt-0.5">
                    {activePlan.value || "Custom Layout"}
                  </span>
                </div>
                {activePlan.basePrice && (
                  <div className="col-span-2 sm:col-span-1">
                    <span className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">
                      Starting Price
                    </span>
                    <span className="font-extrabold text-sm sm:text-base text-[#124446] block mt-0.5">
                      {activePlan.basePrice}
                    </span>
                  </div>
                )}
              </div>

              {/* Plan Blueprint Graphic Frame */}
              <div className="relative w-full h-[240px] sm:h-[300px] rounded-2xl overflow-hidden bg-slate-50 border border-slate-200/80 p-3 flex items-center justify-center">
                <Image
                  src={!imgError && activePlan.image ? activePlan.image : FALLBACK_PLAN_IMG}
                  alt={activePlan.name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 700px"
                  className="object-contain p-2"
                  onError={() => setImgError(true)}
                />
              </div>

              {/* Enquire CTA */}
              <button
                type="button"
                onClick={() => onEnquirePlan?.(activePlan.name)}
                className="w-full py-3 rounded-xl bg-slate-100 hover:bg-[#124446] text-[#124446] hover:text-white font-bold text-xs uppercase tracking-wider transition-colors border border-slate-200/80 cursor-pointer flex items-center justify-center gap-2"
              >
                <span>Request Detailed {activePlan.name} Price Breakup</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="p-8 text-center text-slate-500 bg-slate-50 rounded-2xl border border-slate-200">
          <p className="text-sm">Floor plan layouts available on request. Please contact our advisor.</p>
        </div>
      )}
    </div>
  );
}
