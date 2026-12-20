import Link from "next/link";
import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";
import { ROUTES } from "@/config/routes";

export const metadata: Metadata = {
  title: "Create Account — CineTrack",
  description:
    "Join CineTrack to build your personal watchlist, rate films from 1 to 10 stars, and share reviews.",
};

export default function RegisterPage() {
  return (
    <AuthShell
      badgeText="JOIN THE COMMUNITY"
      editorialTitle="Curate your own cinema diary across borders."
      editorialDescription="Build your Plan to Watch queue, rate films independently from 1 to 10 stars, and share thoughtful reviews with global film lovers."
      heading="Create your account"
      subheading="Start tracking regional releases and building your personal watchlist."
      routeLabel="/register"
      footerPrompt={
        <>
          Already have an account?{" "}
          <Link
            href={ROUTES.AUTH.LOGIN}
            className="font-semibold text-primary hover:underline"
          >
            Sign in
          </Link>
        </>
      }
    >
      <RegisterForm />
    </AuthShell>
  );
}
