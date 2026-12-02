"use client";

import { useState } from "react";
import { ProjectFAQ } from "@/models/project";

interface Props {
  faqs: ProjectFAQ[];
  projectTitle: string;
}

export function PropertyFaqAccordion({ faqs, projectTitle }: Props) {
  const [openIdx, setOpenIdx] = useState<number | null>(0); // First one open by default

  if (!faqs || faqs.length === 0) return null;

  const toggle = (idx: number) => {
    setOpenIdx((prev) => (prev === idx ? null : idx));
  };

  return (
    <section className="w-full bg-[#124446] text-[#F8FFFB] py-14 sm:py-20 border-t border-[#173B3D]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 xl:px-[120px] space-y-8">
        {/* Header */}
        <div className="space-y-1">
          <span className="text-xs font-bold uppercase tracking-widest text-[#D3A479] block">
            Clear Insights
          </span>
          <h3 className="text-2xl sm:text-3xl xl:text-4xl font-extrabold text-[#F8FFFB] tracking-tight">
            Frequently Asked Questions about {projectTitle}
          </h3>
        </div>

        {/* 2-Column Accordion Layout on Desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
          {faqs.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl overflow-hidden bg-[#173B3D]/90 border border-white/10 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => toggle(idx)}
                  className="w-full text-left p-5 flex items-center justify-between gap-4 font-bold text-sm sm:text-base text-[#F8FFFB] hover:text-[#D3A479] transition-colors cursor-pointer"
                >
                  <span className="leading-snug">{faq.question}</span>
                  <span className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-[#D3A479] text-lg font-bold shrink-0">
                    {isOpen ? "−" : "+"}
                  </span>
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-white/10 pt-3.5 animate-in fade-in">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
