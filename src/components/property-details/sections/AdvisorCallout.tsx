"use client";

interface AdvisorCalloutProps {
  onSpeakToAdvisor: () => void;
}

const HK = 'var(--font-hk, "Hanken Grotesk"), system-ui, sans-serif';

export function AdvisorCallout({ onSpeakToAdvisor }: AdvisorCalloutProps) {
  return (
    <section
      className="pd-callout-section"
      style={{
        width: "100%",
        background: "var(--color-primary, #F8FFFB)",
        boxSizing: "border-box",
      }}
    >
      <div
        className="pd-callout-inner"
        style={{
          padding: "48px 16px 56px",
          display: "flex",
          flexDirection: "column",
          gap: 12,
          alignItems: "center",
          boxSizing: "border-box",
        }}
      >
        <h3
          style={{
            margin: 0,
            fontFamily: HK,
            fontSize: 15,
            fontWeight: 600,
            lineHeight: "20px",
            color: "var(--color-secondary, #124446)",
            textAlign: "center",
            maxWidth: 316,
          }}
        >
          Not sure which project is right for you?
        </h3>

        <p
          style={{
            margin: 0,
            fontFamily: HK,
            fontSize: 12,
            fontWeight: 400,
            lineHeight: "15px",
            color: "var(--color-tertiary, #557173)",
            textAlign: "center",
          }}
        >
          Get unbiased advice, price insights and a shortlist
        </p>

        <button
          type="button"
          onClick={onSpeakToAdvisor}
          style={{
            height: 43,
            padding: "0 10px",
            display: "flex",
            gap: 6,
            alignItems: "center",
            justifyContent: "center",
            background: "var(--color-secondary, #124446)",
            border: "1px solid var(--color-gold, #D3A479)",
            borderRadius: "var(--radius-btn, 6px)",
            fontFamily: HK,
            fontSize: 14,
            fontWeight: 400,
            color: "var(--color-primary, #F8FFFB)",
            whiteSpace: "nowrap",
            cursor: "pointer",
            minWidth: 168,
            boxSizing: "border-box",
          }}
        >
          <span>Speak to an Advisor</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#F8FFFB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </section>
  );
}
