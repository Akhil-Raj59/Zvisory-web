"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/common/Modal";
import { ZvisoryLoader } from "@/components/common/ZvisoryLoader";
import { useSavedProperties } from "@/hooks/useSavedProperties";

interface SavedPropertiesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const FALLBACK_IMG = "/figma-assets/Browse City/Project image.avif";
const HK = 'var(--font-hk, "Hanken Grotesk"), system-ui, sans-serif';
const PJS = 'var(--font-pjs, "Plus Jakarta Sans"), system-ui, sans-serif';

export function SavedPropertiesModal({ isOpen, onClose }: SavedPropertiesModalProps) {
  const router = useRouter();
  const { items, refreshing, removeSaved, refreshSaved } = useSavedProperties();
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    Promise.resolve().then(() => {
      if (active) {
        setShowAll(false);
        void refreshSaved();
      }
    });
    return () => {
      active = false;
    };
  }, [isOpen, refreshSaved]);

  const visibleItems = showAll ? items : items.slice(0, 3);
  const canExpand = items.length > 3 && !showAll;

  const navigateTo = (href: string) => {
    onClose();
    router.push(href);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth={583} ariaLabelledBy="saved-modal-title">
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
            <svg
              width={44}
              height={44}
              viewBox="0 0 24 24"
              fill="none"
              stroke="#124446"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              style={{ flexShrink: 0 }}
            >
              <path d="M5 3h14a1 1 0 0 1 1 1v17l-8-4-8 4V4a1 1 0 0 1 1-1z" />
            </svg>
            <div style={{ minWidth: 0 }}>
              <h2
                id="saved-modal-title"
                style={{
                  margin: 0,
                  fontFamily: PJS,
                  fontWeight: 600,
                  fontSize: "clamp(22px, 4.5vw, 32px)",
                  lineHeight: 1.25,
                  color: "#124446",
                }}
              >
                Saved Properties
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
                Properties you have saved for future reference
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Saved Properties modal"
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
          <ZvisoryLoader variant="inline" minHeight={200} message="Refreshing saved properties..." />
        ) : items.length === 0 ? (
          /* Empty state (spec 02) */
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
            <div style={{ position: "relative", width: 208, height: 188, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {/* Soft organic blob */}
              <svg width={208} height={188} viewBox="0 0 208 188" fill="none" aria-hidden="true" style={{ position: "absolute", inset: 0 }}>
                <path
                  d="M42.5 28.4C69.8 6.8 119.2 4.2 153.4 24.8C187.6 45.4 202.8 89.2 188.2 126.4C173.6 163.6 129.2 184.2 85.4 180.6C41.6 177 -1.6 149.2 3.2 108.4C8 67.6 15.2 50 42.5 28.4Z"
                  fill="var(--color-blob-bg, rgba(85, 113, 115, 0.26))"
                />
              </svg>
              {/* Mini wireframe card */}
              <div
                style={{
                  position: "relative",
                  zIndex: 1,
                  background: "#FFFFFF",
                  border: "1px solid #124446",
                  borderRadius: 10,
                  padding: 14,
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                }}
              >
                <div style={{ width: 88, height: 60, borderRadius: 8, background: "rgba(18, 68, 70, 0.26)" }} />
                <div style={{ width: 88, height: 11, borderRadius: 8, background: "rgba(18, 68, 70, 0.26)" }} />
                <div style={{ width: 67, height: 6, borderRadius: 8, background: "rgba(18, 68, 70, 0.26)" }} />
                <div style={{ width: 76, height: 7, borderRadius: 8, background: "rgba(18, 68, 70, 0.26)" }} />
                {/* Overlapping bookmark badge */}
                <div
                  style={{
                    position: "absolute",
                    right: -14,
                    top: "42%",
                    width: 30,
                    height: 30,
                    borderRadius: "50%",
                    background: "#124446",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <svg width={14} height={14} viewBox="0 0 24 24" fill="#FFFFFF" aria-hidden="true">
                    <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-3.5L5 21V4a1 1 0 0 1 1-1z" />
                  </svg>
                </div>
              </div>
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
                No Saved Properties Yet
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
                Save properties you want to revisit later. They&apos;ll appear here for quick access.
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
          /* List state (spec 01) */
          <div style={{ display: "flex", flexDirection: "column", gap: 24, width: "100%" }}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 16,
                maxHeight: showAll && items.length > 3 ? "55vh" : undefined,
                overflowY: showAll && items.length > 3 ? "auto" : undefined,
                paddingRight: showAll && items.length > 3 ? 4 : 0,
              }}
            >
              {visibleItems.map((item) => (
                <div
                  key={item.slug}
                  role="button"
                  tabIndex={0}
                  onClick={() => navigateTo(`/properties/${item.slug}`)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      navigateTo(`/properties/${item.slug}`);
                    }
                  }}
                  className="saved-item-card"
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    padding: 16,
                    gap: 16,
                    border: "1px solid #D3A479",
                    borderRadius: 4,
                    background: "#FFFFFF",
                    cursor: "pointer",
                    boxSizing: "border-box",
                  }}
                >
                  {/* Thumbnail with bottom-right status badge */}
                  <div
                    style={{
                      position: "relative",
                      width: 160,
                      height: 115,
                      borderRadius: 4,
                      overflow: "hidden",
                      flexShrink: 0,
                      background: "#E6EFEF",
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.image || FALLBACK_IMG}
                      alt={item.title}
                      style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_IMG;
                      }}
                    />
                    {item.status && item.status !== "-" && (
                      <span
                        style={{
                          position: "absolute",
                          bottom: 0,
                          right: 0,
                          background: "#FFFFFF",
                          padding: "2px 6px",
                          borderRadius: "4px 0 4px 0",
                          fontFamily: HK,
                          fontSize: 12,
                          lineHeight: "16px",
                          color: "#124446",
                          maxWidth: 130,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {item.status}
                      </span>
                    )}
                  </div>

                  {/* Right Details Column */}
                  <div
                    style={{
                      flex: "1 1 220px",
                      minWidth: 0,
                      display: "flex",
                      flexDirection: "column",
                      gap: 4,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8 }}>
                      <span
                        style={{
                          fontFamily: HK,
                          fontWeight: 600,
                          fontSize: 16,
                          lineHeight: "21px",
                          color: "#124446",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {item.title}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeSaved(item.slug);
                        }}
                        aria-label={`Remove ${item.title} from Saved Properties`}
                        style={{
                          background: "transparent",
                          border: "none",
                          color: "#557173",
                          cursor: "pointer",
                          padding: "0 4px",
                          fontSize: 16,
                          lineHeight: 1,
                          flexShrink: 0,
                        }}
                      >
                        ✕
                      </button>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: 6, fontFamily: HK, fontSize: 12, lineHeight: "16px", color: "#557173" }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src="/figma-assets/Browse City/devIcon.svg" alt="" width={14} height={14} style={{ width: 14, height: 14, flexShrink: 0 }} />
                      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        By {item.developer || "-"}
                      </span>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: 6, fontFamily: HK, fontSize: 12, lineHeight: "16px", color: "#557173" }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src="/figma-assets/Browse City/myLocationIcon.svg" alt="" width={14} height={14} style={{ width: 14, height: 14, flexShrink: 0 }} />
                      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {item.locality || "-"}
                      </span>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: 6, fontFamily: HK, fontSize: 12, lineHeight: "16px", color: "#557173" }}>
                      <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="#557173" strokeWidth="2" aria-hidden="true" style={{ flexShrink: 0 }}>
                        <path d="M3 21h18L3 3v18z" />
                      </svg>
                      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {item.area || "-"}
                      </span>
                    </div>

                    <div style={{ marginTop: 4 }}>
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          padding: "4px 8px",
                          background: "var(--color-chip-bg, rgba(18, 68, 70, 0.26))",
                          borderRadius: 4,
                          fontFamily: HK,
                          fontWeight: 600,
                          fontSize: 16,
                          lineHeight: "21px",
                          color: "#124446",
                        }}
                      >
                        {item.price || "-"}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {canExpand && (
              <div style={{ display: "flex", justifyContent: "center" }}>
                <button
                  type="button"
                  onClick={() => setShowAll(true)}
                  style={{
                    width: 263,
                    maxWidth: "100%",
                    height: 44,
                    padding: "10px 20px",
                    background: "#124446",
                    border: "1px solid #D3A479",
                    borderRadius: 6,
                    fontFamily: HK,
                    fontSize: 16,
                    fontWeight: 400,
                    lineHeight: "21px",
                    color: "#F8FFFB",
                    cursor: "pointer",
                  }}
                >
                  View all ({items.length})
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
