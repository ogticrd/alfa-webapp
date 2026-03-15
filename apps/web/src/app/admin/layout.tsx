import type { Metadata } from "next";
import { Fira_Code, Manrope } from "next/font/google";

const manrope = Manrope({
  variable: "--font-admin-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const firaCode = Fira_Code({
  variable: "--font-admin-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Admin ALFA",
  description: "Back Office operativo para la gestión integral de casos y contenido en ALFA.",
};

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div
      className={`${manrope.variable} ${firaCode.variable}`}
      style={{ fontFamily: "var(--font-admin-sans), sans-serif" }}
    >
      {children}
    </div>
  );
}
