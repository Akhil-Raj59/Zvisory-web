"use client";

import { useState } from "react";
import { CountryCodeSelect } from "@/components/common/CountryCodeSelect";
import { TurnstileWidget } from "@/components/common/TurnstileWidget";
import { leadService } from "@/services/leadService";
import { useAutoCountryCode } from "@/lib/geo";

export interface ContactModalProjectContext {
  projectId?: string;
  projectName?: string;
  projectSlug?: string;
  city?: string;
  developer?: string;
  projectUrl?: string;
  formType?: string;
  formLocation?: string;
}

interface ContactModalProps {
  onClose: () => void;
  projectContext?: ContactModalProjectContext;
}

const CITY_OPTIONS = [
  "Gurugram",
  "New Delhi",
  "Noida",
  "Mumbai",
  "Bengaluru",
  "Hyderabad",
  "Pune",
  "Other",
];

export function ContactModal({ onClose, projectContext }: ContactModalProps) {
  const [name, setName] = useState("");
  const { countryCode, isoCode, setCountryCode } = useAutoCountryCode("+91");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState(projectContext?.city || "");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    // Validation
    const cleanPhone = phone.replace(/[^0-9]/g, "");
    if (cleanPhone.length < 6) {
      setError("Please enter a valid phone number.");
      return;
    }
    if (countryCode === "+91" && cleanPhone.length !== 10) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }
    if (!agreedToTerms) {
      setError("Please agree to the Terms & Conditions and Privacy Policy.");
      return;
    }

    setLoading(true);

    try {
      await leadService.submitLead({
        fullName: name,
        email: email.trim(),
        countryCode,
        phone: cleanPhone,
        message: message.trim(),

        formType:
          projectContext?.formType ||
          (projectContext?.projectName ? "property_modal" : "header_contact_modal"),
        formLocation:
          projectContext?.formLocation ||
          (projectContext?.projectName ? "property_detail" : "header_navigation"),
        projectId: projectContext?.projectId || null,
        projectName: projectContext?.projectName || "",
        projectSlug: projectContext?.projectSlug || "",
        city: city || projectContext?.city || "",
        developer: projectContext?.developer || "",
        projectUrl:
          projectContext?.projectUrl ||
          (typeof window !== "undefined" ? window.location.href : ""),

        turnstileToken,
      });

      setSubmitted(true);
      setTimeout(() => {
        onClose();
      }, 3500);
    } catch (err: unknown) {
      const errMessage =
        err instanceof Error ? err.message : "Submission failed. Please try again.";
      setError(errMessage);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in"
      style={{ fontFamily: "'Hanken Grotesk', sans-serif" }}
    >
      <div
        className="relative w-full max-w-[528px] bg-white rounded-[20px] border border-[#D3A479] p-6 flex flex-col gap-6 max-h-[92vh] overflow-y-auto"
        style={{ boxShadow: "0px 16px 40px rgba(0, 0, 0, 0.14902)" }}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 w-8 h-8 rounded-full hover:bg-[#124446]/10 flex items-center justify-center text-[#124446] transition-colors cursor-pointer"
          aria-label="Close dialog"
        >
          ✕
        </button>

        {/* Modal Header */}
        <div className="flex flex-col items-start gap-2 pr-8 shrink-0">
          <h3
            className="text-[32px] leading-[40px] font-semibold text-[#124446]"
            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
          >
            Enquire Now
          </h3>
          <p className="text-[12px] leading-[16px] font-normal text-[#557173]">
            {projectContext?.projectName
              ? `Enquiring for ${projectContext.projectName} — share a few details and our team will get back to you shortly.`
              : "Share a few details and our team will get back to you shortly."}
          </p>
        </div>

        {/* Modal Content */}
        {submitted ? (
          <div className="py-8 text-center space-y-3">
            <div className="w-14 h-14 rounded-full bg-[#124446]/10 text-[#124446] mx-auto flex items-center justify-center text-3xl font-bold">
              ✓
            </div>
            <h4
              className="text-xl font-semibold text-[#124446]"
              style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
            >
              Enquiry Submitted!
            </h4>
            <p className="text-[14px] text-[#557173] max-w-sm mx-auto">
              Thank you, <strong className="text-[#124446]">{name}</strong>. Our team will
              contact you at{" "}
              <strong className="text-[#124446]">
                {countryCode} {phone}
              </strong>{" "}
              shortly.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {error && (
              <div className="p-3 rounded-[10px] bg-rose-50 border border-rose-200 text-rose-700 text-[12px] font-medium">
                {error}
              </div>
            )}

            {/* Full Name */}
            <div className="flex flex-col items-start gap-2">
              <label
                htmlFor="enquiry-full-name"
                className="text-[16px] leading-[21px] font-semibold text-[#124446]"
              >
                Full name
              </label>
              <input
                id="enquiry-full-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full h-[52px] px-4 rounded-[10px] border border-[#D3A479] bg-white text-[16px] leading-[21px] font-normal text-[#124446] placeholder:text-[#557173] focus:outline-none focus:ring-2 focus:ring-[#D3A479]/40"
              />
            </div>

            {/* Phone Number + City Row */}
            <div className="grid grid-cols-1 sm:grid-cols-[1.22fr_1fr] gap-4 sm:gap-[40px] items-start">
              {/* Phone Number */}
              <div className="flex flex-col items-start gap-2 min-w-0">
                <label
                  htmlFor="enquiry-phone"
                  className="text-[16px] leading-[21px] font-semibold text-[#124446]"
                >
                  Phone number
                </label>
                <div className="w-full h-[52px] rounded-[10px] border border-[#D3A479] bg-white flex items-center px-3 gap-2 focus-within:ring-2 focus-within:ring-[#D3A479]/40">
                  <div className="shrink-0">
                    <CountryCodeSelect
                      value={countryCode}
                      isoCode={isoCode}
                      onChange={setCountryCode}
                      disabled={loading}
                    />
                  </div>
                  <input
                    id="enquiry-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Enter your phone number"
                    className="w-full min-w-0 bg-transparent text-[16px] leading-[21px] font-normal text-[#124446] placeholder:text-[#557173] focus:outline-none"
                  />
                </div>
              </div>

              {/* City */}
              <div className="flex flex-col items-start gap-2 min-w-0">
                <label
                  htmlFor="enquiry-city"
                  className="text-[16px] leading-[21px] font-semibold text-[#124446]"
                >
                  City
                </label>
                <div className="relative w-full h-[52px]">
                  <select
                    id="enquiry-city"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className={`w-full h-[52px] appearance-none pl-4 pr-9 rounded-[10px] border border-[#D3A479] bg-white text-[16px] leading-[21px] font-normal focus:outline-none focus:ring-2 focus:ring-[#D3A479]/40 cursor-pointer ${
                      city ? "text-[#124446]" : "text-[#557173]"
                    }`}
                  >
                    <option value="" disabled>
                      Select your city
                    </option>
                    {CITY_OPTIONS.map((cityOption) => (
                      <option
                        key={cityOption}
                        value={cityOption}
                        className="text-[#124446] bg-white"
                      >
                        {cityOption}
                      </option>
                    ))}
                  </select>
                  <svg
                    className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 w-3 h-2 text-[#124446]"
                    viewBox="0 0 12 8"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <path
                      d="M1 1.5L6 6.5L11 1.5"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>
            </div>

            {/* Email */}
            <div className="flex flex-col items-start gap-2">
              <label
                htmlFor="enquiry-email"
                className="text-[16px] leading-[21px] font-semibold text-[#124446]"
              >
                Email
              </label>
              <input
                id="enquiry-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="w-full h-[52px] px-4 rounded-[10px] border border-[#D3A479] bg-white text-[16px] leading-[21px] font-normal text-[#124446] placeholder:text-[#557173] focus:outline-none focus:ring-2 focus:ring-[#D3A479]/40"
              />
            </div>

            {/* Optional Message (kept in state & payload if needed, hidden unless used) */}
            {false && (
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            )}

            {/* Cloudflare Turnstile */}
            <div className="pt-1">
              <TurnstileWidget onVerify={setTurnstileToken} />
            </div>

            {/* Actions */}
            <div className="flex flex-col items-center gap-3 pt-1">
              <label className="flex items-center justify-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={agreedToTerms}
                  onChange={(e) => setAgreedToTerms(e.target.checked)}
                  className="sr-only"
                />
                <span
                  className={`w-4 h-4 rounded-[3px] border border-[#D3A479] flex items-center justify-center shrink-0 transition-colors ${
                    agreedToTerms ? "bg-[#D3A479] text-white" : "bg-white text-transparent"
                  }`}
                >
                  ✓
                </span>
                <span className="text-[12px] leading-[16px] font-normal text-[#D3A479] text-center">
                  I agree to the Terms &amp; Conditions and Privacy Policy.
                </span>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-[52px] rounded-[10px] bg-[#557173] hover:bg-[#465e60] disabled:bg-[#557173]/60 disabled:cursor-not-allowed text-white text-[16px] leading-[21px] font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? (
                  <>
                    <svg
                      className="animate-spin h-4 w-4 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    <span>Submitting Enquiry...</span>
                  </>
                ) : (
                  <span>Submit Enquiry</span>
                )}
              </button>

              <p className="w-full text-center text-[12px] leading-[16px] font-normal text-[#557173]">
                Our team will contact you about your enquiry.
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}