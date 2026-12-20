import * as React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { ROUTES } from "@/config/routes";

export const metadata: Metadata = {
  title: "Sign In — CineTrack",
  description:
    "Sign in to CineTrack to manage your personal watchlist, star ratings, and reviews.",
};

export default function LoginPage() {
  return (
    <AuthShell
      badgeText="GLOBAL FILM ARCHIVE"
      editorialTitle="Every film industry. Every release window."
      editorialDescription="Track theatrical, festival, and streaming premieres across Hollywood, Bollywood, Tollywood, Nollywood, Korean, Japanese, and European cinema."
      heading="Welcome back"
      subheading="Sign in to manage your personal watchlist, star ratings, and reviews."
      routeLabel="/login"
      footerPrompt={
        <>
          New to CineTrack?{" "}
          <Link
            href={ROUTES.AUTH.REGISTER}
            className="font-semibold text-primary hover:underline"
          >
            Create a free account
          </Link>
        </>
      }
    >
      <React.Suspense fallback={null}>
        <LoginForm />
      </React.Suspense>
    </AuthShell>
  );
}
