"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/services/client/auth.client";
import { HttpClientError } from "@/lib/http/client";
import { registerSchema, type RegisterInput } from "@/lib/validations";
import { ROUTES } from "@/config/routes";
import { toast } from "@/components/ui/toaster";
import type { SafeUser } from "@/types";

export interface RegisterFormValues extends RegisterInput {
  agreed: boolean;
}

export interface RegisterFormErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  agreed?: string;
}

export interface UseRegisterReturn {
  values: RegisterFormValues;
  errors: RegisterFormErrors;
  isLoading: boolean;
  apiError: string | null;
  setName: (name: string) => void;
  setEmail: (email: string) => void;
  setPassword: (password: string) => void;
  setConfirmPassword: (confirmPassword: string) => void;
  setAgreed: (agreed: boolean) => void;
  handleSubmit: (e: React.FormEvent) => Promise<void>;
  resetErrors: () => void;
}

export function useRegister(
  onSuccess?: (data: { user: SafeUser }) => void
): UseRegisterReturn {
  const router = useRouter();
  const [values, setValues] = useState<RegisterFormValues>({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    agreed: false,
  });
  const [errors, setErrors] = useState<RegisterFormErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const setName = useCallback((name: string) => {
    setValues((prev) => ({ ...prev, name }));
    setErrors((prev) => ({ ...prev, name: undefined }));
    setApiError(null);
  }, []);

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

  const setConfirmPassword = useCallback((confirmPassword: string) => {
    setValues((prev) => ({ ...prev, confirmPassword }));
    setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
    setApiError(null);
  }, []);

  const setAgreed = useCallback((agreed: boolean) => {
    setValues((prev) => ({ ...prev, agreed }));
    setErrors((prev) => ({ ...prev, agreed: undefined }));
    setApiError(null);
  }, []);

  const resetErrors = useCallback(() => {
    setErrors({});
    setApiError(null);
  }, []);

  const validateForm = (): boolean => {
    const fieldErrors: RegisterFormErrors = {};
    const parsed = registerSchema.safeParse(values);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof RegisterFormErrors | undefined;
        if (field && !fieldErrors[field]) {
          fieldErrors[field] = issue.message;
        }
      }
    }
    if (!values.agreed) {
      fieldErrors.agreed =
        "Please agree to CineTrack's community guidelines before registering.";
    }
    setErrors(fieldErrors);
    return Object.keys(fieldErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    setApiError(null);
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      const response = await authClient.register({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
        confirmPassword: values.confirmPassword,
      });

      setIsLoading(false);
      toast.success(`Account created! Welcome to CineTrack, ${response.user.name}.`);

      if (onSuccess) {
        onSuccess(response);
      } else {
        router.push(ROUTES.PUBLIC.HOME);
        router.refresh();
      }
    } catch (err) {
      setIsLoading(false);
      const message =
        err instanceof HttpClientError
          ? err.message
          : "Unable to create account. Please try again.";
      setApiError(message);
      toast.error(message);

      if (err instanceof HttpClientError && err.errors) {
        setErrors({
          name: err.errors.name?.[0],
          email: err.errors.email?.[0],
          password: err.errors.password?.[0],
          confirmPassword: err.errors.confirmPassword?.[0],
        });
      }
    }
  };

  return {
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
    resetErrors,
  };
}
