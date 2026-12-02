"use client";

import { useState } from "react";
import type { FloorPlanItem } from "@/models/project";
import { SectionHeading } from "../shared/SectionHeading";

interface FloorPlanProps {
  plans: FloorPlanItem[];
}

const HK = 'var(--font-hk, "Hanken Grotesk"), system-ui, sans-serif';

export function FloorPlan({ plans }: FloorPlanProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [imgErrorMap, setImgErrorMap] = useState<Record<number, boolean>>({});

  if (!plans || plans.length === 0) return null;

  const activePlan = plans[activeIdx] || plans[0];
  const hasValidImage = Boolean(activePlan?.image) && !imgErrorMap[activeIdx];

  return (
    <div
      className="pd-floorplan"
      style={{
        flex: 1,
        paddingRight: 20,
        display: "flex",
        flexDirection: "column",
        gap: 56,
        minWidth: 0,
      }}
    >
      <SectionHeading>Floor Plan</SectionHeading>

      <div
        className="pd-fp-card"
        style={{
          border: "1px solid var(--color-gold, #D3A479)",
          borderRadius: "var(--radius-lg, 12px)",
          padding: "24px 16px",
          display: "flex",
          flexWrap: "nowrap",
          gap: 16,
          alignItems: "center",
          justifyContent: "space-between",
          boxSizing: "border-box",
        }}
      >
        {/* Mobile Tabs */}
        <div className="pd-fp-mobile-tabs" role="tablist" aria-label="Floor plan configurations">
          {plans.map((plan, idx) => {
            const isActive = idx === activeIdx;
            return (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveIdx(idx)}
                className={`pd-fp-mobile-tab${isActive ? " is-active" : ""}`}
              >
                {plan.name}
              </button>
            );
          })}
        </div>

        {/* Mobile 3-chip summary row */}
        <div className="pd-fp-mobile-info">
          <div className="pd-fp-mobile-chip">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/property-details/mobile/icon-fp-location-city.svg"
              alt=""
              width={20}
              height={20}
              style={{ width: 20, height: 20, flexShrink: 0 }}
            />
            <span>{activePlan.name}</span>
          </div>
          <div className="pd-fp-mobile-chip">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/property-details/mobile/icon-fp-sell.svg"
              alt=""
              width={20}
              height={20}
              style={{ width: 20, height: 20, flexShrink: 0, transform: "scaleX(-1)" }}
            />
            <span>{activePlan.basePrice || "On Request"}</span>
          </div>
          <div className="pd-fp-mobile-chip">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/property-details/mobile/icon-fp-square-foot.svg"
              alt=""
              width={20}
              height={20}
              style={{ width: 20, height: 20, flexShrink: 0 }}
            />
            <span>{activePlan.value || "—"}</span>
          </div>
        </div>

        {/* Configuration | Price | Area Table (Desktop) */}
        <div
          className="pd-fp-table-wrap"
          style={{
            display: "flex",
            alignItems: "stretch",
            flexShrink: 0,
          }}
        >
          <table
            style={{
              borderCollapse: "separate",
              borderSpacing: "0 16px",
              marginTop: -16,
              marginBottom: -16,
            }}
          >
            <thead>
              <tr>
                <th
                  style={{
                    width: 112,
                    padding: "0 8px",
                    fontFamily: HK,
                    fontSize: 16,
                    fontWeight: 600,
                    color: "var(--color-secondary, #124446)",
                    textAlign: "center",
                  }}
                >
                  Configuration
                </th>
                <th
                  style={{
                    width: 98,
                    padding: "0 8px",
                    fontFamily: HK,
                    fontSize: 16,
                    fontWeight: 600,
                    color: "var(--color-secondary, #124446)",
                    textAlign: "left",
                  }}
                >
                  Price
                </th>
                <th
                  style={{
                    width: 98,
                    padding: "0 8px",
                    fontFamily: HK,
                    fontSize: 16,
                    fontWeight: 600,
                    color: "var(--color-secondary, #124446)",
                    textAlign: "center",
                  }}
                >
                  Area
                </th>
              </tr>
            </thead>
            <tbody>
              {plans.map((plan, idx) => {
                const isActive = idx === activeIdx;
                const rowBg = isActive ? "var(--color-tint-20, rgba(18, 68, 70, 0.2))" : "transparent";
                const cellColor = isActive
                  ? "var(--color-secondary, #124446)"
                  : "var(--color-tertiary, #557173)";
                const cellWeight = isActive ? 600 : 400;

                return (
                  <tr
                    key={idx}
                    onClick={() => setActiveIdx(idx)}
                    style={{ cursor: "pointer" }}
                  >
                    <td
                      style={{
                        padding: "4px 10px",
                        fontFamily: HK,
                        fontSize: 16,
                        fontWeight: cellWeight,
                        color: cellColor,
                        background: rowBg,
                        textAlign: "center",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {plan.name}
                    </td>
                    <td
                      style={{
                        padding: "4px 10px",
                        fontFamily: HK,
                        fontSize: 16,
                        fontWeight: cellWeight,
                        color: cellColor,
                        background: rowBg,
                        textAlign: "left",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {plan.basePrice || "On Request"}
                    </td>
                    <td
                      style={{
                        padding: "4px 10px",
                        fontFamily: HK,
                        fontSize: 16,
                        fontWeight: cellWeight,
                        color: cellColor,
                        background: rowBg,
                        textAlign: "center",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {plan.value || "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Floor Plan Preview Frame */}
        <div
          className="pd-fp-preview"
          style={{
            width: 280,
            height: 280,
            flexShrink: 0,
            background: "var(--color-placeholder, #7CA8A4)",
            borderRadius: "var(--radius-lg, 12px)",
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {hasValidImage && activePlan.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={activePlan.image}
              alt={`${activePlan.name} floor plan`}
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
              onError={() => setImgErrorMap((p) => ({ ...p, [activeIdx]: true }))}
            />
          ) : (
            <span style={{ fontFamily: HK, fontSize: 14, fontWeight: 600, color: "#F8FFFB" }}>
              {activePlan?.name || "Floor Plan"}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
