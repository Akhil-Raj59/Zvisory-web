import type { ProjectDocument } from "@/models/project";

interface DocTileProps {
  doc: ProjectDocument;
  minWidth?: number;
}

export function DocTile({ doc, minWidth = 240 }: DocTileProps) {
  const metaText = [doc.type || "PDF", doc.size].filter(Boolean).join(" ");

  return (
    <a
      href={doc.url}
      target="_blank"
      rel="noopener noreferrer"
      download
      className="pd-doc-tile"
      style={{
        flex: 1,
        minWidth,
        background: "var(--color-primary, #F8FFFB)",
        borderRadius: "var(--radius-card, 8px)",
        padding: "8px 20px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        textDecoration: "none",
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 4, minWidth: 0 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/property-details/icons/docs_24dp_124446_FILL0_wght400_GRAD0_opsz24-1--14-1414-c64f2c18.svg"
          alt=""
          width={32}
          height={32}
          className="pd-doc-icon"
          style={{ width: 32, height: 32, flexShrink: 0 }}
        />
        <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
          <span
            className="pd-doc-name"
            style={{
              fontFamily: 'var(--font-hk, "Hanken Grotesk"), system-ui, sans-serif',
              fontSize: 16,
              fontWeight: 600,
              lineHeight: "21px",
              color: "var(--color-secondary, #124446)",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {doc.name}
          </span>
          <span
            style={{
              fontFamily: 'var(--font-hk, "Hanken Grotesk"), system-ui, sans-serif',
              fontSize: 12,
              fontWeight: 400,
              lineHeight: "15px",
              color: "var(--color-tertiary, #557173)",
            }}
          >
            {metaText}
          </span>
        </div>
      </div>

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/property-details/icons/download_24dp_124446_FILL0_wght400_GRAD0_opsz24-1--14-1417-e2d65458.svg"
        alt={`Download ${doc.name}`}
        width={32}
        height={32}
        className="pd-doc-dl"
        style={{ width: 32, height: 32, flexShrink: 0 }}
      />
    </a>
  );
}
