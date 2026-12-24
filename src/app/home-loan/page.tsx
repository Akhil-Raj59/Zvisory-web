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
import {
  mapProjectSuggestionToHomeLoan,
  mapProjectToHomeLoan,
} from "@/services/homeLoanProjectService";
import { bankService } from "@/services/bankService";
import type { SearchSuggestion } from "@/models/search";
import "@/components/home-loan/home-loan.css";

export default function HomeLoanPage() {
  const [cities, setCities] = useState<string[]>(MOCK_CITIES);
  const [city, setCity] = useState("");
  const [query, setQuery] = useState("");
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

  const handleCityChange = (nextCity: string) => {
    setCity(nextCity);
    setSelected(null);
    setSelectedChip(0);
  };

  const handleQueryChange = (nextQuery: string) => {
    setQuery(nextQuery);
  };

  const applySelectedProject = (project: HomeLoanProject) => {
    setSelected(project);
    setSelectedChip(0);
    setQuery(project.title);
    setFillTrigger((n) => n + 1);
  };

  const handleSelectSuggestion = async (suggestion: SearchSuggestion): Promise<boolean> => {
    if (suggestion.type !== "project") return true;
    try {
      const project = await projectService.getProjectBySlug(suggestion.slug);
      applySelectedProject(
        project ? mapProjectToHomeLoan(project) : mapProjectSuggestionToHomeLoan(suggestion)
      );
    } catch {
      applySelectedProject(mapProjectSuggestionToHomeLoan(suggestion));
    }
    return true;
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
            selectedTitle={selected?.title}
            onCityChange={handleCityChange}
            onQueryChange={handleQueryChange}
            onSelectSuggestion={handleSelectSuggestion}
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
