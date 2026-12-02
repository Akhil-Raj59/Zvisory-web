"use client";

import { useState } from "react";
import Link from "next/link";
import { loanService } from "@/services/loanService";

interface Props {
  initialPriceRaw?: number;
  projectTitle?: string;
}

export function PropertyMortgageCalculator({ initialPriceRaw = 0, projectTitle = "this property" }: Props) {
  // Default loan amount: 80% of price or 2.5 Cr default
  const defaultAmount = initialPriceRaw > 0 ? Math.round(initialPriceRaw * 0.8) : 25000000;
  const maxLoan = initialPriceRaw > 0 ? Math.max(initialPriceRaw, 50000000) : 100000000;

  const [loanAmount, setLoanAmount] = useState(defaultAmount);
  const [interestRate, setInterestRate] = useState(8.5);
  const [tenure, setTenure] = useState(20);

  const emiResult = loanService.calculateEmi(loanAmount, interestRate, tenure);

  return (
    <div className="w-full bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/90 shadow-sm flex flex-col justify-between space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#D3A479] block">
            Financial Planning
          </span>
          <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Home Loan EMI Calculator
          </h3>
        </div>
        <Link
          href="/home-loan"
          className="text-xs font-bold text-[#124446] hover:text-[#D3A479] transition-colors hidden sm:inline"
        >
          Full Advisor →
        </Link>
      </div>

      {/* Main Grid: Controls + Readout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        {/* Sliders */}
        <div className="space-y-4 text-xs font-medium text-slate-700">
          {/* Loan Amount */}
          <div className="space-y-1">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 font-semibold">Loan Amount:</span>
              <span className="text-[#124446] font-extrabold text-sm">
                ₹ {(loanAmount / 100000).toFixed(2)} Lacs
              </span>
            </div>
            <input
              type="range"
              min={1000000}
              max={maxLoan}
              step={500000}
              value={loanAmount}
              onChange={(e) => setLoanAmount(Number(e.target.value))}
              aria-label="Loan Amount in INR"
              className="w-full accent-[#124446] h-1.5 bg-slate-200 rounded-lg cursor-pointer"
            />
          </div>

          {/* Interest Rate */}
          <div className="space-y-1">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 font-semibold">Interest Rate:</span>
              <span className="text-[#124446] font-extrabold text-sm">{interestRate}% p.a.</span>
            </div>
            <input
              type="range"
              min={7.5}
              max={12.0}
              step={0.1}
              value={interestRate}
              onChange={(e) => setInterestRate(Number(e.target.value))}
              aria-label="Interest Rate Percentage"
              className="w-full accent-[#124446] h-1.5 bg-slate-200 rounded-lg cursor-pointer"
            />
          </div>

          {/* Tenure */}
          <div className="space-y-1">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 font-semibold">Tenure:</span>
              <span className="text-[#124446] font-extrabold text-sm">{tenure} Years</span>
            </div>
            <input
              type="range"
              min={5}
              max={30}
              step={1}
              value={tenure}
              onChange={(e) => setTenure(Number(e.target.value))}
              aria-label="Tenure in Years"
              className="w-full accent-[#124446] h-1.5 bg-slate-200 rounded-lg cursor-pointer"
            />
          </div>
        </div>

        {/* Readout Card (Dark Teal Card) */}
        <div className="p-6 rounded-2xl bg-[#124446] text-[#F8FFFB] flex flex-col justify-between space-y-4 shadow-md">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#D3A479] block">
              Estimated Monthly EMI
            </span>
            <div className="text-2xl sm:text-3xl font-black text-white mt-1">
              ₹ {emiResult.monthlyEmi.toLocaleString("en-IN")}
              <span className="text-xs text-slate-300 font-normal ml-1">/ month</span>
            </div>
          </div>

          <div className="space-y-1.5 text-xs text-slate-300 border-t border-white/10 pt-3">
            <div className="flex justify-between">
              <span>Principal Amount:</span>
              <span className="text-white font-bold">₹ {loanAmount.toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between">
              <span>Total Interest Payable:</span>
              <span className="text-[#D3A479] font-bold">
                ₹ {emiResult.totalInterest.toLocaleString("en-IN")}
              </span>
            </div>
            <div className="flex justify-between text-slate-400 text-[11px] pt-1">
              <span>Total Loan Outflow:</span>
              <span>₹ {emiResult.totalPayment.toLocaleString("en-IN")}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
