import type { Metadata, Viewport } from "next";
import { Montserrat } from "next/font/google";
import { Providers } from "@/components/layout/Providers";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { asset } from "@/lib/asset";
import "leaflet/dist/leaflet.css";
import "./globals.css";

const montserrat = Montserrat({ variable: "--font-montserrat", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: { default: "MMT Go · Book and track city buses in Greater Accra", template: "%s · MMT Go" },
  description:
    "Find your stop, book your ride and track your bus across Tema, Accra, Madina, Adenta, Legon and Kasoa with MMT Go.",
  icons: { icon: asset("/brand/icon.png") },
};

export const viewport: Viewport = { themeColor: "#1E234C" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-GH" className={`${montserrat.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col font-sans">
        <Providers>
          <a
            href="#main"
            className="sr-only z-[100] rounded-full bg-navy px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
          >
            Skip to content
          </a>
          <Header />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
