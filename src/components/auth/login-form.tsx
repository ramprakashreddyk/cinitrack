"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle, Loader2 } from "lucide-react";
import { useLogin } from "@/hooks/useLogin";
import { ROUTES } from "@/config/routes";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { PasswordInput } from "@/components/auth/password-input";

export function LoginForm() {
  const searchParams = useSearchParams();
  const returnUrl = searchParams.get("returnUrl");
  const {
    values,
    errors,
    isLoading,
    apiError,
    setEmail,
    setPassword,
    setRememberMe,
    handleSubmit,
  } = useLogin(returnUrl);

  return (
    <Card className="rounded-xl border-border bg-card shadow-sm">
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {apiError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{apiError}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="login-email">Email Address</Label>
            <Input
              id="login-email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              value={values.email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {errors.email && (
              <p className="text-xs font-medium text-destructive">
                {errors.email}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="login-password">Password</Label>
              <Link
                href={ROUTES.AUTH.FORGOT_PASSWORD}
                className="text-xs font-semibold text-primary hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <PasswordInput
              id="login-password"
              placeholder="Enter your password"
              autoComplete="current-password"
              value={values.password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {errors.password && (
              <p className="text-xs font-medium text-destructive">
                {errors.password}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 pt-1">
            <Checkbox
              id="remember-device"
              checked={values.rememberMe}
              onCheckedChange={(checked) => setRememberMe(checked === true)}
            />
            <label
              htmlFor="remember-device"
              className="text-xs text-muted-foreground cursor-pointer select-none"
            >
              Keep me signed in on this device
            </label>
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-full py-2.5 text-sm font-semibold"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Signing In...
              </>
            ) : (
              "Sign In"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
