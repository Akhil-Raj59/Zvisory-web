"use client";

import { useState } from "react";
import type { HomeLoanFaqItem } from "./homeLoanData";

interface HomeLoanFaqProps {
  faqs: HomeLoanFaqItem[];
}

export function HomeLoanFaq({ faqs }: HomeLoanFaqProps) {
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  if (!faqs.length) return null;

  const half = Math.ceil(faqs.length / 2);
  const left = faqs.slice(0, half);
  const right = faqs.slice(half);

  const renderItem = (faq: HomeLoanFaqItem, idx: number) => {
    const isOpen = openIdx === idx;
    return (
      <div key={faq.question} className="hl-faq-item">
        <button
          type="button"
          className="hl-faq-trigger"
          aria-expanded={isOpen}
          onClick={() => setOpenIdx(isOpen ? null : idx)}
        >
          <span className="hl-faq-q">{faq.question}</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="hl-faq-chevron"
            src="/home-loan/faq-chevron.svg"
            alt=""
            aria-hidden="true"
            style={{ transform: isOpen ? "rotate(180deg)" : "none" }}
          />
        </button>
        {isOpen && <p className="hl-faq-answer">{faq.answer}</p>}
      </div>
    );
  };

  return (
    <section className="hl-faq">
      <div className="hl-faq-inner">
        <h2 className="hl-h2 hl-faq-title">FAQ</h2>
        <div className="hl-faq-cols">
          <div className="hl-faq-col">{left.map((faq, i) => renderItem(faq, i))}</div>
          <div className="hl-faq-col">{right.map((faq, i) => renderItem(faq, half + i))}</div>
        </div>
      </div>
    </section>
  );
}
