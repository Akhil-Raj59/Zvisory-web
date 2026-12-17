"use client";

import { useEffect, useState } from "react";
import { loanService } from "@/services/loanService";

const MIN_LOAN = 100000;
const BASE_MAX_LOAN = 5000000;
const MIN_TENURE = 1;
const MAX_TENURE = 12;
const MIN_RATE = 8;
const MAX_RATE = 20;

// Loan-to-value used when a project/chip is selected. Change to 0.8 for 80% funding.
const DEFAULT_LTV = 1.0;

const DEFAULT_LOAN = 4500000;
const DEFAULT_TENURE = 4;
const DEFAULT_RATE = 12;

type FieldKey = "loan" | "tenure" | "rate";

interface HomeLoanCalculatorProps {
  propertyPrice?: number | null;
  fillTrigger?: string | number;
}

function formatINR(value: number) {
  return value.toLocaleString("en-IN");
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function EmiDonut({ percent }: { percent: number }) {
  const radius = 80;
  const stroke = 28;
  const circumference = 2 * Math.PI * radius;
  const clamped = clamp(percent, 0, 100);
  const dash = (circumference * clamped) / 100;

  return (
    <div className="hl-donut">
      <svg width="208" height="208" viewBox="0 0 208 208" aria-hidden="true">
        <circle
          cx="104"
          cy="104"
          r={radius}
          fill="none"
          stroke="#7CA8A4"
          strokeWidth={stroke}
        />
        <circle
          cx="104"
          cy="104"
          r={radius}
          fill="none"
          stroke="#D3A479"
          strokeWidth={stroke}
          strokeDasharray={`${dash} ${circumference}`}
          transform="rotate(-90 104 104)"
        />
      </svg>
      <div className="hl-donut-center">
        <span className="hl-donut-pct">{clamped.toFixed(1)}%</span>
        <span className="hl-donut-label">Principle</span>
      </div>
    </div>
  );
}

export function HomeLoanCalculator({
  propertyPrice = null,
  fillTrigger = 0,
}: HomeLoanCalculatorProps) {
  const [loan, setLoan] = useState(DEFAULT_LOAN);
  const [maxLoan, setMaxLoan] = useState(BASE_MAX_LOAN);
  const [tenure, setTenure] = useState(DEFAULT_TENURE);
  const [rate, setRate] = useState(DEFAULT_RATE);
  const [editing, setEditing] = useState<FieldKey | null>(null);
  const [draft, setDraft] = useState("");

  // Auto-fill from selected project/chip: loanAmount = price * LTV.
  // Raise slider max if the price is above the base max; never cap silently.
  useEffect(() => {
    if (propertyPrice === null || propertyPrice <= 0) return;
    const rawLoan = Math.round(propertyPrice * DEFAULT_LTV);
    const nextLoan = Math.max(MIN_LOAN, rawLoan);
    const nextMax = Math.max(
      BASE_MAX_LOAN,
      Math.ceil(nextLoan / 100000) * 100000
    );
    setMaxLoan(nextMax);
    setLoan(nextLoan);
    setEditing(null);
    setDraft("");
  }, [propertyPrice, fillTrigger]);

  const result = loanService.calculateEmiMonths(loan, rate, tenure);
  const principalPercent = result.totalPayment > 0 ? (loan / result.totalPayment) * 100 : 0;

  const startEdit = (field: FieldKey, current: number) => {
    setEditing(field);
    setDraft(String(current));
  };

  const commitEdit = () => {
    if (!editing) return;
    const parsed = parseFloat(draft.replace(/[^0-9.]/g, ""));

    if (Number.isFinite(parsed)) {
      if (editing === "loan") {
        const next = clamp(parsed, MIN_LOAN, maxLoan);
        setLoan(Math.round(next));
      } else if (editing === "tenure") {
        const next = clamp(parsed, MIN_TENURE, MAX_TENURE);
        setTenure(Math.round(next));
      } else {
        const next = clamp(parsed, MIN_RATE, MAX_RATE);
        setRate(Math.round(next * 10) / 10);
      }
    }
    setEditing(null);
    setDraft("");
  };

  const loanText = editing === "loan" ? draft : `Rs ${formatINR(loan)}`;
  const tenureText = editing === "tenure" ? draft : `${tenure} ${tenure === 1 ? "Month" : "Months"}`;
  const rateText = editing === "rate" ? draft : `${rate}%`;

  return (
    <section className="hl-calc">
      <div className="hl-calc-left">
        <div className="hl-calc-heading">
          <span className="hl-pill">Mortgage Calculator</span>
          <h2 className="hl-h2 hl-calc-title">Calculate your home loan EMI</h2>
        </div>

        <div className="hl-field">
          <label className="hl-label" htmlFor="hl-loan-slider">
            Loan Amount
          </label>
          <input
            id="hl-loan-slider"
            type="range"
            className="hl-slider"
            min={MIN_LOAN}
            max={maxLoan}
            step={100000}
            value={loan}
            onChange={(e) => setLoan(Number(e.target.value))}
          />
          <div className="hl-range-limits">
            <span>Rs 1,00,000</span>
            <span>Rs {formatINR(maxLoan)}</span>
          </div>
          <input
            className="hl-value-box"
            type="text"
            inputMode="numeric"
            aria-label="Loan amount in rupees"
            value={loanText}
            onFocus={() => startEdit("loan", loan)}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commitEdit}
          />
        </div>

        <div className="hl-calc-divider" />

        <div className="hl-split">
          <div className="hl-field">
            <label className="hl-label" htmlFor="hl-tenure-slider">
              Tenure
            </label>
            <input
              id="hl-tenure-slider"
              type="range"
              className="hl-slider"
              min={MIN_TENURE}
              max={MAX_TENURE}
              step={1}
              value={tenure}
              onChange={(e) => setTenure(Number(e.target.value))}
            />
            <div className="hl-range-limits">
              <span>1 Month</span>
              <span>12 Months</span>
            </div>
            <input
              className="hl-value-box"
              type="text"
              inputMode="numeric"
              aria-label="Tenure in months"
              value={tenureText}
              onFocus={() => startEdit("tenure", tenure)}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={commitEdit}
            />
          </div>

          <div className="hl-field">
            <label className="hl-label" htmlFor="hl-rate-slider">
              Interest
            </label>
            <input
              id="hl-rate-slider"
              type="range"
              className="hl-slider"
              min={MIN_RATE}
              max={MAX_RATE}
              step={0.5}
              value={rate}
              onChange={(e) => setRate(Number(e.target.value))}
            />
            <div className="hl-range-limits">
              <span>8%</span>
              <span>20%</span>
            </div>
            <input
              className="hl-value-box"
              type="text"
              inputMode="decimal"
              aria-label="Interest rate percentage"
              value={rateText}
              onFocus={() => startEdit("rate", rate)}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={commitEdit}
            />
          </div>
        </div>
      </div>

      <div className="hl-calc-vdivider" aria-hidden="true" />

      <div className="hl-calc-right">
        <div className="hl-emi-group">
          <span className="hl-emi-label">Your Estimated Monthly EMI</span>
          <span className="hl-emi-value">₹ {formatINR(result.monthlyEmi)}</span>
        </div>

        <div className="hl-result-line" />

        <div className="hl-stats">
          <div className="hl-stat">
            <span>Principle Amount</span>
            <span className="hl-stat-value">{formatINR(loan)}</span>
          </div>
          <div className="hl-stat">
            <span>Total Interest</span>
            <span className="hl-stat-value">{formatINR(result.totalInterest)}</span>
          </div>
          <div className="hl-stat">
            <span>Total Amount Payable</span>
            <span className="hl-stat-value">{formatINR(result.totalPayment)}</span>
          </div>
        </div>

        <EmiDonut percent={principalPercent} />

        <div className="hl-legend">
          <span className="hl-legend-item">
            <span className="hl-dot hl-dot-principle" />
            Principle
          </span>
          <span className="hl-legend-item">
            <span className="hl-dot hl-dot-interest" />
            Interest
          </span>
        </div>
      </div>
    </section>
  );
}
