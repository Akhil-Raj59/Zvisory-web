"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { ProjectSnapshot } from "@/lib/storage";
import { Modal } from "@/components/common/Modal";
import { ZvisoryLoader } from "@/components/common/ZvisoryLoader";
import { useCompareProperties } from "@/hooks/useCompareProperties";

interface ComparePropertiesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const FALLBACK_IMG = "/figma-assets/Browse City/Project image.avif";
const HK = 'var(--font-hk, "Hanken Grotesk"), system-ui, sans-serif';
const PJS = 'var(--font-pjs, "Plus Jakarta Sans"), system-ui, sans-serif';

interface CompareRowDef {
  label: string;
  getValue: (item: ProjectSnapshot) => string;
}

const CORE_ROWS: CompareRowDef[] = [
  { label: "Property Type", getValue: (it) => it.propertyType || "-" },
  { label: "Configuration", getValue: (it) => it.config || "-" },
  { label: "Area", getValue: (it) => it.area || "-" },
  { label: "Possession", getValue: (it) => it.possession || "-" },
  {
    label: "Amenities",
    getValue: (it) => (it.amenities && it.amenities.length > 0 ? it.amenities.slice(0, 4).join(", ") : "-"),
  },
];

const EXTRA_ROWS: CompareRowDef[] = [
  { label: "Starting Price", getValue: (it) => it.price || "-" },
  { label: "Status", getValue: (it) => it.status || "-" },
  { label: "RERA Number", getValue: (it) => it.reraNumber || "-" },
  { label: "Total Units", getValue: (it) => it.totalUnits || "-" },
  { label: "Land Area", getValue: (it) => it.landArea || "-" },
  { label: "Elevation", getValue: (it) => it.elevation || "-" },
];

function PlaceholderWireframeCard() {
  return (
    <div
      style={{
        background: "#FFFFFF",
        border: "1px solid #124446",
        borderRadius: 10,
        padding: 12,
        display: "flex",
        flexDirection: "column",
        gap: 6,
      }}
    >
      <div style={{ width: 88, height: 60, borderRadius: 8, background: "rgba(18, 68, 70, 0.26)" }} />
      <div style={{ width: 88, height: 11, borderRadius: 8, background: "rgba(18, 68, 70, 0.26)" }} />
      <div style={{ width: 67, height: 6, borderRadius: 8, background: "rgba(18, 68, 70, 0.26)" }} />
      <div style={{ width: 76, height: 7, borderRadius: 8, background: "rgba(18, 68, 70, 0.26)" }} />
    </div>
  );
}

