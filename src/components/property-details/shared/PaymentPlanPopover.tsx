"use client";

interface PaymentPlanPopoverProps {
  planText: string;
}

const HK = 'var(--font-hk, "Hanken Grotesk"), system-ui, sans-serif';

function parseMilestones(planText: string): { pct: string; label: string }[] {
  const nums = planText.match(/\d+/g);
  if (nums && nums.length === 3) {
    return [
      { pct: `${nums[0]}%`, label: "Booking Amount" },
      { pct: `${nums[1]}%`, label: "During Construction" },
      { pct: `${nums[2]}%`, label: "On Possession" },
    ];
  }
  if (nums && nums.length === 2) {
    return [
      { pct: `${nums[0]}%`, label: "Booking Amount" },
      { pct: `${nums[1]}%`, label: "On Possession" },
    ];
  }
  return [{ pct: planText, label: "Payment Schedule" }];
}

export function PaymentPlanPopover({ planText }: PaymentPlanPopoverProps) {
  const steps = parseMilestones(planText);

  return (
    <div
      style={{
        position: "absolute",
        top: 60,
        left: 48,
        zIndex: 20,
        width: 314,
        maxWidth: "calc(100vw - 48px)",
        background: "var(--color-primary, #F8FFFB)",
        border: "1px solid var(--color-gold, #D3A479)",
        borderRadius: "var(--radius-card, 8px)",
        padding: "6px 10px",
        display: "flex",
        justifyContent: "space-between",
        gap: 8,
        boxShadow: "0 4px 12px rgba(0, 0, 0, 0.12)",
        boxSizing: "border-box",
      }}
    >
      {steps.map((s, idx) => (
        <div key={idx} style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <span style={{ fontFamily: HK, fontSize: 14, fontWeight: 400, color: "var(--color-secondary, #124446)" }}>
            {s.pct}
          </span>
          <span style={{ fontFamily: HK, fontSize: 12, fontWeight: 400, color: "var(--color-tertiary, #557173)" }}>
            {s.label}
          </span>
        </div>
      ))}
    </div>
  );
}
