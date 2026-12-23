import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Geist_Mono, Hanken_Grotesk } from "next/font/google";
import "./globals.css";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { AttributionTracker } from "@/components/common/AttributionTracker";
import { ToastProvider } from "@/components/common/ToastProvider";
import { CityProvider } from "@/context/CityContext";
import { CompareFloatBar } from "@/components/common/CompareFloatBar";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const hankenGrotesk = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Zvisory | Advisory & Management Platform",
  description: "Zvisory Advisory & Management Platform",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${hankenGrotesk.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ToastProvider>
          <CityProvider>
            <AuthProvider initialUser={user}>
              <Suspense fallback={null}>
                <AttributionTracker />
              </Suspense>
              {children}
              <CompareFloatBar />
            </AuthProvider>
          </CityProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
