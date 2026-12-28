import type { Metadata } from "next";
import { Familjen_Grotesk, Newsreader, Reenie_Beanie, Young_Serif } from "next/font/google";
import "./globals.css";

const familjen = Familjen_Grotesk({ variable: "--font-familjen", subsets: ["latin", "latin-ext"] });
const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin", "latin-ext"],
  style: ["normal", "italic"],
});
const youngSerif = Young_Serif({ variable: "--font-young-serif", subsets: ["latin", "latin-ext"], weight: "400" });
const reenie = Reenie_Beanie({ variable: "--font-reenie", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  title: { default: "Taikkuu: say it while they can read it", template: "%s | Taikkuu" },
  description:
    "The nicest things we say about people often wait for the eulogy. Write yours now, to someone who can still read it.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${familjen.variable} ${newsreader.variable} ${youngSerif.variable} ${reenie.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
