import Link from "next/link";
import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { ROUTES } from "@/config/routes";

export const metadata: Metadata = {
  title: "Forgot Password — CineTrack",
  description: "Recover access to your CineTrack account.",
};

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      badgeText="ACCOUNT RECOVERY"
      editorialTitle="Pick up right where your watchlist left off."
      editorialDescription="Regain access to your personal film diary, saved watchlists, and community ratings securely."
      heading="Forgot your password?"
      subheading="We'll help you get back into your CineTrack account."
      routeLabel="/forgot-password"
      footerPrompt={
        <>
          Remembered your password?{" "}
          <Link
            href={ROUTES.AUTH.LOGIN}
            className="font-semibold text-primary hover:underline"
          >
            Return to Sign In
          </Link>
        </>
      }
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
