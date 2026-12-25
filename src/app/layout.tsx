import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Providers } from "@/components/layout/Providers";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-body",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://doorampbible.com"),
  title: "NDL — The Dooramp Bible",
  description:
    "The official home of the National Dooramp League. News, rules, history, and everything dooramp.",
  icons: {
    icon: "/logos/favicon-32.png",
    apple: "/logos/favicon-180.png",
  },
  openGraph: {
    siteName: "The Dooramp Bible",
    type: "website",
    images: [{ url: "/images/share.jpg", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#0a1d4d" };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={archivo.variable}>
      <body className="min-h-screen flex flex-col antialiased">
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded focus:bg-white focus:px-4 focus:py-3 focus:text-ndl-text"
        >
          Skip to content
        </a>
        <Providers>
          <Navbar />
          <main id="content" className="flex-1">
            {children}
          </main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
