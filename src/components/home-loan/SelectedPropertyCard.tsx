"use client";

import type { HomeLoanProject } from "./homeLoanData";

interface SelectedPropertyCardProps {
  project: HomeLoanProject | null;
  selectedChip: number;
  onSelectChip: (idx: number) => void;
}

export function SelectedPropertyCard({
  project,
  selectedChip,
  onSelectChip,
}: SelectedPropertyCardProps) {
  if (!project) return null;

  return (
    <article className="hl-card">
      <div className="hl-card-media">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="hl-card-img" src={project.image} alt={project.title} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="hl-card-bookmark"
          src="/home-loan/bookmark-circle.svg"
          alt=""
          aria-hidden="true"
        />
      </div>

      <div className="hl-card-body">
        <div className="hl-card-head">
          <h3 className="hl-card-title" title={project.title}>
            {project.title}
          </h3>
          {project.rera && (
            <span className="hl-rera">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/home-loan/badge-check.svg" alt="" aria-hidden="true" />
              RERA
            </span>
          )}
        </div>

        <div className="hl-card-meta">
          <div className="hl-card-meta-row">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/home-loan/map-pin.svg" alt="" aria-hidden="true" />
            By {project.developer}
          </div>
          <div className="hl-card-meta-row">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/home-loan/map-pin.svg" alt="" aria-hidden="true" />
            {project.locality}
          </div>
        </div>

        {/* Desktop config chips */}
        <div className="hl-config-chips">
          {project.configs.map((chip, idx) => (
            <button
              key={chip.id}
              type="button"
              className={`hl-chip${selectedChip === idx ? " is-selected" : ""}`}
              aria-pressed={selectedChip === idx}
              onClick={() => onSelectChip(idx)}
            >
              <span className="hl-chip-row">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/home-loan/bed.svg" alt="" aria-hidden="true" />
                {chip.bhk}
              </span>
              <span className="hl-chip-row hl-chip-price">
                <span className="hl-rupee">₹</span>
                {chip.priceLabel}
              </span>
              <span className="hl-chip-row">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/home-loan/sq-ft.svg" alt="" aria-hidden="true" />
                {chip.area}
              </span>
            </button>
          ))}
        </div>

        {/* Mobile summary (no config chips on mobile) */}
        <div className="hl-card-mobile-row hl-mobile-only">
          <span className="hl-card-types">{project.mobileTypes}</span>
          <span className="hl-price-chip">{project.mobilePrice}</span>
        </div>
        <div className="hl-card-divider hl-mobile-only" />

        <div className="hl-card-poss-row">
          <span className="hl-card-poss">Possession {project.possession}</span>
          <span className="hl-mobile-only hl-card-area">{project.mobileArea}</span>
        </div>

        <div className="hl-card-actions">
          <button type="button" className="hl-btn hl-btn-primary">
            View Details
          </button>
          <button type="button" className="hl-btn hl-btn-outline">
            Submit Enquiry
          </button>
          <button type="button" className="hl-btn hl-btn-compare">
            <span className="hl-checkbox" aria-hidden="true" />
            Compare
          </button>
        </div>
      </div>
    </article>
  );
}
