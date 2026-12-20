"use client";

import * as React from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

type ToastVariant = "success" | "error" | "info";

interface ToastItem {
  id: string;
  message: string;
  variant: ToastVariant;
}

type ToastListener = (toasts: ToastItem[]) => void;

const listeners = new Set<ToastListener>();
let toastQueue: ToastItem[] = [];

function notify() {
  const snapshot = [...toastQueue];
  listeners.forEach((listener) => listener(snapshot));
}

function addToast(message: string, variant: ToastVariant) {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  toastQueue = [...toastQueue, { id, message, variant }];
  notify();

  setTimeout(() => {
    dismissToast(id);
  }, 4000);
}

export function dismissToast(id: string) {
  toastQueue = toastQueue.filter((t) => t.id !== id);
  notify();
}

export const toast = {
  success: (message: string) => addToast(message, "success"),
  error: (message: string) => addToast(message, "error"),
  info: (message: string) => addToast(message, "info"),
};

export function Toaster() {
  const [items, setItems] = React.useState<ToastItem[]>([]);

  React.useEffect(() => {
    listeners.add(setItems);
    return () => {
      listeners.delete(setItems);
    };
  }, []);

  if (items.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed top-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 pointer-events-none px-4 sm:px-0"
    >
      {items.map((item) => (
        <div
          key={item.id}
          role="status"
          className={cn(
            "pointer-events-auto flex items-start gap-3 rounded-xl border p-3.5 shadow-lg transition-all",
            item.variant === "error"
              ? "border-destructive/40 bg-card text-destructive"
              : item.variant === "success"
              ? "border-primary/30 bg-card text-foreground"
              : "border-border bg-card text-foreground"
          )}
        >
          {item.variant === "success" && (
            <CheckCircle2
              className="h-4 w-4 shrink-0 text-primary mt-0.5"
              aria-hidden="true"
            />
          )}
          {item.variant === "error" && (
            <AlertCircle
              className="h-4 w-4 shrink-0 text-destructive mt-0.5"
              aria-hidden="true"
            />
          )}
          {item.variant === "info" && (
            <Info
              className="h-4 w-4 shrink-0 text-accent mt-0.5"
              aria-hidden="true"
            />
          )}
          <p className="flex-1 text-sm font-medium leading-snug">
            {item.message}
          </p>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => dismissToast(item.id)}
            className="rounded-sm p-0.5 text-muted-foreground hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}
