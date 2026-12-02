"use client";

import Image from "next/image";
import { ProjectDocument } from "@/models/project";

interface Props {
  reraNumber: string;
  projectTitle: string;
  city: string;
  documents: ProjectDocument[];
}

export function PropertyReraAndDocuments({
  reraNumber,
  projectTitle,
  city,
  documents,
}: Props) {
  return (
    <section className="w-full bg-[#124446] text-[#F8FFFB] py-14 sm:py-18 border-y border-[#173B3D]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 xl:px-[120px]">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-start">
          {/* Left: RERA Details */}
          <div className="space-y-4">
            <span className="text-xs font-bold uppercase tracking-widest text-[#D3A479] block">
              Government Regulatory Compliance
            </span>

            <h3 className="text-2xl sm:text-3xl font-extrabold text-[#F8FFFB] tracking-tight">
              RERA Registration Details
            </h3>

            <div className="p-6 rounded-2xl bg-[#173B3D]/90 border border-white/10 space-y-3 shadow-sm">
              <div className="flex items-center gap-3">
                <Image
                  src="/property-details/icons/badge-check--14-1595-d0e74e09.svg"
                  alt="RERA Certified"
                  width={24}
                  height={24}
                />
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                    Verified RERA Registration
                  </span>
                  <span className="text-base sm:text-lg font-black text-[#F8FFFB] font-mono tracking-wide">
                    {reraNumber || "Registration In Progress"}
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed border-t border-white/10 pt-3">
                {projectTitle} is developed in accordance with RERA guidelines under {city} jurisdiction. All layout approvals, title verification, and environmental clearances are compliant.
              </p>
            </div>
          </div>

          {/* Right: Property Documents */}
          <div className="space-y-4">
            <span className="text-xs font-bold uppercase tracking-widest text-[#D3A479] block">
              Official Downloads
            </span>

            <h3 className="text-2xl sm:text-3xl font-extrabold text-[#F8FFFB] tracking-tight">
              Property Documents &amp; Approvals
            </h3>

            {documents && documents.length > 0 ? (
              <div className="space-y-3">
                {documents.map((doc, idx) => (
                  <a
                    key={idx}
                    href={doc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-4 rounded-2xl bg-[#173B3D]/90 hover:bg-[#1f4c4e] border border-white/10 hover:border-[#D3A479]/50 transition-all text-xs sm:text-sm group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                        <Image
                          src="/property-details/icons/docs_24dp_124446_FILL0_wght400_GRAD0_opsz24-1--14-1414-c64f2c18.svg"
                          alt="Doc"
                          width={20}
                          height={20}
                          className="invert brightness-200"
                        />
                      </div>
                      <div className="min-w-0">
                        <span className="font-bold text-[#F8FFFB] block truncate group-hover:text-[#D3A479] transition-colors">
                          {doc.name}
                        </span>
                        <span className="text-[10px] text-slate-400 uppercase font-semibold">
                          {doc.type || "PDF Document"}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 text-[#D3A479] text-xs font-bold uppercase tracking-wider shrink-0 ml-3">
                      <span>Download</span>
                      <Image
                        src="/property-details/icons/download_24dp_124446_FILL0_wght400_GRAD0_opsz24-1--14-1417-e2d65458.svg"
                        alt="Download"
                        width={14}
                        height={14}
                        className="invert brightness-200"
                      />
                    </div>
                  </a>
                ))}
              </div>
            ) : (
              <div className="p-6 rounded-2xl bg-[#173B3D]/50 border border-white/10 text-xs text-slate-400">
                Official brochure and sanctioned drawings are available directly via our advisory team.
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
