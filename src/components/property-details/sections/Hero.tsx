"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { PropertyDetailsViewModel } from "@/lib/propertyDetailsMapper";
import type { ProjectSnapshot } from "@/lib/storage";
import { DetailItem } from "../shared/DetailItem";
import { PaymentPlanPopover } from "../shared/PaymentPlanPopover";
import { HeroGallery } from "./HeroGallery";
import { useSavedProperties } from "@/hooks/useSavedProperties";
import { useCompareProperties } from "@/hooks/useCompareProperties";

interface HeroProps {
  vm: PropertyDetailsViewModel;
  onEnquireClick: () => void;
}

const HK = 'var(--font-hk, "Hanken Grotesk"), system-ui, sans-serif';
const PJS = 'var(--font-pjs, "Plus Jakarta Sans"), system-ui, sans-serif';

function slugify(text: string): string {
  return text.toLowerCase().trim().replace(/\s+/g, "-").replace(/[^\w-]+/g, "").replace(/--+/g, "-");
}

export function Hero({ vm, onEnquireClick }: HeroProps) {
  const [copied, setCopied] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);

  const { isSaved, toggleSaved } = useSavedProperties();
  const { isCompared, toggleCompare } = useCompareProperties();

  const snapshot = useMemo<ProjectSnapshot>(
    () => ({
      id: vm.id || vm.slug,
      slug: vm.slug,
      title: vm.title,
      image: vm.galleryImages[0] || "",
      developer: vm.developer || "-",
      locality: vm.address || vm.microMarket || vm.city || "-",
      city: vm.city || "",
      price: vm.startingPrice || "-",
      area: vm.carpetArea || "-",
      status: vm.launchStatus || "-",
      config: vm.configuration || "-",
      possession: vm.possession || "-",
      amenities: vm.amenities.map((a) => a.name).filter(Boolean),
      propertyType: vm.propertyType || "-",
      reraNumber: vm.reraNumber || "",
      totalUnits: vm.totalUnits || "",
      landArea: vm.landArea || "",
    }),
    [vm]
  );

  const bookmarked = isSaved(vm.slug);
  const compared = isCompared(vm.slug);

  const cleanPhone = (vm.contactPhone || "+919999999999").replace(/[^\d+]/g, "");
  const waDigits = cleanPhone.replace(/^\+/, "");
  const waUrl = `https://wa.me/${waDigits}?text=${encodeURIComponent(`Hi, I am interested in ${vm.title} (${vm.address}). Please share details.`)}`;

  const handleShare = async () => {
    const shareUrl = typeof window !== "undefined" ? window.location.href : "";
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: vm.title, url: shareUrl });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <section className="pd-hero-section" style={{ width: "100%", background: "var(--color-primary, #F8FFFB)", boxSizing: "border-box" }}>
      <div
        className="pd-hero-container"
        style={{
          maxWidth: 1440,
          margin: "0 auto",
          padding: "56px 120px 80px",
          display: "flex",
          gap: 56,
          alignItems: "flex-start",
          boxSizing: "border-box",
        }}
      >
        <HeroGallery title={vm.title} images={vm.galleryImages} />

        {/* Right Info Column: 572px */}
        <div className="pd-hero-info" style={{ width: 572, flexShrink: 0, display: "flex", flexDirection: "column", gap: 4 }}>
          <div className="pd-hero-title-row" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%", gap: 8 }}>
            <h1 className="pd-hero-title" style={{ margin: 0, fontFamily: PJS, fontSize: 32, fontWeight: 600, lineHeight: "40px", color: "var(--color-secondary, #124446)" }}>
              {vm.title}
            </h1>
            {/* Mobile-only Bookmark & Share beside title */}
            <div className="pd-hero-mobile-icons" style={{ display: "none", alignItems: "center", flexShrink: 0 }}>
              <button type="button" onClick={() => toggleSaved(snapshot)} aria-label={bookmarked ? "Remove Bookmark" : "Bookmark Property"} style={{ width: 24, height: 24, padding: 0, border: "none", background: "transparent", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg width="20" height="22" viewBox="0 0 26 35" fill={bookmarked ? "#124446" : "none"}>
                  <path d="M1.85 1.85H24.15V31.9L13 26.85L1.85 31.9V1.85Z" stroke="#124446" strokeWidth="3.2" strokeLinejoin="round" />
                </svg>
              </button>
              <button type="button" onClick={handleShare} aria-label="Share Property" style={{ width: 24, height: 24, padding: 0, border: "none", background: "transparent", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/property-details/mobile/icon-share.svg" alt="Share" width={24} height={24} />
              </button>
            </div>
          </div>

          <div className="pd-hero-price-row" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0" }}>
            <span className="pd-hero-price" style={{ fontFamily: PJS, fontSize: 32, fontWeight: 600, lineHeight: "40px", color: "var(--color-gold, #D3A479)" }}>
              {vm.startingPrice}
            </span>
            {vm.launchStatus && (
              <span className="pd-hero-badge" style={{ position: "relative", height: 33, padding: "6px 10px", color: "var(--color-white, #FFFFFF)", fontFamily: HK, fontSize: 16, fontWeight: 400, lineHeight: "21px", display: "inline-flex", alignItems: "center", justifyContent: "center", zIndex: 1, whiteSpace: "nowrap", boxSizing: "border-box" }}>
                <span aria-hidden="true" style={{ position: "absolute", inset: 0, background: "var(--color-secondary, #124446)", borderRadius: "var(--radius-card, 8px)", filter: "blur(2px)", zIndex: -1 }} />
                {vm.launchStatus}
              </span>
            )}
          </div>

          {vm.reraNumber && (
            <div className="pd-hero-rera" style={{ display: "flex", alignItems: "center", gap: 3, padding: "0 5px", fontFamily: HK, fontSize: 12, fontWeight: 400, lineHeight: "15px", color: "var(--color-tertiary, #557173)" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/property-details/icons/Vector--14-68.svg" alt="RERA" width={11} height={14} style={{ width: 11, height: 14, flexShrink: 0 }} />
              <span>RERA No : {vm.reraNumber}</span>
            </div>
          )}

          {/* Details Stack + 2-Col Desktop / Single-Col Mobile Grid */}
          <div className="pd-hero-details-wrap" style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 4 }}>
            <DetailItem iconSrc="/property-details/icons/my_location_24dp_124446_FILL0_wght400_GRAD0_opsz24-1--14-74-79cc674f.svg" value={vm.address} label="Address" />
            <Link href={`/developers/${slugify(vm.developer)}`} style={{ textDecoration: "none" }}>
              <DetailItem iconSrc="/property-details/icons/construction_24dp_124446_FILL0_wght400_GRAD0_opsz24-2--14-80-ebe6a6d1.svg" value={`By ${vm.developer}`} label="Developer" />
            </Link>

            <div className="pd-hero-facts-grid" style={{ display: "grid", gridTemplateColumns: "390px 1fr", columnGap: 15, rowGap: 12 }}>
              <DetailItem className="pd-fact-land" iconSrc="/property-details/icons/crop_free_24dp_124446_FILL0_wght400_GRAD0_opsz24-2--14-100-bbdefc28.svg" value={vm.landArea || "On Request"} label="Land Area" />
              <DetailItem className="pd-fact-units" iconSrc="/property-details/icons/apartment_24dp_124446_FILL0_wght400_GRAD0_opsz24-1--14-1260-daf52ee2.svg" value={vm.totalUnits || "On Request"} label="No. of units" />
              <DetailItem className="pd-fact-carpet" iconSrc="/property-details/icons/square_foot_24dp_124446_FILL0_wght400_GRAD0_opsz24-1--14-1246-d62167d1.svg" value={vm.carpetArea || "On Request"} label="Carpet Area" />
              <DetailItem className="pd-fact-config" iconSrc="/property-details/icons/Frame-345--14-1266-7c5a519d.svg" value={vm.configuration || "On Request"} label="Configuration" />
              <div className="pd-fact-payment" style={{ position: "relative" }}>
                <button type="button" onClick={() => setPaymentOpen((v) => !v)} style={{ background: "transparent", border: "none", padding: 0, cursor: "pointer", textAlign: "left", width: "100%" }}>
                  <DetailItem
                    iconSrc="/property-details/icons/credit_card_24dp_124446_FILL0_wght400_GRAD0_opsz24-1--14-1252-4de74b21.svg"
                    value={vm.paymentPlan || "Flexible Plan"}
                    label="Payment Plan"
                    trailing={
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src="/property-details/mobile/icon-payment-plan-arrow.svg" alt="" width={22} height={20} style={{ transform: paymentOpen ? "rotate(180deg)" : "none", transition: "transform 0.2s" }} />
                    }
                  />
                </button>
                {paymentOpen && vm.paymentPlan && <PaymentPlanPopover planText={vm.paymentPlan} />}
              </div>
              <DetailItem className="pd-fact-possession" iconSrc="/property-details/icons/calendar_month_24dp_124446_FILL0_wght400_GRAD0_opsz24-1--14-1272-5dc8c36a.svg" value={vm.possession || vm.launchStatus || "On Request"} label="Possession" />
            </div>
          </div>

          {/* CTA Row: Desktop vs Mobile */}
          <div className="pd-hero-cta" style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 16, height: 43 }}>
            <a href={waUrl} target="_blank" rel="noopener noreferrer" className="pd-hero-btn-text" style={{ flex: 1, minWidth: 104, height: 43, display: "flex", gap: 10, alignItems: "center", justifyContent: "center", padding: "10px 16px", borderRadius: "var(--radius-card, 8px)", background: "var(--color-secondary, #124446)", color: "var(--color-primary, #F8FFFB)", fontFamily: HK, fontSize: 16, fontWeight: 400, textDecoration: "none", whiteSpace: "nowrap", boxSizing: "border-box" }}>
              <svg width="16" height="16" viewBox="0 0 21 20" fill="#F8FFFB"><path d="M10.5 0C4.7 0 0 4.5 0 10c0 1.8.5 3.6 1.4 5.1L0 20l5.1-1.3c1.5.8 3.2 1.3 5.4 1.3 5.8 0 10.5-4.5 10.5-10S16.3 0 10.5 0zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.3-.5.1-1 .1-1.7-.1-.4-.1-1-.3-1.7-.7-3-1.3-4.9-4.3-5-4.5-.1-.2-1.2-1.6-1.2-3 0-1.4.7-2.1 1-2.4.3-.3.6-.4.8-.4h.6c.2 0 .4 0 .6.5.2.5.8 1.9.9 2.1.1.2.1.4 0 .6-.1.2-.2.3-.3.5-.2.2-.3.4-.5.5-.2.2-.3.3-.1.7.2.4.8 1.4 1.8 2.2 1.2 1.1 2.2 1.4 2.6 1.6.3.2.5.1.7-.1.2-.2.9-1 1.1-1.4.2-.3.5-.3.8-.2.3.1 2 .9 2.3 1.1.3.2.6.2.7.4.1.2.1 1-.1 1.6z" /></svg>
              Text
            </a>
            <button type="button" onClick={onEnquireClick} className="pd-hero-btn-enquire" style={{ display: "none", flex: 1, height: 32, alignItems: "center", justifyContent: "center", padding: "8px 10px", borderRadius: "var(--radius-card, 8px)", background: "var(--color-secondary, #124446)", color: "var(--color-primary, #F8FFFB)", fontFamily: HK, fontSize: 12, fontWeight: 600, border: "none", cursor: "pointer", whiteSpace: "nowrap", boxSizing: "border-box" }}>
              Enquire Now
            </button>
            <div className="pd-hero-call-wrap" style={{ flex: 1, display: "flex" }}>
              <a href={`tel:${cleanPhone}`} className="pd-hero-btn-call" style={{ flex: 1, minWidth: 104, height: 43, display: "flex", gap: 10, alignItems: "center", justifyContent: "center", padding: "10px 16px", borderRadius: "var(--radius-card, 8px)", background: "var(--color-secondary, #124446)", color: "var(--color-primary, #F8FFFB)", fontFamily: HK, fontSize: 16, fontWeight: 400, textDecoration: "none", whiteSpace: "nowrap", boxSizing: "border-box" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/property-details/icons/call_24dp_124446_FILL0_wght400_GRAD0_opsz24-1-1--14-1283-4f9ce114.svg" alt="" width={16} height={16} />
                Call
              </a>
            </div>
            <button type="button" onClick={() => toggleCompare(snapshot)} className="pd-hero-btn-compare" style={{ flex: 1, minWidth: 104, height: 43, display: "flex", gap: 8, alignItems: "center", justifyContent: "center", padding: "9px 12px", border: "1px solid var(--color-secondary, #124446)", borderRadius: "var(--radius-card, 8px)", color: "var(--color-secondary, #124446)", background: "var(--color-primary, #F8FFFB)", fontFamily: HK, fontSize: 16, fontWeight: 400, cursor: "pointer", whiteSpace: "nowrap", boxSizing: "border-box" }}>
              <span className="pd-hero-cmp-box" style={{ width: 16, height: 16, border: "1px solid var(--color-secondary, #124446)", borderRadius: "var(--radius-chip, 4px)", background: compared ? "var(--color-secondary, #124446)" : "transparent", color: "#FFFFFF", fontSize: 11, display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                {compared ? "✓" : ""}
              </span>
              Compare
            </button>
            <div className="pd-hero-desktop-icons" style={{ display: "flex", gap: 6, alignItems: "center" }}>
              <button type="button" onClick={() => toggleSaved(snapshot)} aria-label={bookmarked ? "Remove Bookmark" : "Bookmark Property"} style={{ width: 44, height: 41, padding: 0, border: "none", background: "transparent", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg width="26" height="35" viewBox="0 0 26 35" fill={bookmarked ? "#124446" : "none"}><path d="M1.85 1.85H24.15V31.9L13 26.85L1.85 31.9V1.85Z" stroke="#124446" strokeWidth="3.2" strokeLinejoin="round" /></svg>
              </button>
              <button type="button" onClick={handleShare} aria-label="Share Property" title={copied ? "Link copied!" : "Share"} style={{ width: 44, height: 43, padding: 0, border: "none", background: "transparent", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/property-details/icons/Vector--14-1293.svg" alt="Share" width={26} height={28} />
                {copied && <span style={{ position: "absolute", top: -28, right: 0, background: "#124446", color: "#F8FFFB", fontSize: 11, padding: "3px 8px", borderRadius: 4, whiteSpace: "nowrap" }}>Copied!</span>}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
