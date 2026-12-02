"use client";

import Link from "next/link";

interface Props {
  currentCity: string;
}

export function PropertyTopSearches({ currentCity }: Props) {
  const searchGroups = [
    {
      title: `Popular Searches in ${currentCity}`,
      links: [
        { label: `Luxury Projects in ${currentCity}`, href: `/search?city=${encodeURIComponent(currentCity)}&category=Luxury` },
        { label: `New Launches in ${currentCity}`, href: `/search?city=${encodeURIComponent(currentCity)}&status=New+Launch` },
        { label: `Ready to Move Apartments in ${currentCity}`, href: `/search?city=${encodeURIComponent(currentCity)}&status=Ready+To+Move-In` },
        { label: `Penthouses in ${currentCity}`, href: `/search?city=${encodeURIComponent(currentCity)}&propertyType=Apartments` },
      ],
    },
    {
      title: "Major Metro Corridors",
      links: [
        { label: "Luxury Apartments in Gurugram", href: "/search?city=Gurugram" },
        { label: "Ultra Luxury Flats in Mumbai", href: "/search?city=Mumbai" },
        { label: "Premium Developments in New Delhi", href: "/search?city=Delhi" },
        { label: "High-Rise Enclaves in Noida", href: "/search?city=Noida" },
      ],
    },
    {
      title: "Explore by Typology",
      links: [
        { label: "3 BHK Luxury Residences", href: "/search?unitConfig=3+BHK" },
        { label: "4 BHK Ultra Luxury Suites", href: "/search?unitConfig=4+BHK" },
        { label: "Flagship Sky Villas", href: "/search?category=Luxury" },
        { label: "Gated Community Enclaves", href: "/search?category=Luxury" },
      ],
    },
  ];

  return (
    <section className="hidden lg:block w-full bg-[#F8FFFB] py-14 border-t border-slate-200/80">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 xl:px-[120px] space-y-8">
        <h4 className="text-xl font-extrabold text-[#124446] tracking-tight">
          Top Property Searches &amp; Real Estate Guides
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {searchGroups.map((group, idx) => (
            <div key={idx} className="space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                {group.title}
              </span>
              <ul className="space-y-2 text-xs">
                {group.links.map((link, lIdx) => (
                  <li key={lIdx}>
                    <Link
                      href={link.href}
                      className="text-slate-700 hover:text-[#124446] hover:underline font-medium transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
