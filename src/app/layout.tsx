import type { Metadata } from "next";
import Link from "next/link";
import {
  Fraunces,
  Recursive,
  Roboto_Flex,
  Roboto_Serif,
  Space_Grotesk,
} from "next/font/google";
import "./globals.css";
import TopNav from "@/components/TopNav";

const robotoFlex = Roboto_Flex({
  subsets: ["latin"],
  variable: "--font-roboto-flex",
  display: "swap",
});
const recursive = Recursive({
  subsets: ["latin"],
  variable: "--font-recursive",
  display: "swap",
});
const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});
const robotoSerif = Roboto_Serif({
  subsets: ["latin"],
  variable: "--font-roboto-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Type in Motion Playground",
  description: "Three interactive experiments in variable typography and motion.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={[
        robotoFlex.variable,
        recursive.variable,
        fraunces.variable,
        spaceGrotesk.variable,
        robotoSerif.variable,
      ].join(" ")}
    >
      <body className="app-body">
        <div className="app-shell">
          <header className="app-header">
            <Link href="/" className="brand">
              Type in Motion
              <span>Playground</span>
            </Link>
            <TopNav />
          </header>
          <main className="app-main">{children}</main>
          <footer className="app-footer">
            <p>Built with variable type, physics, and a touch of restraint.</p>
          </footer>
        </div>
      </body>
    </html>
  );
}
