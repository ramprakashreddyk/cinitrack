"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/services/client/auth.client";
import { HttpClientError } from "@/lib/http/client";
import { loginSchema, type LoginInput } from "@/lib/validations";
import { ROUTES } from "@/config/routes";
import { toast } from "@/components/ui/toaster";
import type { SafeUser } from "@/types";

export interface LoginFormValues extends LoginInput {
  rememberMe: boolean;
}

export interface LoginFormErrors {
  email?: string;
  password?: string;
}

export interface UseLoginReturn {
  values: LoginFormValues;
  errors: LoginFormErrors;
  isLoading: boolean;
  apiError: string | null;
  successData: { user: SafeUser } | null;
  setEmail: (email: string) => void;
  setPassword: (password: string) => void;
  setRememberMe: (rememberMe: boolean) => void;
  handleSubmit: (e: React.FormEvent) => Promise<void>;
  resetErrors: () => void;
}

export function useLogin(
  returnUrl?: string | null,
  onSuccess?: (data: { user: SafeUser }) => void
): UseLoginReturn {
  const router = useRouter();
  const [values, setValues] = useState<LoginFormValues>({
    email: "",
    password: "",
    rememberMe: false,
  });
  const [errors, setErrors] = useState<LoginFormErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [successData, setSuccessData] = useState<{ user: SafeUser } | null>(null);

  const setEmail = useCallback((email: string) => {
    setValues((prev) => ({ ...prev, email }));
    setErrors((prev) => ({ ...prev, email: undefined }));
    setApiError(null);
  }, []);

  const setPassword = useCallback((password: string) => {
    setValues((prev) => ({ ...prev, password }));
    setErrors((prev) => ({ ...prev, password: undefined }));
    setApiError(null);
  }, []);

  const setRememberMe = useCallback((rememberMe: boolean) => {
    setValues((prev) => ({ ...prev, rememberMe }));
  }, []);

  const resetErrors = useCallback(() => {
    setErrors({});
    setApiError(null);
  }, []);

  const validateForm = (): boolean => {
    const parsed = loginSchema.safeParse({
      email: values.email,
      password: values.password,
    });
    if (parsed.success) {
      setErrors({});
      return true;
    }
    const fieldErrors: LoginFormErrors = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if (field === "email" && !fieldErrors.email) fieldErrors.email = issue.message;
      if (field === "password" && !fieldErrors.password) fieldErrors.password = issue.message;
    }
    setErrors(fieldErrors);
    return false;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    setApiError(null);
    setSuccessData(null);

    if (!validateForm()) return;

    setIsLoading(true);
    try {
      const response = await authClient.login({
        email: values.email.trim(),
        password: values.password,
      });

      setSuccessData(response);
      setIsLoading(false);
      toast.success(`Welcome back, ${response.user.name}!`);

      if (onSuccess) {
        onSuccess(response);
      } else {
        const target =
          returnUrl && returnUrl.startsWith("/")
            ? returnUrl
            : response.user.role === "ADMIN" ||
              response.user.role === "SUPER_ADMIN"
            ? ROUTES.ADMIN.MASTER_DATA
            : ROUTES.PUBLIC.HOME;
        router.push(target);
        router.refresh();
      }
    } catch (err) {
      setIsLoading(false);
      const message =
        err instanceof HttpClientError
          ? err.message
          : "Invalid credentials or network error. Please try again.";
      setApiError(message);
      toast.error(message);

      if (err instanceof HttpClientError && err.errors) {
        setErrors({
          email: err.errors.email?.[0],
          password: err.errors.password?.[0],
        });
      }
    }
  };

  return {
    values,
    errors,
    isLoading,
    apiError,
    successData,
    setEmail,
    setPassword,
    setRememberMe,
    handleSubmit,
    resetErrors,
  };
}
