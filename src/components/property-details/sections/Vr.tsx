"use client";

import { SectionHeading } from "../shared/SectionHeading";

interface VrProps {
  vrTourUrl: string;
  vrPreviewImage: string;
  projectTitle: string;
  onRequestTour: () => void;
}

const HK = 'var(--font-hk, "Hanken Grotesk"), system-ui, sans-serif';

export function Vr({ vrTourUrl, vrPreviewImage, projectTitle, onRequestTour }: VrProps) {
  if (!vrTourUrl && !vrPreviewImage) return null;

  return (
    <div
      className="pd-vr"
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 56,
        paddingTop: 64,
      }}
    >
      <SectionHeading mobileLight>VR</SectionHeading>

      <div
        className="pd-vr-card"
        style={{
          border: "1px solid var(--color-gold, #D3A479)",
          borderRadius: "var(--radius-lg, 12px)",
          padding: 16,
          boxSizing: "border-box",
        }}
      >
        <div
          className="pd-vr-frame"
          style={{
            height: 500,
            background: "var(--color-placeholder, #7CA8A4)",
            borderRadius: "var(--radius-lg, 12px)",
            position: "relative",
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {vrTourUrl ? (
            <iframe
              src={vrTourUrl}
              title={`${projectTitle} Virtual Tour`}
              allowFullScreen
              loading="lazy"
              style={{ width: "100%", height: "100%", border: 0 }}
            />
          ) : (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={vrPreviewImage}
                alt={`${projectTitle} 360 Virtual Tour`}
                style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
              />
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: "rgba(18, 68, 70, 0.45)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 16,
                  padding: 24,
                  textAlign: "center",
                }}
              >
                <span style={{ fontFamily: HK, fontSize: 20, fontWeight: 600, color: "#F8FFFB" }}>
                  360° Guided Walkthrough — {projectTitle}
                </span>
                <button
                  type="button"
                  onClick={onRequestTour}
                  style={{
                    background: "var(--color-gold, #D3A479)",
                    color: "var(--color-secondary, #124446)",
                    border: "none",
                    borderRadius: "var(--radius-btn, 6px)",
                    padding: "12px 24px",
                    fontFamily: HK,
                    fontSize: 16,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Schedule Virtual Tour
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
