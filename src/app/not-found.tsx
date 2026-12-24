import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-sm space-y-4 pt-12 text-center">
      <h1 className="text-xl font-bold">Page not found</h1>
      <p className="text-sm text-neutral-500">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        href="/"
        className="inline-block rounded-xl bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white active:bg-neutral-800"
      >
        Back to home
      </Link>
    </div>
  );
}
