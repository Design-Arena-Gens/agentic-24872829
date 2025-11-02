import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "VisionSmith | AI Image Generator",
  description: "Generate AI-crafted visuals from simple prompts."
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="bg-surface">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
