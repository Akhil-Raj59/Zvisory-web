import type { ProjectDocument } from "@/models/project";
import { SectionHeading } from "../shared/SectionHeading";
import { DocTile } from "../shared/DocTile";

interface ReraDocumentsProps {
  reraNumber: string;
  reraUrl: string;
  projectTitle: string;
  documents: ProjectDocument[];
}

const HK = 'var(--font-hk, "Hanken Grotesk"), system-ui, sans-serif';

export function ReraDocuments({
  reraNumber,
  reraUrl,
  projectTitle,
  documents,
}: ReraDocumentsProps) {
  const hasRera = Boolean(reraNumber);
  const hasDocs = documents && documents.length > 0;
  if (!hasRera && !hasDocs) return null;

  return (
    <section
      className="pd-rera-docs-section"
      style={{
        width: "100%",
        background: "var(--color-secondary, #124446)",
        boxSizing: "border-box",
      }}
    >
      <div
        className="pd-rera-docs-inner"
        style={{
          maxWidth: 1440,
          margin: "0 auto",
          padding: "64px 120px 80px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 33,
          boxSizing: "border-box",
        }}
      >
        {/* Left: RERA Details */}
        {hasRera && (
          <div
            className="pd-rera-col"
            style={{
              flex: 1,
              paddingRight: 20,
              display: "flex",
              flexDirection: "column",
              gap: 56,
              alignItems: "center",
              minWidth: 0,
            }}
          >
            <SectionHeading variant="light">RERA Details</SectionHeading>

            <div
              className="pd-rera-card"
              style={{
                border: "1px solid var(--color-gold, #D3A479)",
                borderRadius: "var(--radius-card, 8px)",
                height: 166,
                padding: "24px 20px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: "100%",
                boxSizing: "border-box",
              }}
            >
              <div className="pd-rera-inner-row" style={{ display: "flex", gap: 17, alignItems: "center" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  className="pd-rera-qr"
                  src="/property-details/icons/Vector--14-370.svg"
                  alt="RERA QR"
                  width={75}
                  height={75}
                  style={{ width: 75, height: 75, flexShrink: 0 }}
                />
                <div
                  className="pd-rera-text"
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 4,
                    fontFamily: HK,
                    fontSize: 16,
                    lineHeight: "21px",
                    color: "var(--color-primary, #F8FFFB)",
                    minWidth: 0,
                    wordBreak: "break-word",
                  }}
                >
                  <span style={{ fontWeight: 600 }}>{reraNumber}</span>
                  <span style={{ fontWeight: 400 }}>{projectTitle}</span>
                  <span style={{ fontWeight: 400 }}>
                    Rera Url:{" "}
                    {reraUrl ? (
                      <a
                        href={reraUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: "var(--color-gold, #D3A479)", textDecoration: "underline" }}
                      >
                        {reraUrl.replace(/^https?:\/\//, "")}
                      </a>
                    ) : (
                      "Available at state RERA portal"
                    )}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Right: Property Documents */}
        {hasDocs && (
          <div
            className="pd-docs-col"
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              gap: 56,
              minWidth: 0,
            }}
          >
            <SectionHeading variant="light">Property Documents</SectionHeading>

            <div
              className="pd-docs-card"
              style={{
                border: "1px solid var(--color-gold, #D3A479)",
                borderRadius: "var(--radius-card, 8px)",
                padding: 20,
                display: "flex",
                flexDirection: "column",
                gap: 20,
                width: "100%",
                boxSizing: "border-box",
              }}
            >
              <div className="pd-docs-list" style={{ display: "flex", flexWrap: "wrap", gap: 20 }}>
                {documents.map((doc, idx) => (
                  <DocTile key={idx} doc={doc} minWidth={idx < 2 ? 240 : 220} />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
