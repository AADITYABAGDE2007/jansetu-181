import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  weight: ["400", "500", "600", "700", "800"],
  subsets: ["latin"],
  variable: "--font-outfit",
});

export const metadata: Metadata = {
  title: "JanSetu 181 — Grievance Root-Cause Intelligence & Repeat Prevention",
  description:
    "Analytics & preventive intervention layer for MP CM Helpline 181. Detect recurring root causes, prevent repeat complaints, and track officer action closures.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${outfit.variable} scroll-smooth`}>
      <body className="min-h-screen bg-[#FAF7F2] text-[#141210] font-sans antialiased selection:bg-[#F5C518] selection:text-[#141210]">
        {children}
      </body>
    </html>
  );
}
