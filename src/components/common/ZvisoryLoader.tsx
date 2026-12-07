"use client";

const HK = 'var(--font-hk, "Hanken Grotesk"), system-ui, sans-serif';

interface ZvisoryLoaderProps {
  message?: string;
  subMessage?: string;
  variant?: "inline" | "page" | "overlay";
  minHeight?: number | string;
}

export function ZvisoryLoader({
  message = "Loading properties...",
  subMessage,
  variant = "inline",
  minHeight,
}: ZvisoryLoaderProps) {
  const isPage = variant === "page";
  const isOverlay = variant === "overlay";

  return (
    <div
      role="status"
      aria-live="polite"
      style={
        isOverlay
          ? {
              position: "fixed",
              inset: 0,
              zIndex: 9999,
              background: "rgba(248, 255, 251, 0.86)",
              backdropFilter: "blur(6px)",
              WebkitBackdropFilter: "blur(6px)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 16,
              padding: "24px",
              fontFamily: HK,
              boxSizing: "border-box",
            }
          : {
              width: "100%",
              minHeight: minHeight ?? (isPage ? "65vh" : 260),
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 16,
              padding: isPage ? "48px 24px" : "36px 24px",
              background: isPage ? "#F8FFFB" : "transparent",
              fontFamily: HK,
              boxSizing: "border-box",
            }
      }
    >
      <style>{`
        @keyframes zvisorySpin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes zvisoryPulse {
          0%, 100% { transform: scale(0.92); opacity: 0.75; }
          50% { transform: scale(1.06); opacity: 1; }
        }
      `}</style>

      {/* Brand Ring + Architectural Roof Emblem */}
      <div
        style={{
          position: "relative",
          width: 56,
          height: 56,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "50%",
            border: "2.5px solid rgba(18, 68, 70, 0.14)",
            borderTopColor: "#124446",
            borderRightColor: "#D3A479",
            animation: "zvisorySpin 0.95s cubic-bezier(0.55, 0.15, 0.45, 0.85) infinite",
          }}
        />

        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: "50%",
            background: "#124446",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 4px 12px rgba(18, 68, 70, 0.18)",
            animation: "zvisoryPulse 1.6s ease-in-out infinite",
          }}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#D3A479"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 10.5L12 3l9 7.5" />
            <path d="M5 9.5V20h14V9.5" />
            <path d="M9.5 20v-6h5v6" />
          </svg>
        </div>
      </div>

      <div style={{ textAlign: "center", display: "flex", flexDirection: "column", gap: 4 }}>
        <span
          style={{
            fontSize: 15,
            fontWeight: 600,
            color: "#124446",
            letterSpacing: "0.01em",
          }}
        >
          {message}
        </span>
        {subMessage && (
          <span
            style={{
              fontSize: 12,
              fontWeight: 400,
              color: "#557173",
            }}
          >
            {subMessage}
          </span>
        )}
      </div>
    </div>
  );
}