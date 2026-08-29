import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Intake — AI Intake Automation for Small Law Firms",
  description:
    "Intake qualifies leads 24/7, runs conflict checks before a human looks, auto-fills your case system, and turns answers into a first draft.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen">{children}</body>
    </html>
  );
}
