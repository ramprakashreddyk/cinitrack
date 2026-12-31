"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function SyncMoviesButton() {
  const router = useRouter();
  const [syncing, setSyncing] = useState(false);
  const [resultMsg, setResultMsg] = useState<string | null>(null);

  async function handleSync() {
    setSyncing(true);
    setResultMsg(null);
    try {
      const res = await fetch("/api/movies/sync", { method: "POST" });
      const data = (await res.json()) as {
        syncedCount?: number;
        totalChecked?: number;
        error?: string;
      };
      if (!res.ok) {
        setResultMsg(data.error || "Sync failed");
        return;
      }
      setResultMsg(
        data.totalChecked === 0
          ? "All movies already synced"
          : `Synced ${data.syncedCount ?? 0} of ${data.totalChecked ?? 0} movies`
      );
      router.refresh();
    } catch {
      setResultMsg("Sync failed");
    } finally {
      setSyncing(false);
    }
  }

  return (
    <div className="flex items-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={syncing}
        onClick={handleSync}
        title="Fetch posters, trailers, genres & OTT info for existing movies"
        className="rounded-full border-white/15 bg-white/8 text-neutral-100 hover:bg-white/15 hover:text-white"
      >
        {syncing ? (
          <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
        ) : (
          <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
        )}
        {syncing ? "Syncing..." : "Sync TMDB"}
      </Button>
      {resultMsg && (
        <span className="text-xs font-medium text-emerald-400">
          {resultMsg}
        </span>
      )}
    </div>
  );
}
