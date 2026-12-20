"use client";

import { AlertCircle, Loader2 } from "lucide-react";
import { useRegister } from "@/hooks/useRegister";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { PasswordInput } from "@/components/auth/password-input";

export function RegisterForm() {
  const {
    values,
    errors,
    isLoading,
    apiError,
    setName,
    setEmail,
    setPassword,
    setConfirmPassword,
    setAgreed,
    handleSubmit,
  } = useRegister();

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
            <Label htmlFor="register-name">Full Name</Label>
            <Input
              id="register-name"
              type="text"
              placeholder="Your full name"
              autoComplete="name"
              value={values.name}
              onChange={(e) => setName(e.target.value)}
            />
            {errors.name && (
              <p className="text-xs font-medium text-destructive">
                {errors.name}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="register-email">Email Address</Label>
            <Input
              id="register-email"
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="register-password">Password</Label>
              <PasswordInput
                id="register-password"
                placeholder="Min 8 characters"
                autoComplete="new-password"
                value={values.password}
                onChange={(e) => setPassword(e.target.value)}
              />
              {errors.password && (
                <p className="text-xs font-medium text-destructive">
                  {errors.password}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="register-confirm">Confirm Password</Label>
              <PasswordInput
                id="register-confirm"
                placeholder="Repeat password"
                autoComplete="new-password"
                value={values.confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
              {errors.confirmPassword && (
                <p className="text-xs font-medium text-destructive">
                  {errors.confirmPassword}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1 pt-1">
            <div className="flex items-start gap-2.5">
              <Checkbox
                id="guidelines"
                checked={values.agreed}
                onCheckedChange={(checked) => setAgreed(checked === true)}
                className="mt-0.5"
              />
              <label
                htmlFor="guidelines"
                className="text-xs leading-relaxed text-muted-foreground cursor-pointer select-none"
              >
                I agree to CineTrack&apos;s community guidelines for fair ratings
                and spoiler-tagged reviews.
              </label>
            </div>
            {errors.agreed && (
              <p className="text-xs font-medium text-destructive">
                {errors.agreed}
              </p>
            )}
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-full py-2.5 text-sm font-semibold"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Creating Account...
              </>
            ) : (
              "Create Free Account"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
