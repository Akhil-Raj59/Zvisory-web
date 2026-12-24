import type { Project } from "@/models/project";
import type { ProjectSuggestion } from "@/models/search";
import type { HomeLoanConfigChip, HomeLoanProject } from "@/components/home-loan/homeLoanData";

/**
 * Parse an Indian price string like "₹ 9.10 Cr onwards", "45 Lakh", "₹1.5 Cr*"
 * into a numeric INR value. 1 Cr = 10,000,000; 1 Lakh = 100,000.
 */
export function parseIndianPrice(text: string | null | undefined): number {
  if (!text) return 0;
  const cleaned = text.replace(/,/g, "").replace(/₹/g, "").replace(/\*/g, " ");
  const match = cleaned.match(/(\d+(?:\.\d+)?)\s*(cr|crore|lakh|lacs|lac|l|ltr|million|mn)?/i);
  if (!match) return 0;

  const value = parseFloat(match[1]);
  if (!Number.isFinite(value)) return 0;

  const unit = (match[2] || "").toLowerCase();
  if (unit.startsWith("cr") || unit === "crore") return Math.round(value * 10000000);
  if (unit === "million" || unit === "mn") return Math.round(value * 1000000);
  if (unit === "l" || unit.startsWith("lac") || unit === "lakh" || unit === "ltr") {
    return Math.round(value * 100000);
  }
  if (value >= 100000) return Math.round(value);
  // Bare "9.1" without unit is treated as Crore (common in listing cards).
  if (value < 1000) return Math.round(value * 10000000);
  return Math.round(value);
}

function stripPricePrefix(text: string): string {
  return text
    .replace(/₹/g, "")
    .replace(/,/g, (m) => m)
    .replace(/\*/g, "")
    .replace(/\bonwards\b/gi, "")
    .replace(/starting\s*(at|from)/gi, "")
    .trim();
}

function formatCrore(price: number): string {
  if (price <= 0) return "Price On Request";
  if (price >= 10000000) return `${(price / 10000000).toFixed(2).replace(/\.00$/, "")} Cr`;
  if (price >= 100000) return `${(price / 100000).toFixed(2).replace(/\.00$/, "")} L`;
  return price.toLocaleString("en-IN");
}

function buildAreaLabel(unitSizes: string | undefined): string {
  if (!unitSizes) return "Area on request";
  const firstNumber = unitSizes.match(/[\d,]+/);
  if (!firstNumber) return unitSizes;
  return /\b(sq\.?\s*ft|sqft|sq\.?\s*yd)/i.test(unitSizes)
    ? `${firstNumber[0]} sq.ft.`
    : unitSizes;
}

function normalizeBhk(type: string): string {
  const clean = type.trim();
  return /^\d+$/.test(clean) ? `${clean} BHK` : clean;
}

function buildMobileTypes(unitTypes: string[]): string {
  const clean = unitTypes.map(normalizeBhk).filter(Boolean);
  if (clean.length === 0) return "Residences";
  const numbers = clean
    .map((u) => u.match(/(\d+)\s*BHK/i)?.[1])
    .filter((n): n is string => Boolean(n));
  if (numbers.length === clean.length && numbers.length > 0) {
    return `${numbers.join(" & ")} BHK Residences`;
  }
  return clean.join(" & ");
}

function buildMobilePrice(startingPrice: string, price: number): string {
  const base = startingPrice?.trim()
    ? stripPricePrefix(startingPrice)
    : formatCrore(price);
  if (!base || /price on request/i.test(base)) return "Price On Request";
  return `${startingPrice.includes("₹") ? "₹ " : "₹ "}${base} onwards`;
}

function buildConfigs(project: Project, price: number, priceLabel: string, areaLabel: string): HomeLoanConfigChip[] {
  const types = (project.unitType || []).map(normalizeBhk).filter(Boolean);
  const list = types.length > 0 ? types : ["3 BHK"];
  return list.map((bhk, idx) => ({
    id: `${project.slug || project.id}-${idx}`,
    bhk,
    priceLabel,
    price,
    area: areaLabel,
  }));
}

/**
 * Lightweight fallback mapping from a search suggestion when full project
 * details cannot be loaded. Keeps the Home Loan project selection usable.
 */
export function mapProjectSuggestionToHomeLoan(suggestion: ProjectSuggestion): HomeLoanProject {
  const price = parseIndianPrice(suggestion.startingPrice);
  const startingPrice = suggestion.startingPrice || "";
  const priceLabel =
    startingPrice && !/price on request/i.test(startingPrice)
      ? stripPricePrefix(startingPrice)
      : formatCrore(price);
  const areaLabel = "Area on request";
  const id = suggestion.slug || suggestion.id;
  return {
    id,
    title: suggestion.title,
    developer: suggestion.developer || "Developer",
    locality: suggestion.locality || suggestion.location || suggestion.city || "",
    rera: false,
    image: "/home-loan/project-image.png",
    possession: "On Request",
    price,
    priceLabel,
    configs: [{ id: `${id}-0`, bhk: "3 BHK", priceLabel, price, area: areaLabel }],
    mobileTypes: "Residences",
    mobilePrice: buildMobilePrice(startingPrice, price),
    mobileArea: areaLabel,
  };
}

/**
 * Map a Project (API/fallback data) to the Home Loan page card view model.
 * Uses numeric priceRaw when available; falls back to parsing startingPrice.
 */
export function mapProjectToHomeLoan(project: Project): HomeLoanProject {
  const price =
    typeof project.priceRaw === "number" && project.priceRaw > 0
      ? Math.round(project.priceRaw)
      : parseIndianPrice(project.startingPrice);

  const startingPrice = project.startingPrice || "";
  const priceLabel = startingPrice && !/price on request/i.test(startingPrice)
    ? stripPricePrefix(startingPrice)
    : formatCrore(price);

  const areaLabel = buildAreaLabel(project.unitSizes);
  const configs = buildConfigs(project, price, priceLabel, areaLabel);
  const img =
    project.image ||
    project.cardBanner ||
    project.bannerUrl ||
    "/home-loan/project-image.png";

  return {
    id: project.slug || project.id,
    title: project.title,
    developer: project.developer || "Developer",
    locality: project.locality || project.location || project.city || "",
    rera: Boolean(project.reraNumber),
    image: img,
    possession: project.possession || "On Request",
    price,
    priceLabel,
    configs,
    mobileTypes: buildMobileTypes(project.unitType || []),
    mobilePrice: buildMobilePrice(startingPrice, price),
    mobileArea: project.unitSizes || "Area on request",
  };
}
