"use client";

import { useState } from "react";
import { loanService } from "@/services/loanService";
import { SectionHeading } from "../shared/SectionHeading";

interface MortgageCalculatorProps {
  initialPriceRaw?: number;
}

const HK = 'var(--font-hk, "Hanken Grotesk"), system-ui, sans-serif';
const PJS = 'var(--font-pjs, "Plus Jakarta Sans"), system-ui, sans-serif';

export function MortgageCalculator({ initialPriceRaw = 0 }: MortgageCalculatorProps) {
  const minLoan = 100000;
  const maxLoan = initialPriceRaw > 5000000 ? Math.max(initialPriceRaw, 50000000) : 50000000;
  const defaultLoan = initialPriceRaw > 0
    ? Math.min(maxLoan, Math.max(minLoan, Math.round(initialPriceRaw * 0.8)))
    : 4500000;

  const [loanAmount, setLoanAmount] = useState(defaultLoan);
  const [tenureYears, setTenureYears] = useState(30);
  const [interestRate, setInterestRate] = useState(8.5);

  const emiResult = loanService.calculateEmi(loanAmount, interestRate, tenureYears);
  const totalMonths = tenureYears * 12;

  return (
    <div
      className="pd-mortgage-calc"
      style={{
        width: 500,
        maxWidth: "100%",
        flexShrink: 0,
        display: "flex",
        flexDirection: "column",
        gap: 56,
      }}
    >
      <SectionHeading>Mortgage Calculator</SectionHeading>

      <div
        className="pd-mc-card"
        style={{
          width: "100%",
          border: "1px solid var(--color-gold, #D3A479)",
          borderRadius: "var(--radius-card, 8px)",
          padding: 16,
          display: "flex",
          flexDirection: "column",
          gap: 22,
          boxSizing: "border-box",
          background: "var(--color-primary, #F8FFFB)",
        }}
      >
        {/* Top EMI Readout Row */}
        <div className="pd-mc-emi-row" style={{ display: "flex", gap: 10, alignItems: "flex-end" }}>
          <span
            className="pd-mc-emi-val"
            style={{
              fontFamily: PJS,
              fontSize: 20,
              fontWeight: 400,
              lineHeight: "26px",
              color: "var(--color-secondary, #124446)",
            }}
          >
            ₹ {emiResult.monthlyEmi.toLocaleString("en-IN")}
          </span>
          <span
            className="pd-mc-emi-sub"
            style={{
              fontFamily: HK,
              fontSize: 16,
              fontWeight: 400,
              lineHeight: "21px",
              color: "var(--color-gold, #D3A479)",
            }}
          >
            EMI For {totalMonths} months
          </span>
        </div>

        {/* Loan Amount Slider Block */}
        <div className="pd-mc-block" style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <label
              htmlFor="pd-loan-amount"
              className="pd-mc-label"
              style={{
                fontFamily: HK,
                fontSize: 16,
                fontWeight: 600,
                height: 20,
                color: "var(--color-gold, #D3A479)",
                marginBottom: 12,
              }}
            >
              Loan Amount
            </label>
            <input
              id="pd-loan-amount"
              type="range"
              min={minLoan}
              max={maxLoan}
              step={100000}
              value={loanAmount}
              onChange={(e) => setLoanAmount(Number(e.target.value))}
              className="pd-gold-slider"
            />
            <div
              className="pd-mc-range-limits"
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: 4,
                fontFamily: HK,
                fontSize: 12,
                fontWeight: 400,
                lineHeight: "15px",
                color: "var(--color-gold, #D3A479)",
              }}
            >
              <span>Rs {minLoan.toLocaleString("en-IN")}</span>
              <span>Rs {maxLoan.toLocaleString("en-IN")}</span>
            </div>
          </div>

          <div
            className="pd-mc-val-box"
            style={{
              background: "var(--color-secondary, #124446)",
              border: "1px solid var(--color-gold, #D3A479)",
              borderRadius: "var(--radius-card, 8px)",
              padding: "10px 20px",
              fontFamily: HK,
              fontSize: 16,
              fontWeight: 600,
              color: "var(--color-primary, #F8FFFB)",
            }}
          >
            Rs {loanAmount.toLocaleString("en-IN")}
          </div>
        </div>

        {/* 1px Divider */}
        <div className="pd-mc-divider" style={{ width: "100%", height: 1, background: "var(--color-gold, #D3A479)", opacity: 0.45 }} />

        {/* Tenure + Interest Row */}
        <div className="pd-mc-split-row" style={{ display: "flex", gap: 56, alignItems: "flex-end" }}>
          {/* Tenure */}
          <div className="pd-mc-block" style={{ flex: 1, display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <label
                htmlFor="pd-tenure"
                className="pd-mc-label"
                style={{
                  fontFamily: HK,
                  fontSize: 16,
                  fontWeight: 600,
                  height: 20,
                  color: "var(--color-gold, #D3A479)",
                  marginBottom: 12,
                }}
              >
                Tenure
              </label>
              <input
                id="pd-tenure"
                type="range"
                min={1}
                max={30}
                step={1}
                value={tenureYears}
                onChange={(e) => setTenureYears(Number(e.target.value))}
                className="pd-gold-slider"
              />
              <div
                className="pd-mc-range-limits"
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginTop: 4,
                  fontFamily: HK,
                  fontSize: 12,
                  fontWeight: 400,
                  lineHeight: "15px",
                  color: "var(--color-gold, #D3A479)",
                }}
              >
                <span>1 Year</span>
                <span>30 Years</span>
              </div>
            </div>

            <div
              className="pd-mc-val-box"
              style={{
                background: "var(--color-secondary, #124446)",
                border: "1px solid var(--color-gold, #D3A479)",
                borderRadius: "var(--radius-card, 8px)",
                padding: "10px 20px",
                fontFamily: HK,
                fontSize: 16,
                fontWeight: 600,
                color: "var(--color-primary, #F8FFFB)",
              }}
            >
              {tenureYears} {tenureYears === 1 ? "Year" : "Years"}
            </div>
          </div>

          {/* Interest */}
          <div className="pd-mc-block" style={{ flex: 1, display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <label
                htmlFor="pd-interest"
                className="pd-mc-label"
                style={{
                  fontFamily: HK,
                  fontSize: 16,
                  fontWeight: 600,
                  height: 20,
                  color: "var(--color-gold, #D3A479)",
                  marginBottom: 12,
                }}
              >
                Interest
              </label>
              <input
                id="pd-interest"
                type="range"
                min={7}
                max={15}
                step={0.1}
                value={interestRate}
                onChange={(e) => setInterestRate(Number(e.target.value))}
                className="pd-gold-slider"
              />
              <div
                className="pd-mc-range-limits"
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginTop: 4,
                  fontFamily: HK,
                  fontSize: 12,
                  fontWeight: 400,
                  lineHeight: "15px",
                  color: "var(--color-gold, #D3A479)",
                }}
              >
                <span>7%</span>
                <span>15%</span>
              </div>
            </div>

            <div
              className="pd-mc-val-box"
              style={{
                background: "var(--color-secondary, #124446)",
                border: "1px solid var(--color-gold, #D3A479)",
                borderRadius: "var(--radius-card, 8px)",
                padding: "10px 20px",
                fontFamily: HK,
                fontSize: 16,
                fontWeight: 600,
                color: "var(--color-primary, #F8FFFB)",
              }}
            >
              {interestRate}%
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
