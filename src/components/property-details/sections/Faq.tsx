"use client";

import { useState } from "react";
import type { ProjectFAQ } from "@/models/project";
import { SectionHeading } from "../shared/SectionHeading";

interface FaqProps {
  faqs: ProjectFAQ[];
}

const HK = 'var(--font-hk, "Hanken Grotesk"), system-ui, sans-serif';

export function Faq({ faqs }: FaqProps) {
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  if (!faqs || faqs.length === 0) return null;

  const mid = Math.ceil(faqs.length / 2);
  const leftCol = faqs.slice(0, mid);
  const rightCol = faqs.slice(mid);

  const renderItem = (faq: ProjectFAQ, globalIdx: number) => {
    const isOpen = openIdx === globalIdx;
    return (
      <div
        key={globalIdx}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 10,
          width: "100%",
        }}
      >
        <button
          type="button"
          className="pd-faq-trigger"
          onClick={() => setOpenIdx(isOpen ? null : globalIdx)}
          aria-expanded={isOpen}
          style={{
            display: "flex",
            gap: 60,
            alignItems: "center",
            justifyContent: "space-between",
            background: "transparent",
            border: "none",
            padding: 0,
            cursor: "pointer",
            width: "100%",
            textAlign: "left",
          }}
        >
          <span
            className="pd-faq-question"
            style={{
              fontFamily: HK,
              fontSize: 16,
              fontWeight: 400,
              lineHeight: "21px",
              color: "var(--color-primary, #F8FFFB)",
              flex: 1,
              minWidth: 0,
            }}
          >
            {faq.question}
          </span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="pd-faq-chevron"
            src="/property-details/icons/Frame-300--14-1742-d51c04e4.svg"
            alt=""
            width={32}
            height={26}
            style={{
              width: 32,
              height: 26,
              flexShrink: 0,
              transform: isOpen ? "rotate(180deg)" : "none",
              transition: "transform 0.2s ease",
            }}
          />
        </button>

        {isOpen && (
          <p
            className="pd-faq-answer"
            style={{
              margin: 0,
              fontFamily: HK,
              fontSize: 14,
              fontWeight: 400,
              lineHeight: "20px",
              color: "rgba(248, 255, 251, 0.85)",
              paddingRight: 40,
            }}
          >
            {faq.answer}
          </p>
        )}
      </div>
    );
  };

  return (
    <section
      className="pd-faq-section"
      style={{
        width: "100%",
        background: "var(--color-secondary, #124446)",
        boxSizing: "border-box",
      }}
    >
      <div
        className="pd-faq-inner"
        style={{
          maxWidth: 1440,
          margin: "0 auto",
          padding: "72px 150px",
          display: "flex",
          flexDirection: "column",
          gap: 56,
          alignItems: "center",
          boxSizing: "border-box",
        }}
      >
        <SectionHeading variant="light">FAQ</SectionHeading>

        <div
          className="pd-faq-cols"
          style={{
            display: "flex",
            gap: 40,
            maxWidth: 1300,
            width: "100%",
            alignItems: "flex-start",
          }}
        >
          <div className="pd-faq-col" style={{ flex: 1, display: "flex", flexDirection: "column", gap: 24 }}>
            {leftCol.map((faq, i) => renderItem(faq, i))}
          </div>
          {rightCol.length > 0 && (
            <div className="pd-faq-col" style={{ flex: 1, display: "flex", flexDirection: "column", gap: 24 }}>
              {rightCol.map((faq, i) => renderItem(faq, mid + i))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
