import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { logoutAction } from "@/app/actions";
import { isLoggedIn } from "@/lib/session";
import { MobileBottomNav } from "@/components/mobile-bottom-nav";
import { MotionProvider } from "@/components/motion-primitives";
import { ScrollProgressBar } from "@/components/scroll-progress-bar";
import { RouteProgressBar } from "@/components/route-progress-bar";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

export const metadata: Metadata = {
  title: "Box Office — Weekly Movie Collection Tracker",
  description: "Track weekly movie releases and box office collections.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "Box Office",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#0b0d14",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const loggedIn = await isLoggedIn();

  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className="min-h-screen overflow-x-hidden bg-[#0b0d14] text-neutral-100 antialiased selection:bg-indigo-500/30">
        <Suspense fallback={null}>
          <RouteProgressBar />
        </Suspense>
        <SiteHeader loggedIn={loggedIn} />
        <MotionProvider>
          <ScrollProgressBar />
          <main className="mx-auto w-full max-w-5xl overflow-x-hidden px-3.5 py-4 pb-24 sm:px-6 sm:py-8 md:pb-10 lg:px-8">
            {children}
          </main>
          <MobileBottomNav loggedIn={loggedIn} logoutAction={logoutAction} />
        </MotionProvider>
      </body>
    </html>
  );
}
