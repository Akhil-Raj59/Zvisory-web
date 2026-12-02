import Link from "next/link";

const SOCIAL_LINKS = [
  {
    label: "Instagram",
    href: "https://instagram.com",
    icon: "/figma-assets/Footer/instagram-icon.svg",
    bg: "#D3A479",
  },
  {
    label: "LinkedIn",
    href: "https://linkedin.com",
    icon: "/figma-assets/Footer/linkedin-icon.svg",
    bg: "#D3A479",
  },
  {
    label: "Facebook",
    href: "https://facebook.com",
    icon: "/figma-assets/Footer/facebook.svg",
    bg: "#D3A479",
  },
  {
    label: "X (Twitter)",
    href: "https://x.com",
    icon: "/figma-assets/Footer/x.svg",
    bg: "#D3A479",
  },
  {
    label: "YouTube",
    href: "https://youtube.com",
    icon: "/figma-assets/Footer/youtube-icon.svg",
    bg: "#D3A479",
  },
];

const QUICK_LINKS_COL_1 = [
  { label: "HOME LOAN", href: "/home-loan" },
  { label: "CONTACT US", href: "/contact" },
  { label: "BLOGS", href: "/blog" },
];

const QUICK_LINKS_COL_2 = [
  { label: "CAREER", href: "/careers" },
  { label: "ABOUT US", href: "/about" },
  { label: "PROPERTY TYPE", href: "/search" },
];

const RERA_NUMBERS = [
  "DELHI-1251/310/AG/653203/001420",
  "HARIYANA-1251/310/AG/653203/001420",
  "GOA-1251/310/AG/653203/001420",
];

