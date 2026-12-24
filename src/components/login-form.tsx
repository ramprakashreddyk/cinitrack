"use client";

import { useActionState } from "react";
import { loginAction, type ActionState } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState: ActionState = {};

export function LoginForm({ next }: { next: string }) {
  const [state, formAction, pending] = useActionState(loginAction, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <div className="space-y-1.5">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          required
          autoFocus
          className="focus-visible:ring-indigo-500"
        />
      </div>

      {state.error && <p className="text-sm text-red-600">{state.error}</p>}

      <Button
        type="submit"
        disabled={pending}
        className="w-full bg-linear-to-r from-indigo-600 to-violet-600 py-6 text-base shadow-sm shadow-indigo-900/20 hover:from-indigo-500 hover:to-violet-500"
      >
        {pending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
