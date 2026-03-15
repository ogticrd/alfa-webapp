import type { Metadata } from "next";
import { Fira_Code, Fira_Sans } from "next/font/google";

const firaSans = Fira_Sans({
  variable: "--font-admin-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const firaCode = Fira_Code({
  variable: "--font-admin-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Backoffice ALFA",
  description: "Centro de operaciones, aprobaciones y seguimiento para Portal ALFA.",
};

export default function BackofficeLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className={`${firaSans.variable} ${firaCode.variable}`}>{children}</div>
  );
}
