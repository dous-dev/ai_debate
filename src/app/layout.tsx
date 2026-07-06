import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";

export const metadata: Metadata = {
  title: "Symulator Debaty AI",
  description:
    "System wieloagentowy orkiestrujący ustrukturyzowaną debatę między trzema agentami AI przez OpenRouter.",
  keywords: [
    "AI",
    "debate",
    "multi-agent",
    "Next.js",
    "OpenRouter",
    "LLM",
  ],
  authors: [{ name: "AI Debate Simulator" }],
  openGraph: {
    title: "Symulator Debaty AI",
    description:
      "Trzy agenty AI. Jedno pytanie. Werdykt sędziego w czasie rzeczywistym.",
    type: "website",
    locale: "pl_PL",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="pl"
      className={`${GeistSans.variable} ${GeistMono.variable}`}
    >
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
