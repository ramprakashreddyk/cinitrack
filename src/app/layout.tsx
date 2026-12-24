import type { Metadata } from "next";
import { isLoggedIn } from "@/lib/session";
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
    <html lang="en">
      <body className="min-h-screen bg-linear-to-b from-indigo-50/40 via-neutral-50 to-neutral-100 text-neutral-900 antialiased">
        <SiteHeader loggedIn={loggedIn} />
        <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
          {children}
        </main>
      </body>
    </html>
  );
}
