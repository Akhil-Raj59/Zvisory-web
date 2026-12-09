"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ContactModal } from "./ContactModal";
import { NavbarCityDropdown } from "./NavbarCityDropdown";
import { SavedPropertiesModal } from "@/components/modals/SavedPropertiesModal";
import { ComparePropertiesModal } from "@/components/modals/ComparePropertiesModal";
import { useSavedProperties } from "@/hooks/useSavedProperties";
import { useCompareProperties } from "@/hooks/useCompareProperties";
import { useAuth } from "@/components/auth/AuthProvider";

const hankenFont: React.CSSProperties = {
  fontFamily: 'var(--font-hanken, "Hanken Grotesk"), system-ui, sans-serif',
};

export function Header({
  user: propUser,
  mobileVariant = "default",
}: {
  user?: {
    fullName?: string;
    email?: string;
    role?: string;
    avatar?: { secure_url?: string };
  } | null;
  mobileVariant?: "default" | "home";
}) {
  const { user: authUser, logout, isLoading } = useAuth();
  // Prefer explicitly passed prop if present, else fall back to auth context
  const user = propUser !== undefined ? propUser : authUser;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [savedModalOpen, setSavedModalOpen] = useState(false);
  const [compareModalOpen, setCompareModalOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const { count: savedCount } = useSavedProperties();
  const { count: compareCount } = useCompareProperties();

  const getDashboardLink = () => {
    if (!user || !user.role) return "/login";
    const role = user.role.toUpperCase();
    if (role === "ADMIN") return "/admin/dashboard";
    if (role === "EMPLOYEE") return "/dashboard/employee";
    return "/dashboard/customer";
  };

  return (
    <>
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 40,
          background: "#124446",
          boxSizing: "border-box",
        }}
      >
        {/* ── DESKTOP LAYOUT (lg+) ── */}
        <div
          className="hidden lg:flex items-center justify-center px-6 lg:px-12 xl:px-[120px]"
          style={{
            height: "79px",
            boxSizing: "border-box",
            width: "100%",
          }}
        >
          {/* Inner row */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
            }}
          >
            {/* Logo — 120×40 Figma original */}
            <Link
              href="/"
              className="flex items-center"
              style={{
                width: 120,
                height: 40,
                textDecoration: "none",
              }}
            >
              <Image
                src="/figma-assets/header-banner/zvisory-logo-1.svg"
                alt="Zvisory"
                width={120}
                height={40}
                priority
                style={{ objectFit: "contain", width: 120, height: 40 }}
              />
            </Link>

            {/* Nav links */}
            <nav
              style={{
                display: "flex",
                gap: 32,
                alignItems: "center",
                padding: "4px 4px 6px",
              }}
            >
              <NavbarCityDropdown variant="desktop" />
              {[
                { label: "Projects", href: "/search" },
                { label: "Home Loan", href: "/home-loan" },
                { label: "About Us", href: "/about" },
              ].map(({ label, href }) => (
                <Link
                  key={href}
                  href={href}
                  style={{
                    ...hankenFont,
                    fontWeight: 400,
                    fontSize: 16,
                    lineHeight: "21px",
                    color: "#F8FFFB",
                    textDecoration: "none",
                  }}
                  className="hover:text-[#D3A479] transition-colors"
                >
                  {label}
                </Link>
              ))}
              <button
                type="button"
                onClick={() => setCompareModalOpen(true)}
                aria-label="Compare Properties"
                className="hover:text-[#D3A479] transition-colors"
                style={{
                  ...hankenFont,
                  fontWeight: 400,
                  fontSize: 16,
                  lineHeight: "21px",
                  color: "#F8FFFB",
                  background: "transparent",
                  border: "none",
                  padding: 0,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  position: "relative",
                }}
              >
                <svg width={18} height={18} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M10 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h5v2h2V1h-2v2zm0 15H5l5-6v6zm9-15h-5v2h5v13l-5-6v9h5c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z" />
                </svg>
                <span>Compare</span>
                {compareCount > 0 && (
                  <span
                    style={{
                      minWidth: 18,
                      height: 18,
                      padding: "0 5px",
                      borderRadius: 999,
                      background: "#D3A479",
                      color: "#124446",
                      fontSize: 11,
                      fontWeight: 700,
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {compareCount}
                  </span>
                )}
              </button>
            </nav>

            {/* Right group */}
            <div
              style={{
                display: "flex",
                gap: 24,
                alignItems: "center",
              }}
            >
              {/* Bookmark icon button with count badge */}
              <button
                type="button"
                onClick={() => setSavedModalOpen(true)}
                aria-label={`Saved Properties (${savedCount})`}
                title="Saved Properties"
                style={{
                  width: 40,
                  height: 40,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#F8FFFB",
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  position: "relative",
                  flexShrink: 0,
                }}
                className="hover:opacity-80 transition-opacity"
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="#F8FFFB">
                  <path d="M5,21V5Q5,4.17 5.59,3.59T7,3H17q0.82,0 1.41,0.59T19,5V21l-7-3L5,21Zm2-3.05l5-2.15l5,2.15V5H7V17.95ZM7,5H17H12H7Z" />
                </svg>
                {savedCount > 0 && (
                  <span
                    style={{
                      position: "absolute",
                      top: 2,
                      right: 0,
                      minWidth: 18,
                      height: 18,
                      padding: "0 5px",
                      borderRadius: 999,
                      background: "#D3A479",
                      color: "#124446",
                      fontSize: 11,
                      fontWeight: 700,
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {savedCount}
                  </span>
                )}
              </button>

              {/* Enquire Now button */}
              <button
                type="button"
                onClick={() => setContactModalOpen(true)}
                style={{
                  ...hankenFont,
                  width: 125,
                  height: 47,
                  padding: "12px 16px",
                  border: "1px solid #F8FFFB",
                  borderRadius: 6,
                  background: "transparent",
                  fontWeight: 400,
                  fontSize: 16,
                  lineHeight: "21px",
                  color: "#F8FFFB",
                  cursor: "pointer",
                  boxSizing: "border-box",
                  whiteSpace: "nowrap",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
                className="hover:bg-white/10 transition-colors"
              >
                Enquire Now
              </button>

              {/* User Account State Handling */}
              {isLoading ? (
                <div className="w-20 h-9 rounded-lg bg-white/10 animate-pulse ml-1" />
              ) : user ? (
                <div className="relative ml-1" onMouseLeave={() => setAccountMenuOpen(false)}>
                  <button
                    onClick={() => setAccountMenuOpen(!accountMenuOpen)}
                    onMouseEnter={() => setAccountMenuOpen(true)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all border border-white/10 cursor-pointer"
                    aria-label="User Account Menu"
                  >
                    <div className="w-7 h-7 rounded-lg bg-[#D3A479] text-[#124446] font-bold text-xs flex items-center justify-center overflow-hidden shrink-0">
                      {user.avatar?.secure_url &&
                      user.avatar.secure_url !==
                        "https://res.cloudinary.com/du9jzqlpt/image/upload/v1674647316/avatar_drzgxv.jpg" ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={user.avatar.secure_url}
                          alt={user.fullName || "Avatar"}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        (user.fullName || "User").slice(0, 1).toUpperCase()
                      )}
                    </div>
                    <div className="flex flex-col text-left leading-tight">
                      <span className="text-xs font-bold max-w-[100px] truncate">
                        {user.fullName?.split(" ")[0] || "User"}
                      </span>
                      <span className="text-[9px] text-[#D3A479] uppercase font-bold tracking-wider">
                        {user.role || "CUSTOMER"}
                      </span>
                    </div>
                    <svg
                      className={`w-3.5 h-3.5 text-[#D3A479] transition-transform ${accountMenuOpen ? "rotate-180" : ""}`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {/* Account Dropdown Menu */}
                  {accountMenuOpen && (
                    <div className="absolute right-0 top-full mt-2 w-64 bg-white text-slate-800 rounded-2xl shadow-2xl border border-slate-100 py-2 z-50 animate-in fade-in slide-in-from-top-2">
                      <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/70 rounded-t-xl">
                        <p className="text-xs font-bold text-slate-900 truncate">
                          {user.fullName || "User"}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">{user.email || ""}</p>
                        <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold bg-[#124446]/10 text-[#124446]">
                          Role: {user.role || "CUSTOMER"}
                        </span>
                      </div>

                      <div className="py-1">
                        <Link
                          href={getDashboardLink()}
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold hover:bg-[#E6FFF1] hover:text-[#124446] transition-colors"
                        >
                          <svg className="w-4 h-4 text-[#124446]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                          </svg>
                          Dashboard
                        </Link>

                        <Link
                          href="/profile"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold hover:bg-[#E6FFF1] hover:text-[#124446] transition-colors"
                        >
                          <svg className="w-4 h-4 text-[#124446]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                          View Profile
                        </Link>

                        <Link
                          href="/change-password"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold hover:bg-[#E6FFF1] hover:text-[#124446] transition-colors"
                        >
                          <svg className="w-4 h-4 text-[#124446]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                          </svg>
                          Change Password
                        </Link>
                      </div>

                      <div className="border-t border-slate-100 pt-1">
                        <button
                          onClick={async () => {
                            setAccountMenuOpen(false);
                            await logout();
                          }}
                          className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 text-left transition-colors cursor-pointer"
                        >
                          <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                          </svg>
                          Logout
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2 ml-1">
                  <Link
                    href="/login"
                    style={{
                      ...hankenFont,
                      height: 34,
                      padding: "0 14px",
                      borderRadius: 6,
                      border: "1px solid #D3A479",
                      color: "#D3A479",
                      fontSize: 13,
                      fontWeight: 500,
                      lineHeight: "32px",
                      textDecoration: "none",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      boxSizing: "border-box",
                      transition: "all 0.15s ease",
                    }}
                    className="hover:bg-[#D3A479] hover:text-[#124446]"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    style={{
                      ...hankenFont,
                      height: 34,
                      padding: "0 14px",
                      borderRadius: 6,
                      background: "#D3A479",
                      border: "1px solid #D3A479",
                      color: "#124446",
                      fontSize: 13,
                      fontWeight: 600,
                      lineHeight: "32px",
                      textDecoration: "none",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      boxSizing: "border-box",
                      transition: "all 0.15s ease",
                    }}
                    className="hover:bg-[#c29367]"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── MOBILE LAYOUT (<lg) ── */}
        {mobileVariant === "home" ? (
          <div className="flex lg:hidden items-center justify-between px-5 h-[52px] max-w-[499px] mx-auto w-full">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-0 border-0 bg-transparent focus:outline-none flex items-center justify-center cursor-pointer"
              aria-label="Toggle Navigation Menu"
              aria-expanded={mobileMenuOpen}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/home-mobile/icon-menu-hamburger.svg"
                alt=""
                width={20}
                height={16}
                style={{ width: 20, height: 16, display: "block" }}
              />
            </button>

            <Link href="/" className="flex items-center">
              <Image
                src="/figma-assets/header-banner/zvisory-logo-1.svg"
                alt="Zvisory"
                width={96}
                height={32}
                priority
                style={{ objectFit: "contain", width: 96, height: 32 }}
              />
            </Link>

            <button
              type="button"
              onClick={() => setSavedModalOpen(true)}
              className="flex items-center justify-center relative bg-transparent border-0 p-0 cursor-pointer"
              aria-label={`Saved Properties (${savedCount})`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/home-mobile/icon-approve-file.svg"
                alt=""
                width={24}
                height={24}
                style={{ width: 24, height: 24, display: "block" }}
              />
              {savedCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#D3A479] text-[#124446] text-[10px] font-bold flex items-center justify-center">
                  {savedCount}
                </span>
              )}
            </button>
          </div>
        ) : (
          <div className="flex lg:hidden items-center justify-between px-4 h-[52px]">
            {/* Logo */}
            <Link href="/" className="flex items-center">
              <Image
                src="/figma-assets/header-banner/zvisory-logo-1.svg"
                alt="Zvisory"
                width={90}
                height={28}
                priority
                style={{ objectFit: "contain", width: 90, height: 28 }}
              />
            </Link>

            {/* Mobile Right Controls: Compare + Bookmark + Hamburger */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCompareModalOpen(true)}
                className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white relative border-0 cursor-pointer"
                aria-label={`Compare Properties (${compareCount})`}
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M10 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h5v2h2V1h-2v2zm0 15H5l5-6v6zm9-15h-5v2h5v13l-5-6v9h5c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z" />
                </svg>
                {compareCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#D3A479] text-[#124446] text-[10px] font-bold flex items-center justify-center">
                    {compareCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setSavedModalOpen(true)}
                className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white relative border-0 cursor-pointer"
                aria-label={`Saved Properties (${savedCount})`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                </svg>
                {savedCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#D3A479] text-[#124446] text-[10px] font-bold flex items-center justify-center">
                    {savedCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-1.5 rounded-lg text-white hover:bg-white/10 focus:outline-none"
                aria-label="Toggle Navigation Menu"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {mobileMenuOpen ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  )}
                </svg>
              </button>
            </div>
          </div>
        )}

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#124446] border-t border-white/10 px-4 pt-4 pb-6 space-y-3">
            <NavbarCityDropdown variant="mobile" onSelectComplete={() => setMobileMenuOpen(false)} />
            <Link
              href="/search"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg hover:bg-white/10 text-base font-semibold text-white"
            >
              Projects
            </Link>
            <Link
              href="/home-loan"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg hover:bg-white/10 text-base font-semibold text-[#D3A479]"
            >
              Home Loan
            </Link>
            <Link
              href="/about"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg hover:bg-white/10 text-base font-semibold text-white"
            >
              About Us
            </Link>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setCompareModalOpen(true);
              }}
              className="w-full text-left px-3 py-2 rounded-lg hover:bg-white/10 text-base font-semibold text-white flex items-center justify-between bg-transparent border-0 cursor-pointer"
            >
              <span>Compare Properties</span>
              {compareCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-[#D3A479] text-[#124446] text-xs font-bold">
                  {compareCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setSavedModalOpen(true);
              }}
              className="w-full text-left px-3 py-2 rounded-lg hover:bg-white/10 text-base font-semibold text-white flex items-center justify-between bg-transparent border-0 cursor-pointer"
            >
              <span>Saved Properties</span>
              {savedCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-[#D3A479] text-[#124446] text-xs font-bold">
                  {savedCount}
                </span>
              )}
            </button>
            <Link
              href="/developers"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg hover:bg-white/10 text-base font-medium text-white/80"
            >
              Developers Directory
            </Link>
            <Link
              href="/blog"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg hover:bg-white/10 text-base font-medium text-white/80"
            >
              Market Insights &amp; Blog
            </Link>

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setContactModalOpen(true);
              }}
              className="w-full py-3 rounded-xl bg-[#D3A479] text-[#124446] font-extrabold text-sm uppercase tracking-wider shadow-md text-center mt-2 cursor-pointer"
            >
              Enquire Now
            </button>
          </div>
        )}
      </header>

      {/* Contact Pop-up Modal */}
      {contactModalOpen && (
        <ContactModal
          onClose={() => setContactModalOpen(false)}
          projectContext={{
            formType: "header_contact_modal",
            formLocation: "header_navigation",
          }}
        />
      )}

      <SavedPropertiesModal isOpen={savedModalOpen} onClose={() => setSavedModalOpen(false)} />
      <ComparePropertiesModal isOpen={compareModalOpen} onClose={() => setCompareModalOpen(false)} />
    </>
  );
}
