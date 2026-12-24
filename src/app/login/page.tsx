import { LoginForm } from "@/components/login-form";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <div className="mx-auto max-w-sm pt-4 sm:pt-12">
      <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 text-center">
          <h1 className="text-xl font-bold">Sign in to manage movies</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Enter the shared password to add or edit entries.
          </p>
        </div>
        <LoginForm next={next ?? "/movies"} />
      </div>
    </div>
  );
}
