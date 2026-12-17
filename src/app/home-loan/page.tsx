"use client";

import { useEffect, useMemo, useState } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { HomeLoanHero } from "@/components/home-loan/HomeLoanHero";
import { ProjectSearchRow } from "@/components/home-loan/ProjectSearchRow";
import { SelectedPropertyCard } from "@/components/home-loan/SelectedPropertyCard";
import { HomeLoanCalculator } from "@/components/home-loan/HomeLoanCalculator";
import { HowItWorks } from "@/components/home-loan/HowItWorks";
import { BankSection } from "@/components/home-loan/BankSection";
import { HomeLoanFaq } from "@/components/home-loan/HomeLoanFaq";
import {
  MOCK_BANKS,
  MOCK_CITIES,
  MOCK_FAQS,
  type HomeLoanBank,
  type HomeLoanProject,
} from "@/components/home-loan/homeLoanData";
import { projectService } from "@/services/projectService";
import { mapProjectToHomeLoan } from "@/services/homeLoanProjectService";
import { bankService } from "@/services/bankService";
import "@/components/home-loan/home-loan.css";

export default function HomeLoanPage() {
  const [cities, setCities] = useState<string[]>(MOCK_CITIES);
  const [city, setCity] = useState("");
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<HomeLoanProject[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<HomeLoanProject | null>(null);
  const [selectedChip, setSelectedChip] = useState(0);
  const [fillTrigger, setFillTrigger] = useState(0);
  const [banks, setBanks] = useState<HomeLoanBank[]>(MOCK_BANKS);

  // Active banks from admin. If the API returns zero banks (or fails), keep the 5 gold placeholder tiles.
  useEffect(() => {
    let cancelled = false;
    bankService.getActiveBanks().then((list) => {
      if (!cancelled && list.length > 0) setBanks(list);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // City list from the existing project API (with local fallback inside the service)
  useEffect(() => {
    let cancelled = false;
    projectService
      .getFilterOptions()
      .then((opts) => {
        if (!cancelled && opts.cities?.length) setCities(opts.cities);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  // Debounced typeahead search
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2 || (selected && q === selected.title)) {
      setSuggestions([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const projects = await projectService.getAllProjects({
          city: city || undefined,
          searchQuery: q,
          limit: 8,
        });
        if (!cancelled) {
          setSuggestions(projects.map(mapProjectToHomeLoan));
        }
      } catch {
        if (!cancelled) setSuggestions([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, city, selected]);

  const handleCityChange = (nextCity: string) => {
    setCity(nextCity);
    setSelected(null);
    setSelectedChip(0);
    setOpen(false);
  };

  const handleQueryChange = (nextQuery: string) => {
    setQuery(nextQuery);
    setOpen(true);
  };

  const handleSelect = (project: HomeLoanProject) => {
    setSelected(project);
    setSelectedChip(0);
    setQuery(project.title);
    setSuggestions([]);
    setOpen(false);
    setFillTrigger((n) => n + 1);
  };

  const handleSelectChip = (idx: number) => {
    setSelectedChip(idx);
    setFillTrigger((n) => n + 1);
  };

  const propertyPrice = useMemo(() => {
    if (!selected) return null;
    const chip = selected.configs[selectedChip] ?? selected.configs[0];
    const price = chip?.price ?? selected.price;
    return price > 0 ? price : null;
  }, [selected, selectedChip]);

  return (
    <div className="hl-page min-h-screen flex flex-col">
      <Header />

      <main className="flex-1">
        <HomeLoanHero />

        <div className="hl-main">
          <ProjectSearchRow
            cities={cities}
            city={city}
            query={query}
            suggestions={suggestions}
            loading={loading}
            open={open}
            onCityChange={handleCityChange}
            onQueryChange={handleQueryChange}
            onFocus={() => setOpen(true)}
            onSelect={handleSelect}
            onClose={() => setOpen(false)}
          />
          <SelectedPropertyCard
            project={selected}
            selectedChip={selectedChip}
            onSelectChip={handleSelectChip}
          />
          <HomeLoanCalculator propertyPrice={propertyPrice} fillTrigger={fillTrigger} />
          <HowItWorks variant="dark" />
        </div>

        <HowItWorks variant="light" />
        <BankSection banks={banks} />
        <HomeLoanFaq faqs={MOCK_FAQS} />
      </main>

      <Footer />
    </div>
  );
}
