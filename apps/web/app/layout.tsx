import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "ALFA — Reporta incidencias de bienestar animal",
  description:
    "Plataforma digital para reportar incidencias y conectar la ayuda mediante una red de instituciones y ciudadanos comprometidos con el bienestar animal.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "ALFA", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#4c2b0a",
  width: "device-width",
  initialScale: 1,
};

import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { SwRegister } from "@/components/site/sw-register";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${poppins.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <SwRegister />
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
