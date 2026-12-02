"use client";

import { useState } from "react";
import type { Project } from "@/models/project";
import type { PropertyDetailsViewModel } from "@/lib/propertyDetailsMapper";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { TopPropertySearches } from "@/components/home/TopPropertySearches";
import { ContactModal, type ContactModalProjectContext } from "@/components/layout/ContactModal";
import { Hero } from "./sections/Hero";
import { Overview } from "./sections/Overview";
import { FloorPlan } from "./sections/FloorPlan";
import { MortgageCalculator } from "./sections/MortgageCalculator";
import { ReraDocuments } from "./sections/ReraDocuments";
import { Location } from "./sections/Location";
import { Amenities } from "./sections/Amenities";
import { Vr } from "./sections/Vr";
import { CompareProjects } from "./sections/CompareProjects";
import { EnquireForm } from "./sections/EnquireForm";
import { SimilarProperties } from "./sections/SimilarProperties";
import { Faq } from "./sections/Faq";
import { AdvisorCallout } from "./sections/AdvisorCallout";
import "./property-details.css";

interface PropertyDetailsViewProps {
  vm: PropertyDetailsViewModel;
}

export function PropertyDetailsView({ vm }: PropertyDetailsViewProps) {
  const [modalContext, setModalContext] = useState<ContactModalProjectContext | null>(null);

  const openModalForCurrent = (formLocation: string) => {
    setModalContext({
      projectId: vm.id,
      projectName: vm.title,
      projectSlug: vm.slug,
      city: vm.city,
      developer: vm.developer,
      projectUrl: typeof window !== "undefined" ? window.location.href : "",
      formType: "property_modal",
      formLocation,
    });
  };

  const openModalForSimilar = (project: Project) => {
    setModalContext({
      projectId: project._id || project.id,
      projectName: project.title,
      projectSlug: project.slug,
      city: project.city,
      developer: project.developer,
      projectUrl: typeof window !== "undefined" ? `${window.location.origin}/properties/${project.slug}` : "",
      formType: "project_card_enquiry",
      formLocation: "property_detail_similar_section",
    });
  };

  const showFloorPlan = vm.floorPlans.length > 0;
  const showMainLeftCol =
    vm.locationCategories.length > 0 ||
    Boolean(vm.locationMapUrl) ||
    vm.amenities.length > 0 ||
    Boolean(vm.vrTourUrl || vm.vrPreviewImage) ||
    vm.nearbyProjects.length > 0;

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "var(--color-primary, #F8FFFB)" }}>
      <Header />

      <main className="pd-main" style={{ flex: 1, width: "100%", display: "flex", flexDirection: "column" }}>
        <Hero vm={vm} onEnquireClick={() => openModalForCurrent("property_hero_enquire")} />

        <Overview description={vm.overviewDescription} highlights={vm.overviewHighlights} />

        {/* Floor Plan + Mortgage Calculator */}
        <section className="pd-fp-calc-section" style={{ width: "100%", background: "var(--color-primary, #F8FFFB)" }}>
          <div
            className="pd-fp-calc-inner"
            style={{
              maxWidth: 1440,
              margin: "0 auto",
              padding: "56px 120px 80px",
              display: "flex",
              justifyContent: showFloorPlan ? "space-between" : "center",
              alignItems: "flex-start",
              boxSizing: "border-box",
            }}
          >
            {showFloorPlan && <FloorPlan plans={vm.floorPlans} />}
            <MortgageCalculator initialPriceRaw={vm.priceRaw} />
          </div>
        </section>

        <ReraDocuments
          reraNumber={vm.reraNumber}
          reraUrl={vm.reraUrl}
          projectTitle={vm.title}
          documents={vm.documents}
        />

        {/* Main 2-column block: Location, Amenities, VR, Compare | Sticky Enquire Now */}
        <section className="pd-main-section" style={{ width: "100%", background: "var(--color-primary, #F8FFFB)" }}>
          <div
            className="pd-main-two-col"
            style={{
              maxWidth: 1440,
              margin: "0 auto",
              padding: "0 120px 64px",
              display: "flex",
              gap: 32,
              alignItems: "flex-start",
              justifyContent: "space-between",
              boxSizing: "border-box",
            }}
          >
            {showMainLeftCol && (
              <div className="pd-main-left" style={{ width: 750, minWidth: 0, display: "flex", flexDirection: "column" }}>
                <Location
                  categories={vm.locationCategories}
                  mapUrl={vm.locationMapUrl}
                  projectTitle={vm.title}
                  address={vm.address}
                />
                <Amenities amenities={vm.amenities} />
                <Vr
                  vrTourUrl={vm.vrTourUrl}
                  vrPreviewImage={vm.vrPreviewImage}
                  projectTitle={vm.title}
                  onRequestTour={() => openModalForCurrent("property_vr_tour")}
                />
                <CompareProjects projectTitle={vm.title} nearbyProjects={vm.nearbyProjects} />
              </div>
            )}

            <div className="pd-enquire-wrapper" style={{ width: 418, paddingLeft: 10, boxSizing: "border-box", flexShrink: 0, position: "sticky", top: 90 }}>
              <EnquireForm vm={vm} />
            </div>
          </div>
        </section>

        <SimilarProperties
          projects={vm.similarProjects}
          city={vm.city}
          cityProjectCount={vm.cityProjectCount}
          onEnquireProject={openModalForSimilar}
        />

        <Faq faqs={vm.faqs} />

        <AdvisorCallout onSpeakToAdvisor={() => openModalForCurrent("property_advisor_callout")} />

        <div className="pd-top-searches-wrap">
          <TopPropertySearches />
        </div>
      </main>

      <Footer />

      {modalContext && (
        <ContactModal onClose={() => setModalContext(null)} projectContext={modalContext} />
      )}
    </div>
  );
}
