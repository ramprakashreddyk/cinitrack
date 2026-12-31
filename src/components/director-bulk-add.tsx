"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import { Code2, ListPlus, Plus, Trash2 } from "lucide-react";
import {
  bulkAddDirectorMoviesAction,
  type ActionState,
} from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface BulkRow {
  key: number;
  title: string;
  releaseDate: string;
  verdict: string;
  collection: string;
}

const initialState: ActionState = {};
const NO_VERDICT = "__none__";

const SAMPLE_JSON = `[
  {
    "title": "Magadheera",
    "releaseDate": "2009-07-31",
    "verdict": "blockbuster",
    "actor": "Ram Charan",
    "actress": "Kajal Aggarwal",
    "productionHouse": "Geetha Arts"
  }
]`;

function createEmptyRow(key: number): BulkRow {
  return {
    key,
    title: "",
    releaseDate: "",
    verdict: NO_VERDICT,
    collection: "",
  };
}

export function DirectorBulkAdd({
  directorId,
  directorName,
}: {
  directorId: string;
  directorName: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"rows" | "json">("rows");
  const [nextKey, setNextKey] = useState(4);
  const [rows, setRows] = useState<BulkRow[]>(() => [
    createEmptyRow(1),
    createEmptyRow(2),
    createEmptyRow(3),
  ]);

  const [jsonText, setJsonText] = useState("");
  const [upsertMode, setUpsertMode] = useState(true);
  const [jsonPending, setJsonPending] = useState(false);
  const [jsonMessage, setJsonMessage] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);

  const boundAction = bulkAddDirectorMoviesAction.bind(null, directorId);
  const [state, formAction, pending] = useActionState(boundAction, initialState);

  function updateRow(key: number, patch: Partial<BulkRow>) {
    setRows((prev) =>
      prev.map((row) => (row.key === key ? { ...row, ...patch } : row))
    );
  }

  function addRow() {
    setRows((prev) => [...prev, createEmptyRow(nextKey)]);
    setNextKey((k) => k + 1);
  }

  function removeRow(key: number) {
    setRows((prev) => (prev.length > 1 ? prev.filter((r) => r.key !== key) : prev));
  }

  async function handleJsonImport(e: React.FormEvent) {
    e.preventDefault();
    setJsonMessage(null);

    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonText);
    } catch {
      setJsonMessage({
        type: "error",
        text: "Invalid JSON. Please provide a valid JSON array of movie objects.",
      });
      return;
    }

    setJsonPending(true);
    try {
      const url = `/api/directors/${directorId}/movies${upsertMode ? "?mode=upsert" : ""}`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed),
      });
      const data = (await res.json()) as {
        error?: string;
        inserted?: number;
        updated?: number;
        skipped?: number;
      };
      if (!res.ok) {
        setJsonMessage({
          type: "error",
          text: data.error ?? "Failed to import movies.",
        });
        return;
      }

      setJsonMessage({
        type: "success",
        text: `Imported: ${data.inserted ?? 0} added, ${data.updated ?? 0} updated, ${data.skipped ?? 0} skipped.`,
      });
      setJsonText("");
      router.refresh();
    } catch {
      setJsonMessage({
        type: "error",
        text: "Network error while importing movies.",
      });
    } finally {
      setJsonPending(false);
    }
  }

  const serializedEntries = JSON.stringify(
    rows.map((r) => ({
      title: r.title,
      releaseDate: r.releaseDate,
      verdict: r.verdict === NO_VERDICT ? "" : r.verdict,
      collection: r.collection,
    }))
  );

  if (!open) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-400/30 bg-indigo-500/10 p-4 backdrop-blur-xl">
        <div>
          <p className="text-sm font-semibold text-white">
            Build {directorName}&apos;s Filmography
          </p>
          <p className="text-xs text-neutral-400">
            Log multiple movies via rows or paste a JSON array of movie objects.
          </p>
        </div>
        <Button
          type="button"
          onClick={() => setOpen(true)}
          className="rounded-full bg-linear-to-r from-indigo-600 to-violet-600 shadow-sm hover:from-indigo-500 hover:to-violet-500"
        >
          <Plus className="mr-1.5 h-4 w-4" />
          Bulk Add / Import
        </Button>
      </div>
    );
  }

  return (
    <Card className="border-white/15 bg-white/4 backdrop-blur-xl">
      <CardContent className="space-y-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-white">
              Bulk Add Movies for {directorName}
            </h2>
            <p className="text-xs text-neutral-400">
              Endpoint:{" "}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-[11px] text-neutral-200">
                POST /api/directors/{directorId}/movies
              </code>
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant={mode === "rows" ? "default" : "outline"}
              size="sm"
              onClick={() => setMode("rows")}
              className="rounded-full text-xs"
            >
              <ListPlus className="mr-1 h-3.5 w-3.5" />
              Row Editor
            </Button>
            <Button
              type="button"
              variant={mode === "json" ? "default" : "outline"}
              size="sm"
              onClick={() => setMode("json")}
              className="rounded-full text-xs"
            >
              <Code2 className="mr-1 h-3.5 w-3.5" />
              Paste JSON
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setOpen(false)}
            >
              Close
            </Button>
          </div>
        </div>

        {mode === "rows" ? (
          <form action={formAction} className="space-y-3">
            <input type="hidden" name="entries" value={serializedEntries} />

            <div className="space-y-2.5">
              {rows.map((row, idx) => (
                <div
                  key={row.key}
                  className="grid gap-2 rounded-xl border border-white/12 bg-white/4 p-3 sm:grid-cols-12 sm:items-center"
                >
                  <div className="sm:col-span-4">
                    <Input
                      value={row.title}
                      onChange={(e) => updateRow(row.key, { title: e.target.value })}
                      placeholder={`Movie #${idx + 1} title`}
                      className="border-white/15 bg-white/5 text-white"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <Input
                      type="date"
                      value={row.releaseDate}
                      onChange={(e) =>
                        updateRow(row.key, { releaseDate: e.target.value })
                      }
                      className="border-white/15 bg-white/5 text-white"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <Select
                      value={row.verdict}
                      onValueChange={(value) => updateRow(row.key, { verdict: value })}
                    >
                      <SelectTrigger className="border-white/15 bg-white/5 text-white">
                        <SelectValue placeholder="Status / Verdict" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={NO_VERDICT}>Upcoming / Auto</SelectItem>
                        <SelectItem value="blockbuster">Blockbuster</SelectItem>
                        <SelectItem value="super-hit">Super Hit</SelectItem>
                        <SelectItem value="hit">Hit</SelectItem>
                        <SelectItem value="average">Average</SelectItem>
                        <SelectItem value="flop">Flop</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center gap-1.5 sm:col-span-2">
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      value={row.collection}
                      onChange={(e) =>
                        updateRow(row.key, { collection: e.target.value })
                      }
                      placeholder="Cr"
                      className="border-white/15 bg-white/5 text-white"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeRow(row.key)}
                      disabled={rows.length <= 1}
                      aria-label="Remove row"
                      className="shrink-0 px-2 text-neutral-400 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            {state.error && <p className="text-sm text-red-600">{state.error}</p>}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addRow}
                className="rounded-full"
              >
                <Plus className="mr-1 h-3.5 w-3.5" />
                Add another row
              </Button>
              <Button
                type="submit"
                disabled={pending}
                className="rounded-full bg-linear-to-r from-indigo-600 to-violet-600 px-6 shadow-sm hover:from-indigo-500 hover:to-violet-500"
              >
                {pending ? "Saving…" : "Save Filmography"}
              </Button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleJsonImport} className="space-y-3">
            <textarea
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              rows={9}
              placeholder={SAMPLE_JSON}
              className="w-full rounded-xl border border-white/15 bg-white/5 p-3 font-mono text-xs text-white outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="flex items-center gap-2 text-xs text-neutral-600">
                <input
                  type="checkbox"
                  checked={upsertMode}
                  onChange={(e) => setUpsertMode(e.target.checked)}
                  className="rounded border-white/25 bg-white/5 accent-indigo-500"
                />
                Update existing movies with matching titles (upsert)
              </label>
              <Button
                type="submit"
                disabled={jsonPending || !jsonText.trim()}
                className="rounded-full bg-linear-to-r from-indigo-600 to-violet-600 px-6 shadow-sm hover:from-indigo-500 hover:to-violet-500"
              >
                {jsonPending ? "Importing…" : "Import JSON Array"}
              </Button>
            </div>
            {jsonMessage && (
              <p
                className={`text-sm ${
                  jsonMessage.type === "error" ? "text-red-600" : "text-emerald-700"
                }`}
              >
                {jsonMessage.text}
              </p>
            )}
          </form>
        )}
      </CardContent>
    </Card>
  );
}
