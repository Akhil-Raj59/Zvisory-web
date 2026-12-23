// Fallback developer logos mapped only to matching existing assets.
// Do not add unrelated or random logos here.
const FALLBACK_LOGOS: Record<string, string> = {
  birla: "/figma-assets/Top developers/Birla.svg",
  prestige: "/figma-assets/Top developers/eagle_and_circle_(Prestige).png",
  godrej: "/figma-assets/Top developers/godrej-properties-seeklogo.png",
};

export function getDeveloperLogo(name?: string, logo?: string): string {
  if (logo && logo.trim()) return logo.trim();
  const key = (name || "").toLowerCase();
  for (const [token, asset] of Object.entries(FALLBACK_LOGOS)) {
    if (key.includes(token)) return asset;
  }
  return "";
}

export function getDeveloperInitials(name?: string): string {
  return (name || "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}