"use client";

import { useId } from "react";

const HK = 'var(--font-hk, "Hanken Grotesk"), system-ui, sans-serif';
const PJS = 'var(--font-pjs, "Plus Jakarta Sans"), system-ui, sans-serif';

interface ZvisoryLoaderProps {
  message?: string;
  subMessage?: string;
  variant?: "inline" | "page" | "overlay";
  minHeight?: number | string;
  /** Use "onDark" for inline loaders placed on dark teal sections. */
  tone?: "onLight" | "onDark";
}

export function ZvisoryLoader({
  message = "Loading properties...",
  subMessage,
  variant = "inline",
  minHeight,
  tone = "onLight",
}: ZvisoryLoaderProps) {
  const gradientId = useId().replace(/:/g, "");
  const isPage = variant === "page";
  const isOverlay = variant === "overlay";
  const isInline = variant === "inline";
  const isCompact = isInline && typeof minHeight === "number" && minHeight < 120;

  const containerStyle: React.CSSProperties = isOverlay
    ? {
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        background: "rgba(8, 38, 40, 0.72)",
        backdropFilter: "blur(8px)",
        WebkitBackdropFilter: "blur(8px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        fontFamily: HK,
        boxSizing: "border-box",
      }
    : {
        width: "100%",
        minHeight: minHeight ?? (isPage ? "65vh" : 260),
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: isPage ? "56px 24px" : isCompact ? "8px" : "36px 24px",
        background: isPage
          ? "radial-gradient(900px 420px at 50% 18%, rgba(211, 164, 121, 0.16), transparent 62%), linear-gradient(160deg, #0B3234 0%, #124446 55%, #0D383A 100%)"
          : "transparent",
        fontFamily: HK,
        boxSizing: "border-box",
      };

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      data-tone={tone}
      style={containerStyle}
    >
      <style>{`
        .zvr-scene {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
          text-align: center;
          color: #124446;
        }
        .zvr-scene.zvr-page,
        .zvr-scene.zvr-overlay,
        .zvr-scene.zvr-scene--dark {
          color: #F8FFFB;
        }

        .zvr-mark-wrap {
          position: relative;
          width: 96px;
          height: 96px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .zvr-halo {
          position: absolute;
          inset: -22px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(211, 164, 121, 0.36) 0%, rgba(211, 164, 121, 0.1) 42%, transparent 70%);
          filter: blur(2px);
          animation: zvrHalo 2.8s ease-in-out infinite;
          will-change: transform, opacity;
        }
        .zvr-mark {
          position: relative;
          width: 96px;
          height: 96px;
          border-radius: 22px;
          overflow: hidden;
          box-shadow: 0 14px 34px rgba(4, 26, 28, 0.34), inset 0 0 0 1px rgba(211, 164, 121, 0.22);
          background: linear-gradient(150deg, #1A5C5F 0%, #124446 48%, #0B3234 100%);
        }
        .zvr-mark svg {
          display: block;
          width: 100%;
          height: 100%;
        }
        .zvr-sheen {
          position: absolute;
          top: -30%;
          left: 0;
          width: 46%;
          height: 160%;
          background: linear-gradient(90deg, transparent, rgba(255, 238, 214, 0.42), transparent);
          filter: blur(6px);
          transform: translateX(-160%) rotate(18deg);
          animation: zvrSheen 3.4s cubic-bezier(0.4, 0, 0.2, 1) infinite;
          pointer-events: none;
          will-change: transform, opacity;
        }

        .zvr-frame {
          stroke-dasharray: 100;
          stroke-dashoffset: 100;
          animation: zvrFrame 3.4s cubic-bezier(0.45, 0, 0.2, 1) infinite;
        }
        .zvr-corner {
          animation: zvrDot 2.8s ease-in-out infinite;
        }
        .zvr-corner:nth-of-type(2) { animation-delay: 0.35s; }
        .zvr-corner:nth-of-type(3) { animation-delay: 0.7s; }
        .zvr-corner:nth-of-type(4) { animation-delay: 1.05s; }
        .zvr-z {
          stroke-dasharray: 100;
          stroke-dashoffset: 100;
          animation: zvrDrawZ 3.4s cubic-bezier(0.45, 0, 0.2, 1) infinite;
        }
        .zvr-z-spark {
          animation: zvrDot 2.2s ease-in-out infinite;
        }

        .zvr-copy {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
        }
        .zvr-brand {
          font: 600 10px/1 ${PJS};
          letter-spacing: 0.42em;
          padding-left: 0.42em;
          color: #B58A5E;
          animation: zvrBrand 3.4s ease-in-out infinite;
        }
        .zvr-scene.zvr-page .zvr-brand,
        .zvr-scene.zvr-overlay .zvr-brand,
        .zvr-scene.zvr-scene--dark .zvr-brand {
          color: #D9B58D;
        }
        .zvr-message {
          font-size: 15px;
          font-weight: 600;
          letter-spacing: 0.01em;
          color: inherit;
        }
        .zvr-sub {
          font-size: 12px;
          font-weight: 400;
          color: #557173;
          max-width: 320px;
        }
        .zvr-scene.zvr-page .zvr-sub,
        .zvr-scene.zvr-overlay .zvr-sub,
        .zvr-scene.zvr-scene--dark .zvr-sub {
          color: rgba(248, 255, 251, 0.72);
        }

        .zvr-progress {
          position: relative;
          width: 148px;
          height: 2px;
          border-radius: 999px;
          background: rgba(211, 164, 121, 0.24);
          overflow: hidden;
        }
        .zvr-progress-beam {
          position: absolute;
          inset: 0;
          width: 42%;
          border-radius: 999px;
          background: linear-gradient(90deg, transparent, #D3A479 45%, #F3DCC2 55%, #D3A479 65%, transparent);
          transform: translateX(-130%);
          animation: zvrBeam 1.7s cubic-bezier(0.5, 0, 0.5, 1) infinite;
          will-change: transform;
        }

        .zvr-compact .zvr-mark-wrap,
        .zvr-compact .zvr-mark {
          width: 34px;
          height: 34px;
        }
        .zvr-compact .zvr-mark {
          border-radius: 9px;
          box-shadow: 0 5px 14px rgba(4, 26, 28, 0.24), inset 0 0 0 1px rgba(211, 164, 121, 0.22);
        }
        .zvr-compact .zvr-halo {
          inset: -10px;
        }
        .zvr-compact .zvr-scene {
          gap: 8px;
        }
        .zvr-compact .zvr-brand,
        .zvr-compact .zvr-sub,
        .zvr-compact .zvr-progress {
          display: none;
        }
        .zvr-compact .zvr-message {
          font-size: 12px;
          font-weight: 500;
        }

        @keyframes zvrDrawZ {
          0% { stroke-dashoffset: 100; opacity: 0.2; }
          34% { stroke-dashoffset: 0; opacity: 1; }
          72% { stroke-dashoffset: 0; opacity: 1; }
          100% { stroke-dashoffset: -100; opacity: 0.2; }
        }
        @keyframes zvrFrame {
          0% { stroke-dashoffset: 100; opacity: 0.35; }
          48% { stroke-dashoffset: 0; opacity: 0.95; }
          100% { stroke-dashoffset: -100; opacity: 0.35; }
        }
        @keyframes zvrHalo {
          0%, 100% { transform: scale(0.86); opacity: 0.4; }
          50% { transform: scale(1.08); opacity: 0.8; }
        }
        @keyframes zvrSheen {
          0% { transform: translateX(-160%) rotate(18deg); opacity: 0; }
          22% { opacity: 0.7; }
          55% { transform: translateX(220%) rotate(18deg); opacity: 0; }
          100% { transform: translateX(220%) rotate(18deg); opacity: 0; }
        }
        @keyframes zvrBeam {
          0% { transform: translateX(-130%); }
          100% { transform: translateX(330%); }
        }
        @keyframes zvrDot {
          0%, 100% { opacity: 0.3; transform: scale(0.75); }
          50% { opacity: 1; transform: scale(1); }
        }
        @keyframes zvrBrand {
          0%, 100% { letter-spacing: 0.42em; opacity: 0.65; }
          50% { letter-spacing: 0.5em; opacity: 0.95; }
        }

        @media (max-width: 640px) {
          .zvr-mark-wrap,
          .zvr-mark {
            width: 78px;
            height: 78px;
          }
          .zvr-mark {
            border-radius: 18px;
          }
          .zvr-message {
            font-size: 14px;
          }
          .zvr-progress {
            width: 120px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .zvr-halo,
          .zvr-frame,
          .zvr-corner,
          .zvr-z,
          .zvr-z-spark,
          .zvr-sheen,
          .zvr-progress-beam,
          .zvr-brand {
            animation: none !important;
          }
          .zvr-z,
          .zvr-frame {
            stroke-dashoffset: 0 !important;
            opacity: 1 !important;
          }
          .zvr-sheen {
            display: none;
          }
          .zvr-progress-beam {
            transform: translateX(70%) !important;
          }
        }
      `}</style>

      <div
        className={`zvr-scene zvr-${variant}${isInline && tone === "onDark" ? " zvr-scene--dark" : ""}${isCompact ? " zvr-compact" : ""}`}
      >
        <div className="zvr-mark-wrap" aria-hidden="true">
          <span className="zvr-halo" />
          <div className="zvr-mark">
            <svg viewBox="0 0 96 96" fill="none">
              <defs>
                <linearGradient id={`zvr-gold-${gradientId}`} x1="14" y1="12" x2="82" y2="84" gradientUnits="userSpaceOnUse">
                  <stop offset="0" stopColor="#F3DCC2" />
                  <stop offset="0.48" stopColor="#D3A479" />
                  <stop offset="1" stopColor="#B58A5E" />
                </linearGradient>
              </defs>

              {/* Architectural gold frame that draws itself */}
              <rect
                className="zvr-frame"
                x="9"
                y="9"
                width="78"
                height="78"
                rx="15"
                pathLength={100}
                stroke={`url(#zvr-gold-${gradientId})`}
                strokeWidth="1.3"
                opacity="0.85"
              />

              {/* Gold corner accents */}
              <g stroke="#D3A479" strokeWidth="1.7" strokeLinecap="round" className="zvr-corner">
                <path d="M17 24V18.5C17 17.12 18.12 16 19.5 16H25" />
              </g>
              <g stroke="#D3A479" strokeWidth="1.7" strokeLinecap="round" className="zvr-corner">
                <path d="M79 24V18.5C79 17.12 77.88 16 76.5 16H71" />
              </g>
              <g stroke="#D3A479" strokeWidth="1.7" strokeLinecap="round" className="zvr-corner">
                <path d="M17 72V77.5C17 78.88 18.12 80 19.5 80H25" />
              </g>
              <g stroke="#D3A479" strokeWidth="1.7" strokeLinecap="round" className="zvr-corner">
                <path d="M79 72V77.5C79 78.88 77.88 80 76.5 80H71" />
              </g>

              {/* Brand Z drawn with a gold line */}
              <path
                className="zvr-z"
                d="M32 33H64L32 63H64"
                pathLength={100}
                stroke={`url(#zvr-gold-${gradientId})`}
                strokeWidth="4.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Tiny roof diamond */}
              <rect
                className="zvr-z-spark"
                x="44.5"
                y="21.5"
                width="7"
                height="7"
                rx="1"
                transform="rotate(45 48 25)"
                fill="#E7C9A6"
              />
            </svg>
            <span className="zvr-sheen" />
          </div>
        </div>

        <div className="zvr-copy">
          <span className="zvr-brand">ZVISORY</span>
          <span className="zvr-message">{message}</span>
          {subMessage && <span className="zvr-sub">{subMessage}</span>}
        </div>

        <div className="zvr-progress" aria-hidden="true">
          <span className="zvr-progress-beam" />
        </div>
      </div>
    </div>
  );
}
