"use client";

import { useState } from "react";
import { Project } from "@/models/project";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ContactModal } from "@/components/layout/ContactModal";
import { PropertyHeroSection } from "./PropertyHeroSection";
import { PropertyOverviewBand } from "./PropertyOverviewBand";
import { PropertyFloorPlans } from "./PropertyFloorPlans";
import { PropertyMortgageCalculator } from "./PropertyMortgageCalculator";
import { PropertyReraAndDocuments } from "./PropertyReraAndDocuments";
import { PropertyLocationConnectivity } from "./PropertyLocationConnectivity";
import { PropertyAmenities } from "./PropertyAmenities";
import { PropertyVirtualTour } from "./PropertyVirtualTour";
import { PropertyNearbyComparison } from "./PropertyNearbyComparison";
import { PropertyStickyEnquiryRail } from "./PropertyStickyEnquiryRail";
import { PropertySimilarCarousel } from "./PropertySimilarCarousel";
import { PropertyFaqAccordion } from "./PropertyFaqAccordion";
import { PropertyTopSearches } from "./PropertyTopSearches";
import { PropertyAdvisorCallout } from "./PropertyAdvisorCallout";
import { PropertyMobileActionBar } from "./PropertyMobileActionBar";

interface Props {
  project: Project;
  similar: Project[];
}

export function PropertyDetailView({ project, similar }: Props) {
  const [contactOpen, setContactOpen] = useState(false);
  const [modalContextNote, setModalContextNote] = useState<string>("");

  const handleOpenContactModal = (note?: string) => {
    setModalContextNote(note || "");
    setContactOpen(true);
  };

  const scrollToEnquiry = () => {
    const el = document.getElementById("enquiry-rail");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    } else {
      handleOpenContactModal();
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FFFB] text-slate-900 font-sans selection:bg-[#D3A479] selection:text-[#124446]">
      {/* 1. Header */}
      <Header />

      <main className="flex-1 w-full flex flex-col">
        {/* 2. Hero Section: Gallery + Property Facts + Actions */}
        <PropertyHeroSection
          project={project}
          onEnquireClick={scrollToEnquiry}
        />

        {/* 3. Project Overview & Highlights (Dark Teal Full-Width Band) */}
        <PropertyOverviewBand project={project} />

        {/* 4. Floor Plans & Mortgage Calculator Band */}
        <section className="w-full bg-[#F8FFFB] py-14 sm:py-20 border-b border-slate-200/80">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 xl:px-[120px]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
              {/* Floor Plans: 700px on desktop (7 cols) */}
              <div className="lg:col-span-7">
                <PropertyFloorPlans
                  floorPlans={project.floorPlans}
                  onEnquirePlan={(planName) =>
                    handleOpenContactModal(`Requested Floor Plan & Pricing for ${planName}`)
                  }
                />
              </div>

              {/* Mortgage Calculator: 500px on desktop (5 cols) */}
              <div className="lg:col-span-5">
                <PropertyMortgageCalculator
                  initialPriceRaw={project.priceRaw}
                  projectTitle={project.title}
                />
              </div>
            </div>
          </div>
        </section>

        {/* 5. RERA Details & Property Documents (Dark Teal Full-Width Band) */}
        <PropertyReraAndDocuments
          reraNumber={project.reraNumber}
          projectTitle={project.title}
          city={project.city}
          documents={project.documents}
        />

        {/* 6. Main Content Band: Left (Location, Amenities, VR, Comparison) + Right (Sticky Enquiry Rail) */}
        <section className="w-full bg-[#F8FFFB] py-14 sm:py-20">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 xl:px-[120px]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              {/* Left Column (Location, Amenities, VR, Comparison): 750px on desktop (7-8 cols) */}
              <div className="lg:col-span-7 xl:col-span-8 space-y-10 sm:space-y-12">
                {/* Location & Connectivity */}
                <PropertyLocationConnectivity
                  locationAdvantages={project.locationAdvantages}
                  locationMapUrl={project.contact?.locationMapUrl}
                  projectTitle={project.title}
                  locationText={project.location || (project.locality ? `${project.locality}, ${project.city}` : project.city)}
                />

                {/* Amenities */}
                <PropertyAmenities amenities={project.amenities} />

                {/* Virtual Tour */}
                <PropertyVirtualTour
                  projectTitle={project.title}
                  previewImage={project.gallery?.images?.[1] || project.bannerUrl || project.image}
                  onScheduleTourClick={() =>
                    handleOpenContactModal("Requested Guided 360° Virtual Walkthrough")
                  }
                />

                {/* Nearby Projects Comparison */}
                <PropertyNearbyComparison
                  currentProject={project}
                  similarProjects={similar}
                />
              </div>

              {/* Right Column: Sticky Enquiry Rail: 418px on desktop (4-5 cols) */}
              <div className="lg:col-span-5 xl:col-span-4">
                <PropertyStickyEnquiryRail project={project} />
              </div>
            </div>
          </div>
        </section>

        {/* 7. Similar Properties Carousel */}
        <PropertySimilarCarousel
          similarProjects={similar}
          city={project.city}
        />

        {/* 8. FAQ Accordion (Dark Teal Full-Width Band) */}
        <PropertyFaqAccordion
          faqs={project.faqs}
          projectTitle={project.title}
        />

        {/* 9. Top Property Searches (Desktop SEO Directory) */}
        <PropertyTopSearches currentCity={project.city} />

        {/* 10. Speak to an Advisor Callout Banner */}
        <PropertyAdvisorCallout
          phone={project.contact?.phone}
          onSpeakToAdvisorClick={() => handleOpenContactModal("General Advisor Consultation")}
        />
      </main>

      {/* 11. Footer */}
      <Footer />

      {/* 12. Mobile Floating Action Bar */}
      <PropertyMobileActionBar
        phone={project.contact?.phone}
        price={project.startingPrice}
        onEnquireClick={scrollToEnquiry}
      />

      {/* 13. Contact Modal Trigger */}
      {contactOpen && (
        <ContactModal
          onClose={() => setContactOpen(false)}
          projectContext={{
            projectId: (project as any).id || (project as any)._id || project.slug,
            projectName: project.title,
            projectSlug: project.slug,
            city: project.city,
            developer: project.developer,
            projectUrl: typeof window !== "undefined" ? window.location.href : "",
            formType: "property_modal",
            formLocation: modalContextNote ? `property_${modalContextNote.toLowerCase().replace(/\s+/g, "_")}` : "property_detail_modal",
          }}
        />
      )}
    </div>
  );
}
