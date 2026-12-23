"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ComparePropertiesModal } from "@/components/modals/ComparePropertiesModal";
import { useCompareProperties } from "@/hooks/useCompareProperties";

const HK = '"Hanken Grotesk", system-ui, sans-serif';
const DISMISSED_KEY = "zvisory_compare_bar_dismissed";

function readDismissedSlugs(): string[] | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(DISMISSED_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : null;
  } catch {
    return null;
  }
}

function writeDismissedSlugs(slugs: string[] | null) {
  if (typeof window === "undefined") return;
  try {
    if (slugs === null) {
      sessionStorage.removeItem(DISMISSED_KEY);
    } else {
      sessionStorage.setItem(DISMISSED_KEY, JSON.stringify(slugs));
    }
  } catch {
    // Ignore storage errors.
  }
}

export function CompareFloatBar() {
  const pathname = usePathname();
  const { items, count: compareCount, max: maxCompare } = useCompareProperties();
  const [compareModalOpen, setCompareModalOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [dismissedSlugs, setDismissedSlugs] = useState<string[] | null>(null);

  const currentSlugs = items.map((item) => item.slug || item.id).filter(Boolean);
  const slugsKey = currentSlugs.join("|");

  // Read the dismissal saved from earlier navigations in this browser tab.
  useEffect(() => {
    setDismissedSlugs(readDismissedSlugs());
    setHydrated(true);
  }, []);

  // Show the bar again when another property is added or the compare state is reset.
  useEffect(() => {
    if (!hydrated) return;
    if (compareCount === 0) {
      if (dismissedSlugs !== null) {
        setDismissedSlugs(null);
        writeDismissedSlugs(null);
      }
      return;
    }
    if (dismissedSlugs !== null) {
      const hasNewProperty = currentSlugs.some((slug) => !dismissedSlugs.includes(slug));
      if (hasNewProperty) {
        setDismissedSlugs(null);
        writeDismissedSlugs(null);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, compareCount, slugsKey, dismissedSlugs]);

  const isAdminRoute = Boolean(pathname && pathname.startsWith("/admin"));
  const isDismissed =
    dismissedSlugs !== null &&
    currentSlugs.length > 0 &&
    currentSlugs.every((slug) => dismissedSlugs.includes(slug));
  const showBar = hydrated && !isAdminRoute && compareCount > 0 && !isDismissed;

  const handleDismiss = () => {
    const snapshot = [...currentSlugs];
    setDismissedSlugs(snapshot);
    writeDismissedSlugs(snapshot);
    setCompareModalOpen(false);
  };

  return (
    <>
      {showBar && (
        <>
          <style>{`
            .compare-float-bar {
              position: fixed;
              bottom: 24px;
              left: 24px;
              z-index: 45;
              display: flex;
              align-items: center;
              justify-content: center;
              gap: 12px;
              padding: 8px 10px 8px 18px;
              background: #124446;
              color: #F8FFFB;
              border-radius: 9999px;
              box-shadow: 0 8px 24px rgba(18, 68, 70, 0.35);
              max-width: calc(100vw - 32px);
              box-sizing: border-box;
            }
            .compare-float-text {
              display: inline-flex;
              align-items: center;
              font: 600 13px/18px ${HK};
              white-space: nowrap;
            }
            .compare-float-btn {
              display: inline-flex;
              align-items: center;
              justify-content: center;
              height: 38px;
              padding: 0 16px;
              background: #D3A479;
              color: #124446;
              border: none;
              border-radius: 9999px;
              font: 700 12px/1 ${HK};
              letter-spacing: 0.02em;
              text-transform: uppercase;
              white-space: nowrap;
              cursor: pointer;
              flex-shrink: 0;
              transition: background 150ms ease;
            }
            .compare-float-btn:hover { background: #c29367; }
            .compare-float-close {
              display: inline-flex;
              align-items: center;
              justify-content: center;
              width: 32px;
              height: 32px;
              padding: 0;
              background: rgba(248, 255, 251, 0.12);
              color: #F8FFFB;
              border: 1px solid rgba(248, 255, 251, 0.35);
              border-radius: 9999px;
              cursor: pointer;
              flex-shrink: 0;
              transition: background 150ms ease, border-color 150ms ease;
            }
            .compare-float-close:hover {
              background: rgba(248, 255, 251, 0.24);
              border-color: #D3A479;
            }
            .compare-float-close:focus-visible {
              outline: 2px solid #D3A479;
              outline-offset: 2px;
            }
            @media (max-width: 480px) {
              .compare-float-bar {
                left: 12px;
                right: 12px;
                bottom: calc(12px + env(safe-area-inset-bottom, 0px));
                max-width: none;
                justify-content: space-between;
                gap: 8px;
                padding: 8px 8px 8px 14px;
              }
              .compare-float-text {
                font-size: 12px;
                overflow: hidden;
                text-overflow: ellipsis;
                min-width: 0;
              }
              .compare-float-btn {
                height: 36px;
                padding: 0 14px;
                font-size: 11px;
              }
              .compare-float-close {
                width: 30px;
                height: 30px;
              }
            }
          `}</style>
          <div className="compare-float-bar" role="region" aria-label="Compare selected properties">
            <span className="compare-float-text">
              Comparing {compareCount}/{maxCompare} properties
            </span>
            <button
              type="button"
              className="compare-float-btn"
              onClick={() => setCompareModalOpen(true)}
            >
              Compare Now →
            </button>
            <button
              type="button"
              className="compare-float-close"
              onClick={handleDismiss}
              aria-label="Close compare bar"
              title="Close compare bar"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                <path d="M6 6L18 18M18 6L6 18" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </>
      )}

      <ComparePropertiesModal isOpen={compareModalOpen} onClose={() => setCompareModalOpen(false)} />
    </>
  );
}
