interface SectionHeadingProps {
  children: React.ReactNode;
  variant?: "dark" | "light";
  align?: "center" | "left";
}

export function SectionHeading({
  children,
  variant = "dark",
  align = "center",
}: SectionHeadingProps) {
  return (
    <h2
      style={{
        margin: 0,
        fontFamily: 'var(--font-pjs, "Plus Jakarta Sans"), system-ui, sans-serif',
        fontSize: 32,
        fontWeight: 600,
        lineHeight: "normal",
        letterSpacing: 0,
        color:
          variant === "light"
            ? "var(--color-primary, #F8FFFB)"
            : "var(--color-secondary, #124446)",
        textAlign: align,
        width: "100%",
      }}
    >
      {children}
    </h2>
  );
}
