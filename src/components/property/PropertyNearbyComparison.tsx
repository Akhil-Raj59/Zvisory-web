"use client";

import Link from "next/link";
import { Project } from "@/models/project";

interface Props {
  currentProject: Project;
  similarProjects: Project[];
}

export function PropertyNearbyComparison({ currentProject, similarProjects }: Props) {
  // Take current project + up to 2-3 similar projects
  const projectsToCompare = [currentProject, ...similarProjects.slice(0, 2)];

  const rows = [
    {
      feature: "Property Type",
      getValue: (p: Project) => p.propertyType || "Apartments",
    },
    {
      feature: "Configuration",
      getValue: (p: Project) => (p.unitType?.length > 0 ? p.unitType.join(", ") : "3 & 4 BHK"),
    },
    {
      feature: "Super / Carpet Area",
      getValue: (p: Project) => p.unitSizes || "Custom Layouts",
    },
    {
      feature: "Price Range",
      getValue: (p: Project) => p.startingPrice || "On Request",
      highlight: true,
    },
    {
      feature: "Possession Status",
      getValue: (p: Project) => p.possession || p.status || "Under Construction",
    },
    {
      feature: "RERA Identifier",
      getValue: (p: Project) => p.reraNumber || "Approved",
    },
  ];

  return (
    <div className="w-full bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/90 shadow-sm space-y-6">
      {/* Header */}
      <div className="space-y-1">
        <span className="text-xs font-bold uppercase tracking-wider text-[#D3A479] block">
          Market Intelligence
        </span>
        <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          Comparison With Nearby Projects
        </h3>
      </div>

      {/* Comparison Table Container with Horizontal Scroll on Mobile */}
      <div className="overflow-x-auto pb-2 max-w-full -mx-2 sm:mx-0">
        <table className="w-full min-w-[580px] border-collapse text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-slate-200">
              <th className="py-3 px-3 font-bold text-slate-400 uppercase text-[11px] w-1/4">
                Features
              </th>
              {projectsToCompare.map((proj, idx) => {
                const isCurrent = idx === 0;
                return (
                  <th
                    key={proj.slug}
                    className={`py-3 px-4 font-extrabold text-xs sm:text-sm ${
                      isCurrent
                        ? "text-[#124446] bg-[#E6FFF1]/60 rounded-t-xl"
                        : "text-slate-800"
                    }`}
                  >
                    <div className="truncate max-w-[160px]">{proj.title}</div>
                    {isCurrent && (
                      <span className="text-[10px] font-bold uppercase text-emerald-800 tracking-wider block mt-0.5">
                        (Current Project)
                      </span>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row, rIdx) => (
              <tr key={rIdx} className="hover:bg-slate-50/70 transition-colors">
                <td className="py-3 px-3 font-semibold text-slate-500 text-xs">
                  {row.feature}
                </td>
                {projectsToCompare.map((proj, cIdx) => {
                  const isCurrent = cIdx === 0;
                  const val = row.getValue(proj);
                  return (
                    <td
                      key={proj.slug}
                      className={`py-3 px-4 font-bold ${
                        row.highlight ? "text-[#124446]" : "text-slate-800"
                      } ${isCurrent ? "bg-[#E6FFF1]/30 font-extrabold" : ""}`}
                    >
                      {val}
                    </td>
                  );
                })}
              </tr>
            ))}
            {/* Action Row */}
            <tr className="border-t border-slate-200">
              <td className="py-4 px-3 font-semibold text-slate-400 text-xs">Action</td>
              {projectsToCompare.map((proj, idx) => {
                const isCurrent = idx === 0;
                return (
                  <td key={proj.slug} className={`py-4 px-4 ${isCurrent ? "bg-[#E6FFF1]/30" : ""}`}>
                    {isCurrent ? (
                      <span className="text-xs font-bold text-emerald-700">Currently Viewing</span>
                    ) : (
                      <Link
                        href={`/properties/${proj.slug}`}
                        className="py-1.5 px-3 rounded-lg bg-slate-100 hover:bg-[#124446] hover:text-white text-[#124446] text-xs font-bold uppercase transition-colors inline-block"
                      >
                        View Project →
                      </Link>
                    )}
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
