"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import {
  quickAddDailyCollectionAction,
  type ActionState,
} from "@/app/actions";
import { toDateInputValue } from "@/lib/format";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState: ActionState = {};

export function QuickCollectionModal({
  movieId,
  movieTitle,
}: {
  movieId: string;
  movieTitle: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(
    async (prev: ActionState, formData: FormData) => {
      const result = await quickAddDailyCollectionAction(movieId, prev, formData);
      if (result.success) {
        setOpen(false);
        router.refresh();
      }
      return result;
    },
    initialState
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-7 rounded-full border-emerald-200 bg-emerald-50/70 px-2.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100 hover:text-emerald-900"
        >
          <Plus className="mr-1 h-3 w-3" />
          Log ₹
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="truncate">Log Collection — {movieTitle}</DialogTitle>
        </DialogHeader>
        <form action={formAction} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor={`quick-date-${movieId}`}>Date</Label>
            <Input
              id={`quick-date-${movieId}`}
              name="date"
              type="date"
              required
              defaultValue={toDateInputValue(new Date())}
              className="focus-visible:ring-indigo-500"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`quick-amount-${movieId}`}>Collection (Cr)</Label>
            <Input
              id={`quick-amount-${movieId}`}
              name="amount"
              type="number"
              step="0.01"
              min="0"
              required
              autoFocus
              placeholder="e.g. 12.50"
              className="focus-visible:ring-indigo-500"
            />
          </div>
          {state.error && <p className="text-sm text-red-600">{state.error}</p>}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={pending}
              className="bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500"
            >
              {pending ? "Saving…" : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
