import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import StorefrontShell from "./components/layout/StorefrontShell";
import AuthSessionSync from "./components/auth/AuthSessionSync";
import { StoreProvider } from "./context/StoreContext";
import { ToastProvider } from "./components/ui/ToastProvider";


const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Pritizen | Handmade, Customised, Jersey & More",
  description: "Shop handmade gifts, customised jewellery, flower bouquets and football jerseys from Pritizen by Prity & Diya.",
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
          <ToastProvider>
            <Suspense fallback={<main className="flex-1">{children}</main>}>
              <AuthSessionSync />
              <StorefrontShell>{children}</StorefrontShell>
            </Suspense>
          </ToastProvider>
        </StoreProvider>
      </body>
    </html>
  );
}