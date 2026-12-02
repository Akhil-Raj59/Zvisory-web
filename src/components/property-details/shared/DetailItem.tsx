import React from "react";

interface DetailItemProps {
  iconSrc: string;
  value: string;
  label: string;
  href?: string;
  trailing?: React.ReactNode;
  className?: string;
}

export function DetailItem({ iconSrc, value, label, href, trailing, className = "" }: DetailItemProps) {
  if (!value) return null;

  const content = (
    <div className={`pd-detail-item ${className}`} style={{ display: "flex", alignItems: "center", gap: 8, height: 56 }}>
      <div
        className="pd-detail-icon-box"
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
        <img
          src={iconSrc}
          alt={label}
          width={56}
          height={56}
          className="pd-detail-icon"
          style={{ width: 56, height: 56, objectFit: "contain" }}
        />
      </div>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <span
            className="pd-detail-value"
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
          className="pd-detail-label"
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