export function Footer() {
  return (
    <footer className="zvisory-footer">
      <style>{`
        .zvisory-footer {
          --bg-footer: #124446;
          --text-light: #ffffff;
          --accent-gold: #d3a479;
          --font-hk: "Hanken Grotesk", system-ui, sans-serif;

          width: 100%;
          box-sizing: border-box;
          border-top: 0.5px solid var(--accent-gold);
          background: var(--bg-footer);
          color: var(--text-light);
          font-family: var(--font-hk);
          display: flex;
          flex-direction: column;
        }

        .zvisory-footer *,
        .zvisory-footer *::before,
        .zvisory-footer *::after {
          box-sizing: inherit;
        }

        /* 2x2 Main Grid */
        .footer-grid {
          width: 100%;
          max-width: 1440px;
          margin: 0 auto;
          padding: 56px 120px 36px;
          display: grid;
          grid-template-columns: 1fr 1fr;
          row-gap: 44px;
          column-gap: 80px;
          align-items: start;
          justify-items: center;
        }

        .footer-cell {
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }

        /* Top-Left: Tagline + Socials */
        .footer-brand {
          gap: 20px;
        }

        .footer-tagline {
          margin: 0;
          font-size: 16px;
          font-weight: 600;
          line-height: 22px;
          color: var(--text-light);
        }

        .footer-socials {
          display: flex;
          gap: 22px;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
        }

        .footer-social-link {
          width: 34px;
          height: 34px;
          border-radius: 4px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          text-decoration: none;
          flex-shrink: 0;
          padding: 5px;
          transition: transform 0.2s ease, opacity 0.2s ease;
        }

        .footer-social-link:hover {
          transform: translateY(-2px);
          opacity: 0.92;
        }

        .footer-social-icon {
          width: 100%;
          height: 100%;
          object-fit: contain;
          display: block;
        }

        /* Top-Right: Advisor CTA */
        .footer-advisor {
          gap: 18px;
        }

        .footer-advisor-title {
          margin: 0;
          font-size: 18px;
          font-weight: 600;
          line-height: 24px;
          color: var(--text-light);
        }

        .footer-advisor-btn {
          display: inline-flex;
          gap: 10px;
          align-items: center;
          padding: 10px 22px;
          background: var(--accent-gold);
          border-radius: 6px;
          color: var(--bg-footer);
          font-size: 15px;
          font-weight: 600;
          line-height: 20px;
          text-decoration: none;
          transition: transform 0.2s ease, filter 0.2s ease;
        }

        .footer-advisor-btn:hover {
          transform: translateY(-1px);
          filter: brightness(1.04);
        }

        /* Bottom-Left & Bottom-Right Headings */
        .footer-section-block {
          gap: 14px;
        }

        .footer-heading {
          margin: 0;
          font-size: 18px;
          font-weight: 600;
          line-height: 24px;
          color: var(--accent-gold);
        }

        /* Quick Links 2 Columns */
        .footer-links-grid {
          display: flex;
          justify-content: center;
          gap: 48px;
          font-size: 14px;
          font-weight: 400;
          line-height: 20px;
          letter-spacing: 0.04em;
          color: var(--text-light);
        }

        .footer-links-col {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
        }

        .footer-link {
          color: var(--text-light);
          text-decoration: none;
          transition: color 0.2s ease;
        }

        .footer-link:hover {
          color: var(--accent-gold);
        }

        /* RERA Numbers */
        .footer-rera-list {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          font-size: 14px;
          font-weight: 400;
          line-height: 20px;
          letter-spacing: 0.03em;
          color: var(--text-light);
        }

        .footer-rera-item {
          word-break: break-word;
        }

        /* Giant Logotype Band - Exact Center */
        .footer-logotype {
          width: 100%;
          padding: 16px 32px 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          background: var(--bg-footer);
        }

        .footer-logotype-text {
          display: inline-block;
          width: fit-content;
          text-align: center;
          font-size: clamp(48px, 10.2vw, 152px);
          font-weight: 600;
          line-height: 1.02;
          letter-spacing: 0.56em;
          padding-left: 0.56em;
          padding-right: 0.56em;
          background: linear-gradient(
            180deg,
            rgba(255, 255, 255, 0.92) 0%,
            rgba(232, 240, 240, 0.78) 45%,
            rgba(18, 68, 70, 0.08) 100%
          );
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          user-select: none;
          white-space: nowrap;
        }

        /* Bottom Legal Bar */
        .footer-legal {
          width: 100%;
          min-height: 46px;
          padding: 12px 48px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 12px;
          font-weight: 400;
          line-height: 16px;
          color: var(--accent-gold);
        }

        .footer-legal-right {
          display: flex;
          gap: 24px;
          align-items: center;
          flex-wrap: wrap;
        }

        .footer-legal-link {
          color: var(--accent-gold);
          text-decoration: none;
          transition: opacity 0.2s ease;
        }

        .footer-legal-link:hover {
          opacity: 0.8;
        }

        .footer-rera-badge {
          display: inline-flex;
          gap: 6px;
          align-items: center;
        }

        /* Responsive */
        @media (max-width: 1200px) {
          .footer-grid {
            padding: 48px 40px 32px;
            column-gap: 40px;
          }

          .footer-logotype {
            padding: 12px 24px 16px;
          }

          .footer-logotype-text {
            letter-spacing: 0.42em;
            padding-left: 0.42em;
            padding-right: 0.42em;
          }

          .footer-legal {
            padding: 12px 24px;
          }
        }

        @media (max-width: 900px) {
          .footer-grid {
            grid-template-columns: 1fr;
            row-gap: 32px;
            padding: 40px 20px 28px;
          }

          .footer-links-grid {
            gap: 32px;
          }

          .footer-logotype {
            padding: 8px 16px 14px;
          }

          .footer-logotype-text {
            font-size: clamp(28px, 8vw, 64px);
            letter-spacing: 0.28em;
            padding-left: 0.28em;
            padding-right: 0.28em;
          }

          .footer-legal {
            padding: 14px 16px;
            flex-direction: column;
            gap: 10px;
            text-align: center;
          }

          .footer-legal-right {
            justify-content: center;
          }
        }
      `}</style>

      {/* 2x2 Main Grid */}
      <div className="footer-grid">
        {/* Top-Left: Tagline + Social Row */}
        <div className="footer-cell footer-brand">
          <p className="footer-tagline">
            Your trusted partner in finding the right property in 5 major
          </p>

          <div className="footer-socials">
            {SOCIAL_LINKS.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                aria-label={social.label}
                className="footer-social-link"
                style={{ backgroundColor: social.bg }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={social.icon}
                  alt={social.label}
                  width={24}
                  height={24}
                  className="footer-social-icon"
                />
              </a>
            ))}
          </div>
        </div>

        {/* Top-Right: Advisor CTA */}
        <div className="footer-cell footer-advisor">
          <p className="footer-advisor-title">
            Not sure which project is right for you?
          </p>
          <Link href="/contact" className="footer-advisor-btn">
            Speak to an Advisor
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/figma-assets/Browse City/arrow_right_alt_24dp_124446_FILL0_wght400_GRAD0_opsz24.svg"
              alt=""
              aria-hidden="true"
              width={18}
              height={18}
            />
          </Link>
        </div>

        {/* Bottom-Left: Quick Links */}
        <div className="footer-cell footer-section-block">
          <h3 className="footer-heading">Quick Links</h3>

          <div className="footer-links-grid">
            <div className="footer-links-col">
              {QUICK_LINKS_COL_1.map((item) => (
                <Link key={item.href} href={item.href} className="footer-link">
                  {item.label}
                </Link>
              ))}
            </div>

            <div className="footer-links-col">
              {QUICK_LINKS_COL_2.map((item) => (
                <Link key={item.href} href={item.href} className="footer-link">
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom-Right: RERA Numbers */}
        <div className="footer-cell footer-section-block">
          <h3 className="footer-heading">RERA Number</h3>

          <div className="footer-rera-list">
            {RERA_NUMBERS.map((rera) => (
              <span key={rera} className="footer-rera-item">
                {rera}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Giant Logotype Band */}
      <div className="footer-logotype">
        <span className="footer-logotype-text ml-20">ZVISORY</span>
      </div>

      {/* Bottom Legal Bar */}
      <div className="footer-legal">
        <span>&copy; 2026 Zvisory. All rights reserved.</span>

        <div className="footer-legal-right">
          <Link href="/about" className="footer-legal-link">
            Privacy Policy
          </Link>
          <Link href="/about" className="footer-legal-link">
            Terms of Use
          </Link>
          <div className="footer-rera-badge">
            <svg
              width={14}
              height={14}
              viewBox="0 0 24 24"
              fill="none"
              stroke="#D3A479"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <polyline points="8.5 12.5 11 15 15.5 9.5" />
            </svg>
            <span>RERA Registered</span>
          </div>
        </div>
      </div>
    </footer>
  );
}