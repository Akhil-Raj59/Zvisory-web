"use client";

import { useState } from "react";
import { Project } from "@/models/project";
import { CountryCodeSelect } from "@/components/common/CountryCodeSelect";
import { TurnstileWidget } from "@/components/common/TurnstileWidget";
import { leadService } from "@/services/leadService";
import { useAutoCountryCode } from "@/lib/geo";

interface Props {
  project: Project;
  onSuccess?: () => void;
}

export function PropertyStickyEnquiryRail({ project, onSuccess }: Props) {
  const [name, setName] = useState("");
  const {
    countryCode,
    isoCode,
    setCountryCode,
  } = useAutoCountryCode("+91");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const advisorPhone = project.contact?.phone || "+91 99999 99999";
  const advisorEmail = project.contact?.email || "contactus@zvisory.com";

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
        message: `Enquired from Property Details page for ${project.title}. Requested brochure, price sheet & site visit.`,
        formType: "property_sidebar",
        formLocation: "property_detail_sticky_rail",
        projectId: (project as any).id || (project as any)._id || project.slug,
        projectName: project.title,
        projectSlug: project.slug,
        city: project.city,
        developer: project.developer,
        projectUrl: typeof window !== "undefined" ? window.location.href : "",
        turnstileToken,
      });

      setSubmitted(true);
      setName("");
      setPhone("");
      setEmail("");
      onSuccess?.();

      setTimeout(() => {
        setSubmitted(false);
      }, 7000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Submission failed. Please try again.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      id="enquiry-rail"
      className="w-full bg-white p-6 sm:p-7 rounded-3xl border border-slate-200/90 shadow-md space-y-5 sticky top-24"
    >
      <div className="space-y-1">
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#D3A479] block">
          Direct Developer Advisory
        </span>
        <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
          Enquire About This Property
        </h3>
        <p className="text-xs text-slate-500">
          Receive sanctioned floor plans, payment schedules and priority site visit booking.
        </p>
      </div>

      {submitted ? (
        <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-2 animate-in fade-in">
          <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center font-bold text-lg">
            ✓
          </div>
          <h4 className="font-extrabold text-sm text-emerald-900">Enquiry Dispatched!</h4>
          <p className="text-xs text-emerald-800 leading-relaxed">
            Our certified property specialist for {project.title} will send the official digital brochure and price sheet to your mobile shortly.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3.5">
          {error && (
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
              ⚠️ {error}
            </div>
          )}

          <div>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your Full Name *"
              className="w-full p-3 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#124446] bg-slate-50/50"
            />
          </div>

          <div className="flex gap-2">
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
              placeholder={countryCode === "+91" ? "10-Digit Mobile Number *" : "Phone Number *"}
              className="flex-1 p-3 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#124446] bg-slate-50/50"
            />
          </div>

          <div>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email Address (Optional)"
              className="w-full p-3 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#124446] bg-slate-50/50"
            />
          </div>

          <TurnstileWidget onVerify={setTurnstileToken} />

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-[#124446] hover:bg-[#0d3335] disabled:bg-slate-300 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                <span>Submitting Request...</span>
              </span>
            ) : (
              <span>Download Brochure &amp; Price Sheet</span>
            )}
          </button>
        </form>
      )}

      {/* Direct Contact Links */}
      <div className="pt-3 border-t border-slate-100 flex flex-col gap-2 text-xs text-slate-600">
        <a
          href={`tel:${advisorPhone.replace(/[^\d+]/g, "")}`}
          className="flex items-center gap-2 hover:text-[#124446] transition-colors font-medium"
        >
          <span>📞</span>
          <span>Direct Advisory: <strong className="text-slate-800">{advisorPhone}</strong></span>
        </a>
        <a
          href={`mailto:${advisorEmail}`}
          className="flex items-center gap-2 hover:text-[#124446] transition-colors truncate font-medium"
        >
          <span>✉️</span>
          <span className="truncate">{advisorEmail}</span>
        </a>
      </div>
    </div>
  );
}
