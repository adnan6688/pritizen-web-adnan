import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import StorefrontShell from "./components/layout/StorefrontShell";
import { StoreProvider } from "./context/StoreContext";


const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Kit&Craft | Jerseys, Jewellery & Handmade Gifts",
  description: "Explore football jerseys and thoughtfully made jewellery, bouquets and handcrafted gifts.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="bn"
      className={`${manrope.variable} h-full antialiased`}
      data-scroll-behavior="smooth"
    >
      <body
        className="flex min-h-screen flex-col bg-background text-foreground"
        suppressHydrationWarning
      >
        <StoreProvider>
          <Suspense fallback={<main className="flex-1">{children}</main>}>
            <StorefrontShell>{children}</StorefrontShell>
          </Suspense>
        </StoreProvider>
      </body>
    </html>
  );
}