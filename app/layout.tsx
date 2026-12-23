import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Logo } from "./icons";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pidge — send a file or text",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f5f7" },
    { media: "(prefers-color-scheme: dark)", color: "#0e0f12" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="header">
          <Link href="/" className="brand">
            <span className="brand-mark">
              <Logo />
            </span>
            Pidge
          </Link>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
