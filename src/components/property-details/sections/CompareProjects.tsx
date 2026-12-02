import Link from "next/link";
import type { NearbyComparisonItem } from "@/lib/propertyDetailsMapper";
import { SectionHeading } from "../shared/SectionHeading";

interface CompareProjectsProps {
  projectTitle: string;
  nearbyProjects: NearbyComparisonItem[];
}

const HK = 'var(--font-hk, "Hanken Grotesk"), system-ui, sans-serif';

const FEATURE_ROWS: { label: string; key: keyof NearbyComparisonItem }[] = [
  { label: "Property Type", key: "propertyType" },
  { label: "Configuration", key: "configuration" },
  { label: "Area", key: "area" },
  { label: "Possession", key: "possession" },
  { label: "Amenities", key: "amenities" },
];

export function CompareProjects({ projectTitle, nearbyProjects }: CompareProjectsProps) {
  if (!nearbyProjects || nearbyProjects.length === 0) return null;

  const projects = nearbyProjects.slice(0, 3);

  return (
    <div
      className="pd-compare"
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 56,
        paddingTop: 64,
      }}
    >
      <SectionHeading>{projectTitle} vs Nearby Projects</SectionHeading>

      <div
        className="no-scrollbar"
        style={{
          border: "1px solid var(--color-gold, #D3A479)",
          borderRadius: "var(--radius-card, 8px)",
          padding: 16,
          overflowX: "auto",
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          boxSizing: "border-box",
        }}
      >
        {/* Left Features Column */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 32,
            paddingRight: 8,
            flexShrink: 0,
          }}
        >
          <h3
            style={{
              margin: 0,
              fontFamily: HK,
              fontSize: 16,
              fontWeight: 600,
              lineHeight: "21px",
              color: "var(--color-secondary, #124446)",
            }}
          >
            Features
          </h3>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {FEATURE_ROWS.map((row) => (
              <div
                key={row.key}
                style={{
                  display: "flex",
                  gap: 8,
                  alignItems: "center",
                  height: 24,
                  fontFamily: HK,
                  fontSize: 16,
                  fontWeight: 600,
                  color: "var(--color-secondary, #124446)",
                  whiteSpace: "nowrap",
                }}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1E1E1E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                  <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5z" />
                </svg>
                <span>{row.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Nearby Project Columns */}
        {projects.map((proj, pIdx) => {
          const isLast = pIdx === projects.length - 1;
          return (
            <div
              key={proj.slug}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 32,
                alignItems: "center",
                padding: isLast ? "0 0 0 8px" : "0 8px",
                minWidth: 160,
                maxWidth: 185,
              }}
            >
              <Link
                href={`/properties/${proj.slug}`}
                style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, textDecoration: "none" }}
              >
                <div
                  style={{
                    width: 160,
                    height: 90,
                    background: "var(--color-gold, #D3A479)",
                    borderRadius: "var(--radius-card, 8px)",
                    overflow: "hidden",
                  }}
                >
                  {proj.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={proj.image}
                      alt={proj.title}
                      style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                    />
                  )}
                </div>

                <span
                  title={proj.title}
                  style={{
                    fontFamily: HK,
                    fontSize: 16,
                    fontWeight: 600,
                    lineHeight: "21px",
                    color: "var(--color-secondary, #124446)",
                    textAlign: "center",
                    maxWidth: 160,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {proj.title}
                </span>
              </Link>

              <div style={{ display: "flex", flexDirection: "column", gap: 16, alignItems: "center", width: "100%" }}>
                {FEATURE_ROWS.map((row) => {
                  const val = proj[row.key] || "On Request";
                  return (
                  <span
                    key={row.key}
                    title={val}
                    style={{
                      display: "block",
                      width: "100%",
                      height: 24,
                      lineHeight: "24px",
                      fontFamily: HK,
                      fontSize: 16,
                      fontWeight: 400,
                      color: "var(--color-secondary, #124446)",
                      textAlign: "center",
                      maxWidth: 165,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {val}
                  </span>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
