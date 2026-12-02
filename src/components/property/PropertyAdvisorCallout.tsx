"use client";

interface Props {
  onSpeakToAdvisorClick: () => void;
  phone?: string;
}

export function PropertyAdvisorCallout({
  onSpeakToAdvisorClick,
  phone = "+91 99999 99999",
}: Props) {
  return (
    <section className="w-full bg-[#F8FFFB] py-12 sm:py-16 border-t border-slate-200/80">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 xl:px-[120px]">
        <div className="rounded-3xl bg-gradient-to-r from-[#124446] to-[#1c5d60] p-8 sm:p-12 text-[#F8FFFB] flex flex-col md:flex-row items-center justify-between gap-6 shadow-lg">
          <div className="space-y-2 text-center md:text-left max-w-xl">
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#D3A479] block">
              Bespoke Advisory Services
            </span>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Not sure which project is right for you?
            </h3>
            <p className="text-xs sm:text-sm text-slate-200/90 leading-relaxed font-normal">
              Get unbiased market analysis, verified price intelligence, and a curated shortlist of luxury developments tailored to your investment parameters.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0 w-full sm:w-auto">
            <button
              type="button"
              onClick={onSpeakToAdvisorClick}
              className="w-full sm:w-auto py-3.5 px-7 rounded-xl bg-[#D3A479] hover:bg-[#b88c63] text-[#124446] font-extrabold text-xs uppercase tracking-wider transition-all shadow-md active:scale-95 cursor-pointer text-center"
            >
              Speak to an Advisor
            </button>
            <a
              href={`tel:${phone.replace(/[^\d+]/g, "")}`}
              className="w-full sm:w-auto py-3.5 px-6 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs uppercase tracking-wider transition-all border border-white/20 text-center"
            >
              Call {phone}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
