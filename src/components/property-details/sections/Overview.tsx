import type { ProjectHighlight } from "@/models/project";

interface OverviewProps {
  description: string;
  highlights: ProjectHighlight[];
}

const HK = 'var(--font-hk, "Hanken Grotesk"), system-ui, sans-serif';

export function Overview({ description, highlights }: OverviewProps) {
  if (!description && highlights.length === 0) return null;

  const tiles = highlights.slice(0, 4);

  return (
    <section
      className="pd-overview-section"
      style={{
        width: "100%",
        background: "var(--color-secondary, #124446)",
        boxSizing: "border-box",
      }}
    >
      <div
        className="pd-overview-inner"
        style={{
          maxWidth: 1440,
          margin: "0 auto",
          padding: "64px 100px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          boxSizing: "border-box",
        }}
      >
        {description && (
          <p
            className="pd-overview-text"
            style={{
              margin: 0,
              flex: 1,
              paddingRight: 40,
              fontFamily: HK,
              fontSize: 20,
              fontWeight: 400,
              lineHeight: "normal",
              color: "var(--color-primary, #F8FFFB)",
              whiteSpace: "pre-line",
            }}
          >
            {description}
          </p>
        )}

        {tiles.length > 0 && (
          <div
            className="pd-overview-tiles"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, auto)",
              gap: 40,
              paddingLeft: 40,
              flexShrink: 0,
              alignItems: "center",
            }}
          >
            {tiles.map((tile, idx) => (
              <div
                key={idx}
                className="pd-overview-tile"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 16,
                  alignItems: "center",
                  padding: 16,
                  minWidth: 150,
                  boxSizing: "border-box",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  className="pd-overview-tile-icon"
                  src={tile.icon || "/property-details/icons/Vector--14-249.svg"}
                  alt=""
                  width={40}
                  height={40}
                  style={{ width: 40, height: 40, objectFit: "contain" }}
                />
                <span
                  className="pd-overview-tile-label"
                  style={{
                    fontFamily: HK,
                    fontSize: 16,
                    fontWeight: 600,
                    lineHeight: "normal",
                    color: "var(--color-primary, #F8FFFB)",
                    whiteSpace: "nowrap",
                  }}
                >
                  {tile.label}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
