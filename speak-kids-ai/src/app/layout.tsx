import type { Metadata, Viewport } from "next";
import { Nunito } from "next/font/google";
import "./globals.css";

const nunito = Nunito({ subsets: ["latin"], variable: "--font-nunito", weight: ["600", "700", "800", "900"] });

export const metadata: Metadata = {
  title: "SpeakKids AI",
  description: "Speak English with friendly characters — full immersion for kids 7–11.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#38bdf8" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={nunito.variable}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
