import type { ReactNode } from "react";
import { Playfair_Display, Inter } from "next/font/google";
import CartDrawer from "@/app/components/CartDrawer";
import { site } from "@/lib/config";
import "./globals.css";
import "./animations.css";
const display = Playfair_Display({ subsets: ["latin"], variable: "--font-display" });
const sans = Inter({ subsets: ["latin"], variable: "--font-body" });
import type { Metadata, Viewport } from "next";


export const viewport: Viewport = {
  themeColor: "#0f1a2e",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};
export const metadata: Metadata = {
  title: {
    default: `${site.nom} | ${site.slogan}`,
    template: `%s | ${site.nom}`,
  },
  description: site.description,
  openGraph: {
    title: site.nom,
    description: site.description,
    locale: "fr_FR",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" className={`${display.variable} ${sans.variable}`}>
      <body className="antialiased">
        {children}
        <CartDrawer />
      </body>
    </html>
  );
}


