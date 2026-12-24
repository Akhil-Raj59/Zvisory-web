"use client";

import { useEffect, useState, type CSSProperties } from "react";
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
  const remaining = max - items.length;
  const tableVars = {
    "--cmp-items": items.length,
    "--cmp-add": isMaxReached ? 0 : 1,
  } as CSSProperties;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth={items.length === 0 ? 640 : items.length === 3 ? 1000 : items.length === 2 ? 820 : 600}
      ariaLabelledBy="compare-modal-title"
    >
      <div className="cmp-root">
        {/* Header */}
        <div className="cmp-header">
          <div className="cmp-header-main">
            <span className="cmp-header-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M10 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h5v2h2V1h-2v2zm0 15H5l5-6v6zm9-15h-5v2h5v13l-5-6v9h5c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z" />
              </svg>
            </span>
            <div style={{ minWidth: 0 }}>
              <h2 id="compare-modal-title" className="cmp-title">
                Compare Properties
              </h2>
              <p className="cmp-subtitle">See how your favourite properties stack up</p>
            </div>
          </div>

          <button type="button" onClick={onClose} aria-label="Close Compare Properties modal" className="cmp-close">
            ✕
          </button>
        </div>

        {/* Body */}
        {refreshing && items.length > 0 ? (
          <ZvisoryLoader variant="inline" minHeight={220} message="Refreshing compared properties..." />
        ) : items.length === 0 ? (
          /* Empty state (spec 04) */
          <div className="cmp-empty">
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
                  fontFamily: 'var(--font-hk, "Hanken Grotesk"), system-ui, sans-serif',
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
                  fontFamily: 'var(--font-hk, "Hanken Grotesk"), system-ui, sans-serif',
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
                  fontFamily: 'var(--font-hk, "Hanken Grotesk"), system-ui, sans-serif',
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
              className="cmp-btn cmp-btn-primary"
              style={{ width: 263, maxWidth: "100%", height: 41, fontSize: 16, fontFamily: 'var(--font-hk, "Hanken Grotesk"), system-ui, sans-serif', fontWeight: 400 }}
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
          <div className="cmp-content">
            {/* Aligned Horizontal-Scrollable Comparison Table */}
            <div className="cmp-scroll">
              <table className="cmp-table" style={tableVars}>
                <colgroup>
                  <col className="cmp-col-label" />
                  {items.map((item) => (
                    <col key={`col-${item.slug}`} className="cmp-col-property" />
                  ))}
                  {!isMaxReached && <col className="cmp-col-add" />}
                </colgroup>
                <thead>
                  <tr>
                    <th scope="col" className="cmp-th-label">
                      <span className="cmp-features-title">Features</span>
                      <span className="cmp-count">
                        {items.length} of {max}
                      </span>
                    </th>
                    {items.map((item) => (
                      <th key={item.slug} scope="col" className="cmp-th-prop">
                        <div className="cmp-head-card">
                          <div className="cmp-head-media">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={item.image || FALLBACK_IMG}
                              alt={item.title}
                              className="cmp-head-img"
                              onClick={() => navigateTo(`/properties/${item.slug}`)}
                              onError={(e) => {
                                e.currentTarget.src = FALLBACK_IMG;
                              }}
                            />
                            <button
                              type="button"
                              onClick={() => removeCompare(item.slug)}
                              aria-label={`Remove ${item.title} from compare`}
                              className="cmp-remove"
                            >
                              ✕
                            </button>
                          </div>
                          <button
                            type="button"
                            className="cmp-head-name"
                            onClick={() => navigateTo(`/properties/${item.slug}`)}
                            title={item.title}
                          >
                            {item.title}
                          </button>
                        </div>
                      </th>
                    ))}
                    {!isMaxReached && (
                      <th scope="col" className="cmp-th-add">
                        <button
                          type="button"
                          onClick={() => navigateTo("/search")}
                          className="cmp-add"
                          aria-label="Add Property"
                        >
                          <span className="cmp-add-plus" aria-hidden="true">
                            +
                          </span>
                          <span>Add Property</span>
                        </button>
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {displayedRows.map((row, rowIdx) => (
                    <tr key={row.label} className={rowIdx % 2 === 1 ? "cmp-row-alt" : "cmp-row"}>
                      <th scope="row" className="cmp-td-label">
                        {row.label}
                      </th>
                      {items.map((item) => (
                        <td key={`${item.slug}-${row.label}`} className="cmp-td-value">
                          {row.getValue(item) || "-"}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Bottom Actions */}
            <div className="cmp-footer">
              {remaining > 0 && (
                <p className="cmp-hint">
                  Add {remaining} more {remaining === 1 ? "property" : "properties"} to compare features side-by-side.
                </p>
              )}

              <div className="cmp-footer-actions">
                {availableExtraRows.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowMore((prev) => !prev)}
                    className="cmp-btn cmp-btn-secondary"
                    aria-expanded={showMore}
                  >
                    {showMore ? "View Less" : "View More"}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => navigateTo(`/properties/${items[0].slug}`)}
                  className="cmp-btn cmp-btn-primary"
                >
                  View Details
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