export function ComparePropertiesModal({ isOpen, onClose }: ComparePropertiesModalProps) {
  const router = useRouter();
  const { items, max, isMaxReached, refreshing, removeCompare, refreshCompared } = useCompareProperties();
  const [showMore, setShowMore] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    Promise.resolve().then(() => {
      if (active) {
        setShowMore(false);
        void refreshCompared();
      }
    });
    return () => {
      active = false;
    };
  }, [isOpen, refreshCompared]);

  const navigateTo = (href: string) => {
    onClose();
    router.push(href);
  };

  const availableExtraRows = EXTRA_ROWS.filter((row) =>
    items.some((it) => {
      const val = row.getValue(it).trim();
      return Boolean(val && val !== "-");
    })
  );
  const displayedRows = showMore ? [...CORE_ROWS, ...availableExtraRows] : CORE_ROWS;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth={items.length === 0 ? 669 : items.length === 3 ? 1032 : 756}
      ariaLabelledBy="compare-modal-title"
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 32, width: "100%" }}>
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 12,
            width: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 20, minWidth: 0 }}>
            <svg width={44} height={44} viewBox="0 0 24 24" fill="#124446" aria-hidden="true" style={{ flexShrink: 0 }}>
              <path d="M10 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h5v2h2V1h-2v2zm0 15H5l5-6v6zm9-15h-5v2h5v13l-5-6v9h5c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z" />
            </svg>
            <div style={{ minWidth: 0 }}>
              <h2
                id="compare-modal-title"
                style={{
                  margin: 0,
                  fontFamily: PJS,
                  fontWeight: 600,
                  fontSize: "clamp(22px, 4.5vw, 32px)",
                  lineHeight: 1.25,
                  color: "#124446",
                }}
              >
                Compare Properties
              </h2>
              <p
                style={{
                  margin: 0,
                  fontFamily: HK,
                  fontWeight: 400,
                  fontSize: 12,
                  lineHeight: "16px",
                  color: "#557173",
                }}
              >
                See how your favourite properties stack up
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Compare Properties modal"
            style={{
              background: "transparent",
              border: "none",
              color: "#557173",
              cursor: "pointer",
              padding: 6,
              fontSize: 18,
              lineHeight: 1,
              flexShrink: 0,
            }}
          >
            ✕
          </button>
        </div>

        {/* Body */}
        {refreshing && items.length > 0 ? (
          <ZvisoryLoader variant="inline" minHeight={220} message="Refreshing compared properties..." />
        ) : items.length === 0 ? (
          /* Empty state (spec 04) */
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
              gap: 24,
              padding: "12px 8px 20px",
            }}
          >
            <div
              style={{
                position: "relative",
                width: 352,
                maxWidth: "100%",
                minHeight: 200,
                borderRadius: 16,
                background: "var(--color-blob-bg, rgba(85, 113, 115, 0.26))",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 16,
                padding: 16,
                boxSizing: "border-box",
              }}
            >
              <PlaceholderWireframeCard />
              <div
                style={{
                  position: "relative",
                  zIndex: 2,
                  width: 38,
                  height: 38,
                  borderRadius: "50%",
                  background: "#124446",
                  color: "#FFFFFF",
                  fontFamily: HK,
                  fontWeight: 600,
                  fontSize: 14,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  margin: "0 -26px",
                  boxShadow: "0 4px 10px rgba(0, 0, 0, 0.16)",
                }}
              >
                VS
              </div>
              <PlaceholderWireframeCard />
            </div>

            <div style={{ maxWidth: 372, display: "flex", flexDirection: "column", gap: 8 }}>
              <h3
                style={{
                  margin: 0,
                  fontFamily: HK,
                  fontWeight: 600,
                  fontSize: "clamp(22px, 4.5vw, 32px)",
                  lineHeight: 1.3,
                  color: "#124446",
                }}
              >
                No Properties Added Yet
              </h3>
              <p
                style={{
                  margin: 0,
                  fontFamily: HK,
                  fontWeight: 400,
                  fontSize: 16,
                  lineHeight: "21px",
                  color: "#557173",
                }}
              >
                Select upto {max} properties from your search and add them here to compare their features, prices and more
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigateTo("/search")}
              style={{
                width: 263,
                maxWidth: "100%",
                height: 41,
                padding: "10px 16px",
                background: "#124446",
                color: "#FFFFFF",
                border: "none",
                borderRadius: 6,
                fontFamily: HK,
                fontSize: 16,
                fontWeight: 400,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 12,
                cursor: "pointer",
              }}
            >
              <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2" aria-hidden="true">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <span>Browse Properties</span>
            </button>
          </div>
        ) : (
          /* Filled & 1-item state (spec 03 & 04) */
          <div style={{ display: "flex", flexDirection: "column", gap: 28, width: "100%" }}>
            {/* Mini cards + Add Property slot */}
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "stretch" }}>
                {items.map((item) => (
                  <div
                    key={item.slug}
                    style={{
                      width: 282,
                      maxWidth: "100%",
                      minHeight: 100,
                      padding: 8,
                      gap: 8,
                      border: "1px solid #D3A479",
                      borderRadius: 4,
                      display: "flex",
                      alignItems: "center",
                      background: "#FFFFFF",
                      boxSizing: "border-box",
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.image || FALLBACK_IMG}
                      alt={item.title}
                      onClick={() => navigateTo(`/properties/${item.slug}`)}
                      style={{
                        width: 128,
                        height: 80,
                        borderRadius: 4,
                        objectFit: "cover",
                        flexShrink: 0,
                        cursor: "pointer",
                      }}
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_IMG;
                      }}
                    />
                    <div
                      style={{
                        flex: 1,
                        minWidth: 0,
                        height: 80,
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 4 }}>
                        <span
                          onClick={() => navigateTo(`/properties/${item.slug}`)}
                          style={{
                            fontFamily: HK,
                            fontWeight: 600,
                            fontSize: 15,
                            lineHeight: "19px",
                            color: "#124446",
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden",
                            cursor: "pointer",
                          }}
                        >
                          {item.title}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeCompare(item.slug)}
                          aria-label={`Remove ${item.title} from compare`}
                          style={{
                            background: "transparent",
                            border: "none",
                            color: "#557173",
                            cursor: "pointer",
                            padding: 2,
                            fontSize: 14,
                            lineHeight: 1,
                            flexShrink: 0,
                          }}
                        >
                          ✕
                        </button>
                      </div>

                      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 4, fontFamily: HK, fontSize: 12, color: "#557173" }}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src="/figma-assets/Browse City/devIcon.svg" alt="" width={12} height={12} style={{ width: 12, height: 12, flexShrink: 0 }} />
                          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            By {item.developer || "-"}
                          </span>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: 4, fontFamily: HK, fontSize: 12, color: "#557173" }}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src="/figma-assets/Browse City/myLocationIcon.svg" alt="" width={12} height={12} style={{ width: 12, height: 12, flexShrink: 0 }} />
                          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {item.locality || "-"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                {!isMaxReached && (
                  <button
                    type="button"
                    onClick={() => navigateTo("/search")}
                    style={{
                      width: 115,
                      height: 100,
                      padding: 8,
                      opacity: 0.85,
                      border: "1px solid #D3A479",
                      borderRadius: 4,
                      background: "#FFFFFF",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 4,
                      cursor: "pointer",
                      boxSizing: "border-box",
                    }}
                  >
                    <span style={{ fontSize: 20, lineHeight: 1, color: "#557173" }}>+</span>
                    <span style={{ fontFamily: HK, fontSize: 12, color: "#557173", textAlign: "center" }}>
                      Add Property
                    </span>
                  </button>
                )}
              </div>

              {items.length < max && (
                <p style={{ margin: 0, fontFamily: HK, fontSize: 13, color: "#557173" }}>
                  Add {max - items.length} more {max - items.length === 1 ? "property" : "properties"} to compare features side-by-side.
                </p>
              )}
            </div>

            {/* Aligned Horizontal-Scrollable Comparison Table */}
            <div
              style={{
                width: "100%",
                overflowX: "auto",
                WebkitOverflowScrolling: "touch",
                paddingBottom: 4,
              }}
            >
              <div
                style={{
                  minWidth: items.length === 3 ? 880 : items.length === 2 ? 640 : 420,
                  border: "1px solid rgba(18, 68, 70, 0.12)",
                  borderRadius: 14,
                  overflow: "hidden",
                  background: "#FFFFFF",
                  boxShadow: "0 8px 24px rgba(18, 68, 70, 0.08)",
                }}
              >
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    tableLayout: "fixed",
                  }}
                >
                  <colgroup>
                    <col style={{ width: 180 }} />
                    {items.map((item) => (
                      <col key={`col-${item.slug}`} style={{ width: 224 }} />
                    ))}
                  </colgroup>
                  <thead>
                    <tr style={{ background: "#F8FFFB" }}>
                      <th
                        style={{
                          padding: "20px 16px 18px",
                          textAlign: "left",
                          verticalAlign: "top",
                          borderRight: "1px solid rgba(18, 68, 70, 0.1)",
                          borderBottom: "1px solid rgba(18, 68, 70, 0.12)",
                          fontFamily: HK,
                          fontWeight: 600,
                          fontSize: 18,
                          lineHeight: "24px",
                          color: "#124446",
                        }}
                      >
                        Features
                      </th>
                      {items.map((item) => (
                        <th
                          key={item.slug}
                          style={{
                            padding: "20px 16px 18px",
                            textAlign: "left",
                            verticalAlign: "top",
                            borderBottom: "1px solid rgba(18, 68, 70, 0.12)",
                            fontWeight: 600,
                          }}
                        >
                          <div
                            onClick={() => navigateTo(`/properties/${item.slug}`)}
                            style={{
                              display: "flex",
                              flexDirection: "column",
                              gap: 12,
                              cursor: "pointer",
                              width: "100%",
                              minWidth: 0,
                            }}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={item.image || FALLBACK_IMG}
                              alt={item.title}
                              style={{
                                width: "100%",
                                aspectRatio: "16 / 9",
                                height: "auto",
                                borderRadius: 10,
                                objectFit: "cover",
                                display: "block",
                                background: "#D3A479",
                              }}
                              onError={(e) => {
                                e.currentTarget.src = FALLBACK_IMG;
                              }}
                            />
                            <span
                              style={{
                                fontFamily: HK,
                                fontWeight: 600,
                                fontSize: 18,
                                lineHeight: "24px",
                                color: "#124446",
                                display: "-webkit-box",
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: "vertical",
                                overflow: "hidden",
                                minHeight: 48,
                              }}
                            >
                              {item.title}
                            </span>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {displayedRows.map((row, rowIdx) => (
                      <tr
                        key={row.label}
                        style={{
                          background: rowIdx % 2 === 1 ? "rgba(18, 68, 70, 0.035)" : "#FFFFFF",
                        }}
                      >
                        <td
                          style={{
                            padding: "14px 16px",
                            fontFamily: HK,
                            fontWeight: 600,
                            fontSize: 15,
                            lineHeight: "21px",
                            color: "#124446",
                            verticalAlign: "top",
                            borderTop: "1px solid rgba(18, 68, 70, 0.08)",
                            borderRight: "1px solid rgba(18, 68, 70, 0.1)",
                            background: "#F8FFFB",
                          }}
                        >
                          <span style={{ display: "inline-flex", alignItems: "flex-start", gap: 8 }}>
                            <svg
                              width={16}
                              height={16}
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="#124446"
                              strokeWidth="2"
                              aria-hidden="true"
                              style={{ flexShrink: 0, marginTop: 2 }}
                            >
                              <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5z" />
                            </svg>
                            {row.label}
                          </span>
                        </td>
                        {items.map((item) => (
                          <td
                            key={`${item.slug}-${row.label}`}
                            style={{
                              padding: "14px 16px",
                              fontFamily: HK,
                              fontWeight: 400,
                              fontSize: 15,
                              lineHeight: "21px",
                              color: "#557173",
                              verticalAlign: "top",
                              borderTop: "1px solid rgba(18, 68, 70, 0.08)",
                              wordBreak: "break-word",
                            }}
                          >
                            {row.getValue(item) || "-"}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Bottom Actions */}
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 16, flexWrap: "wrap" }}>
              {availableExtraRows.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowMore((prev) => !prev)}
                  style={{
                    width: 215,
                    maxWidth: "100%",
                    height: 40,
                    padding: "0 14px",
                    background: "#FFFFFF",
                    border: "1px solid #D3A479",
                    borderRadius: 6,
                    fontFamily: HK,
                    fontSize: 16,
                    fontWeight: 400,
                    color: "#124446",
                    cursor: "pointer",
                  }}
                >
                  {showMore ? "View Less" : "View More"}
                </button>
              )}

              <button
                type="button"
                onClick={() => navigateTo(`/properties/${items[0].slug}`)}
                style={{
                  width: 215,
                  maxWidth: "100%",
                  height: 40,
                  background: "#124446",
                  border: "none",
                  borderRadius: 6,
                  fontFamily: HK,
                  fontSize: 16,
                  fontWeight: 400,
                  color: "#FFFFFF",
                  cursor: "pointer",
                }}
              >
                View Details
              </button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
