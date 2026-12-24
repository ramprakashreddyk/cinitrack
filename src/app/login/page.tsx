import { LoginForm } from "@/components/login-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <div className="mx-auto max-w-sm pt-4 sm:pt-12">
      <Card>
        <CardHeader className="text-center">
          <CardTitle>Sign in to manage movies</CardTitle>
          <CardDescription>Enter the shared password to add or edit entries.</CardDescription>
        </CardHeader>
        <CardContent>
          <LoginForm next={next ?? "/movies"} />
        </CardContent>
      </Card>
    </div>
  );
}
