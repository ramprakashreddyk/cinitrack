"use client";

import { useState } from "react";
import { deleteMovieAction } from "@/app/actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function DeleteMovieButton({ id }: { id: string }) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          className="w-full rounded-xl border-red-300 py-5 text-base font-medium text-red-600 hover:bg-red-50 hover:text-red-700"
        >
          Delete movie
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Delete this movie?</DialogTitle>
          <DialogDescription>
            This will permanently remove the movie and all of its daily collection
            records. This action cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:gap-0">
          <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <form action={deleteMovieAction.bind(null, id)}>
            <Button type="submit" variant="destructive" className="w-full sm:w-auto">
              Yes, delete movie
            </Button>
          </form>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
