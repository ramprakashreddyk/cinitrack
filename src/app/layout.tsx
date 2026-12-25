import type { Metadata } from "next";
import { logoutAction } from "@/app/actions";
import { isLoggedIn } from "@/lib/session";
import { MobileBottomNav } from "@/components/mobile-bottom-nav";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

export const metadata: Metadata = {
  title: "Box Office — Weekly Movie Collection Tracker",
  description: "Track weekly movie releases and box office collections.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const loggedIn = await isLoggedIn();

  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className="min-h-screen bg-linear-to-b from-indigo-50/40 via-neutral-50 to-neutral-100 text-neutral-900 antialiased">
        <SiteHeader loggedIn={loggedIn} />
        <main className="mx-auto max-w-5xl px-3.5 py-5 pb-24 sm:px-6 sm:py-10 md:pb-10 lg:px-8">
          {children}
        </main>
        <MobileBottomNav loggedIn={loggedIn} logoutAction={logoutAction} />
      </body>
    </html>
  );
}
