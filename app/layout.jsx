import { Archivo, IBM_Plex_Mono } from "next/font/google";

import "./globals.css";

import { CartProvider } from "@/context/cart-provider";
import { FitProvider } from "@/context/fit-provider";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

/**
 * The root layout.
 *
 * TYPEFACES. Archivo — a grotesque with genuine width variation, which set very
 * large in caps reads as industrial signage rather than fashion editorial. IBM
 * Plex Mono carries every measurement on the site, so numbers align down a
 * column the way they do on a spec sheet. Deliberately not a high-contrast
 * serif: this house is a workroom, not a magazine.
 *
 * PROVIDER ORDER. `FitProvider` wraps `CartProvider` because the bag prints the
 * measurement of each size it holds, so the cart reads the wearer's unit
 * preference. Nothing reads in the other direction.
 */

const display = Archivo({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const body = Archivo({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-body",
  display: "swap",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata = {
  metadataBase: new URL("https://plumb.example"),
  title: {
    default: "PLUMB — one block, every body",
    template: "%s · PLUMB",
  },
  description:
    "A genderless clothing house that sizes by measurement. One catalogue, one size run from XS to 3XL, and the full measurement of every garment in every size published on the page.",
  keywords: [
    "genderless clothing",
    "unisex clothing",
    "garment measurements",
    "size finder",
    "fit calculator",
    "capsule wardrobe",
  ],
  openGraph: {
    title: "PLUMB — one block, every body",
    description:
      "One catalogue, one size run, every garment measurement published. Enter your chest and the site sizes the whole collection to you.",
    type: "website",
    siteName: "PLUMB",
  },
  robots: { index: true, follow: true },
};

export const viewport = {
  themeColor: "#EDEEEC",
  colorScheme: "light",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body className="flex min-h-screen flex-col">
        <FitProvider>
          <CartProvider>
            <SiteHeader />
            <main id="main" className="flex-1">
              {children}
            </main>
            <SiteFooter />
            <CartDrawer />
          </CartProvider>
        </FitProvider>
      </body>
    </html>
  );
}
