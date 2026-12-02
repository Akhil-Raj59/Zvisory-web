"use client";

import { useState } from "react";
import type { PropertyDetailsViewModel } from "@/lib/propertyDetailsMapper";
import { TurnstileWidget } from "@/components/common/TurnstileWidget";
import { CountryCodeSelect } from "@/components/common/CountryCodeSelect";
import { leadService } from "@/services/leadService";
import { useAutoCountryCode } from "@/lib/geo";
import { SectionHeading } from "../shared/SectionHeading";

interface EnquireFormProps {
  vm: PropertyDetailsViewModel;
}

const HK = 'var(--font-hk, "Hanken Grotesk"), system-ui, sans-serif';
const PJS = 'var(--font-pjs, "Plus Jakarta Sans"), system-ui, sans-serif';

export function EnquireForm({ vm }: EnquireFormProps) {
  const [name, setName] = useState("");
  const { countryCode, isoCode, setCountryCode } = useAutoCountryCode("+91");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const cleanPhone = phone.replace(/[^0-9]/g, "");
    if (cleanPhone.length < 6) {
      setError("Please enter a valid phone number.");
      return;
    }
    if (countryCode === "+91" && cleanPhone.length !== 10) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    setLoading(true);
    try {
      await leadService.submitLead({
        fullName: name.trim(),
        email: email.trim(),
        countryCode,
        phone: cleanPhone,
        message: `Enquired from Property Details page for ${vm.title}.`,
        formType: "property_sidebar",
        formLocation: "property_detail_sticky_rail",
        projectId: vm.id,
        projectName: vm.title,
        projectSlug: vm.slug,
        city: vm.city,
        developer: vm.developer,
        projectUrl: typeof window !== "undefined" ? window.location.href : "",
        turnstileToken,
      });

      setSubmitted(true);
      setName("");
      setPhone("");
      setEmail("");
      setTimeout(() => setSubmitted(false), 6000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Submission failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <aside
      id="enquiry-rail"
      className="pd-enquire-rail"
      style={{
        width: 408,
        display: "flex",
        flexDirection: "column",
        gap: 56,
        alignItems: "center",
        paddingTop: 64,
        position: "sticky",
        top: 90,
        alignSelf: "flex-start",
      }}
    >
      <div style={{ width: 369 }}>
        <SectionHeading>Enquire Now</SectionHeading>
      </div>

      <div
        style={{
          width: "100%",
          border: "1px solid var(--color-gold, #D3A479)",
          borderRadius: "var(--radius-card, 8px)",
          padding: 16,
          background: "var(--color-primary, #F8FFFB)",
          boxSizing: "border-box",
        }}
      >
        {submitted ? (
          <div style={{ padding: "24px 12px", textAlign: "center", fontFamily: HK, color: "var(--color-secondary, #124446)" }}>
            <p style={{ fontSize: 18, fontWeight: 600, margin: "0 0 8px" }}>Enquiry Received</p>
            <p style={{ fontSize: 14, color: "var(--color-tertiary, #557173)", margin: 0 }}>
              Our advisor for {vm.title} will contact you shortly.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 32 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {error && (
                <div style={{ fontFamily: HK, fontSize: 12, color: "#B91C1C", padding: "6px 10px", background: "#FEF2F2", borderRadius: 6 }}>
                  {error}
                </div>
              )}

              {/* Name */}
              <label
                style={{
                  border: "0.5px solid var(--color-gold, #D3A479)",
                  borderRadius: "var(--radius-card, 8px)",
                  padding: 12,
                  height: 49,
                  display: "flex",
                  gap: 8,
                  alignItems: "center",
                  boxSizing: "border-box",
                  background: "var(--color-primary, #F8FFFB)",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/property-details/icons/person_24dp_124446_FILL0_wght400_GRAD0_opsz24-1--14-1569-8dcce254.svg" alt="" width={24} height={24} />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Name"
                  style={{
                    flex: 1,
                    border: "none",
                    outline: "none",
                    background: "transparent",
                    fontFamily: HK,
                    fontSize: 12,
                    color: "var(--color-secondary, #124446)",
                  }}
                />
              </label>

              {/* Phone */}
              <div
                style={{
                  border: "0.5px solid var(--color-gold, #D3A479)",
                  borderRadius: "var(--radius-card, 8px)",
                  padding: "6px 12px",
                  height: 49,
                  display: "flex",
                  gap: 8,
                  alignItems: "center",
                  boxSizing: "border-box",
                  background: "var(--color-primary, #F8FFFB)",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/property-details/icons/call_24dp_124446_FILL0_wght400_GRAD0_opsz24-1--14-1573-7c39f491.svg" alt="" width={24} height={24} />
                <CountryCodeSelect
                  value={countryCode}
                  isoCode={isoCode}
                  onChange={setCountryCode}
                  disabled={loading}
                />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone"
                  style={{
                    flex: 1,
                    border: "none",
                    outline: "none",
                    background: "transparent",
                    fontFamily: HK,
                    fontSize: 12,
                    color: "var(--color-secondary, #124446)",
                    minWidth: 0,
                  }}
                />
              </div>

              {/* Email */}
              <label
                style={{
                  border: "0.5px solid var(--color-gold, #D3A479)",
                  borderRadius: "var(--radius-card, 8px)",
                  padding: 12,
                  height: 49,
                  display: "flex",
                  gap: 8,
                  alignItems: "center",
                  boxSizing: "border-box",
                  background: "var(--color-primary, #F8FFFB)",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/property-details/icons/mail_24dp_124446_FILL0_wght400_GRAD0_opsz24-1--14-1577-33030814.svg" alt="" width={24} height={24} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e-mail"
                  style={{
                    flex: 1,
                    border: "none",
                    outline: "none",
                    background: "transparent",
                    fontFamily: HK,
                    fontSize: 12,
                    color: "var(--color-secondary, #124446)",
                  }}
                />
              </label>

              <TurnstileWidget onVerify={setTurnstileToken} />
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                background: "var(--color-gold, #D3A479)",
                border: "1px solid var(--color-primary, #F8FFFB)",
                borderRadius: "var(--radius-btn, 6px)",
                padding: "12px 16px",
                fontFamily: PJS,
                fontSize: 20,
                fontWeight: 400,
                lineHeight: "26px",
                color: "var(--color-primary, #F8FFFB)",
                textAlign: "center",
                width: "100%",
                cursor: loading ? "not-allowed" : "pointer",
                opacity: loading ? 0.7 : 1,
                boxSizing: "border-box",
              }}
            >
              {loading ? "Submitting..." : "Enquire Now"}
            </button>
          </form>
        )}
      </div>
    </aside>
  );
}
