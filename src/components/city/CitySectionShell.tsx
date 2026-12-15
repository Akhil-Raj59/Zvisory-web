import type { ReactNode } from "react";

interface CitySectionProps {
  title: string;
  variant?: "light" | "dark";
  className?: string;
  children: ReactNode;
}

/**
 * Section frame shared by every City Page block. Keeps the alternating
 * background, centered heading and spacing from the Figma spec in one place.
 */
export function CitySection({ title, variant = "light", className = "", children }: CitySectionProps) {
  return (
    <section className={`city-section city-section--${variant} ${className}`.trim()}>
      <h2 className="city-section__heading">{title}</h2>
      {children}
    </section>
  );
}

export function CitySectionEmpty({ message }: { message: string }) {
  return <p className="city-empty">{message}</p>;
}

export function formatProjectCount(count: number): string {
  return `${count} ${count === 1 ? "Project" : "Projects"}`;
}
