import { HOME_LOAN_STEPS } from "./homeLoanData";

interface HowItWorksProps {
  variant: "dark" | "light";
}

export function HowItWorks({ variant }: HowItWorksProps) {
  return (
    <section className={`hl-how hl-how--${variant}`}>
      <h2 className="hl-h2 hl-how-title">How Home Loan Assistance Works</h2>
      <div className="hl-steps">
        {HOME_LOAN_STEPS.map((step, idx) => (
          <div className="hl-step" key={step.title}>
            <span className={`hl-step-circle${idx === 0 ? " is-first" : ""}`}>{idx + 1}</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="hl-step-icon" src="/home-loan/forum.svg" alt="" aria-hidden="true" />
            <h3 className="hl-step-title">{step.title}</h3>
            <p className="hl-step-desc">{step.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
