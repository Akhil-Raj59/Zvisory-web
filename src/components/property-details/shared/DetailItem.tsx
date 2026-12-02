import React from "react";

interface DetailItemProps {
  iconSrc: string;
  value: string;
  label: string;
  href?: string;
  trailing?: React.ReactNode;
}

export function DetailItem({ iconSrc, value, label, href, trailing }: DetailItemProps) {
  if (!value) return null;

  const content = (
    <div style={{ display: "flex", alignItems: "center", gap: 8, height: 56 }}>
      <div
        style={{
          width: 56,
          height: 56,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={iconSrc} alt={label} width={56} height={56} style={{ width: 56, height: 56, objectFit: "contain" }} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span
            style={{
              fontFamily: 'var(--font-hk, "Hanken Grotesk"), system-ui, sans-serif',
              fontSize: 20,
              fontWeight: 600,
              lineHeight: "26px",
              color: "var(--color-secondary, #124446)",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {value}
          </span>
          {trailing}
        </div>
        <span
          style={{
            fontFamily: 'var(--font-hk, "Hanken Grotesk"), system-ui, sans-serif',
            fontSize: 12,
            fontWeight: 400,
            lineHeight: "15px",
            color: "var(--color-tertiary, #557173)",
          }}
        >
          {label}
        </span>
      </div>
    </div>
  );

  if (href) {
    return (
      <a href={href} style={{ textDecoration: "none", display: "block" }}>
        {content}
      </a>
    );
  }

  return content;
}
