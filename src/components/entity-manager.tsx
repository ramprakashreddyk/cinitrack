"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pencil, Search, X } from "lucide-react";
import type { ActionState } from "@/app/actions";
import { PaginationControls } from "@/components/pagination-controls";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState: ActionState = {};

export interface EntityItem {
  id: string;
  name: string;
}

type BoundAction = (state: ActionState, formData: FormData) => Promise<ActionState>;
type IdBoundAction = (
  id: string,
  state: ActionState,
  formData: FormData
) => Promise<ActionState>;

function EntityRow({
  item,
  deleteAction,
  renameAction,
  detailBasePath,
}: {
  item: EntityItem;
  deleteAction: IdBoundAction;
  renameAction?: IdBoundAction;
  detailBasePath?: string;
}) {
  const [editing, setEditing] = useState(false);
  const [deleteState, deleteFormAction, deletePending] = useActionState(
    deleteAction.bind(null, item.id),
    initialState
  );
  const [renameState, renameFormAction, renamePending] = useActionState(
    (renameAction ?? deleteAction).bind(null, item.id),
    initialState
  );

  return (
    <li>
      <Card className="transition-colors hover:border-indigo-200">
        <CardContent className="p-4">
          {editing && renameAction ? (
            <form action={renameFormAction} className="space-y-2">
              <Input
                name="name"
                defaultValue={item.name}
                required
                autoFocus
                autoComplete="off"
                className="h-8 text-sm focus-visible:ring-indigo-500"
              />
              <div className="flex items-center justify-end gap-1.5">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setEditing(false)}
                  className="h-7 rounded-full px-2.5 text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={renamePending}
                  className="h-7 rounded-full bg-indigo-600 px-3 text-xs hover:bg-indigo-500"
                >
                  {renamePending ? "Saving…" : "Save"}
                </Button>
              </div>
              {renameState.error && (
                <p className="text-xs text-red-600">{renameState.error}</p>
              )}
            </form>
          ) : (
            <>
              <div className="flex items-center justify-between gap-2">
                {detailBasePath ? (
                  <Link
                    href={`${detailBasePath}/${item.id}`}
                    className="truncate text-sm font-medium text-white hover:text-cyan-300 hover:underline"
                  >
                    {item.name}
                  </Link>
                ) : (
                  <span className="truncate text-sm font-medium text-white">
                    {item.name}
                  </span>
                )}
                <div className="flex shrink-0 items-center gap-1">
                  {renameAction && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setEditing(true)}
                      aria-label={`Rename ${item.name}`}
                      className="h-7 rounded-full px-2 text-neutral-500 hover:text-indigo-600"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                  )}
                  <form action={deleteFormAction}>
                    <Button
                      type="submit"
                      variant="ghost"
                      size="sm"
                      disabled={deletePending}
                      className="h-7 rounded-full px-2.5 text-xs text-red-600 hover:bg-red-50 hover:text-red-700"
                    >
                      Remove
                    </Button>
                  </form>
                </div>
              </div>
              {deleteState.error && (
                <p className="mt-1 text-xs text-red-600">{deleteState.error}</p>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </li>
  );
}

export function EntityManager({
  label,
  fieldLabel,
  items,
  addAction,
  deleteAction,
  renameAction,
  basePath,
  detailBasePath,
  query = "",
  page = 1,
  total = items.length,
  limit = items.length || 18,
  totalPages = 1,
}: {
  label: string;
  fieldLabel: string;
  items: EntityItem[];
  addAction: BoundAction;
  deleteAction: IdBoundAction;
  renameAction?: IdBoundAction;
  basePath?: string;
  detailBasePath?: string;
  query?: string;
  page?: number;
  total?: number;
  limit?: number;
  totalPages?: number;
}) {
  const router = useRouter();
  const [searchText, setSearchText] = useState(query);
  const [state, formAction, pending] = useActionState(addAction, initialState);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!basePath) return;
    const params = new URLSearchParams();
    if (searchText.trim()) params.set("q", searchText.trim());
    const qs = params.toString();
    router.push(qs ? `${basePath}?${qs}` : basePath);
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-6">
          <form action={formAction} className="flex flex-col gap-2 sm:flex-row sm:items-end">
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="name">{fieldLabel}</Label>
              <Input
                id="name"
                name="name"
                required
                autoComplete="off"
                className="focus-visible:ring-indigo-500"
              />
            </div>
            <Button
              type="submit"
              disabled={pending}
              className="w-full shrink-0 bg-linear-to-r from-indigo-600 to-violet-600 shadow-sm shadow-indigo-900/20 hover:from-indigo-500 hover:to-violet-500 sm:w-auto"
            >
              {pending ? "Adding…" : "Add"}
            </Button>
          </form>
        </CardContent>
      </Card>
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}

      {basePath && (
        <form onSubmit={handleSearch} className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <Input
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder={`Search ${label.toLowerCase()}...`}
              className="border-white/15 bg-white/5 pl-9 text-white placeholder:text-neutral-400 focus-visible:ring-indigo-500"
            />
          </div>
          <Button type="submit" variant="secondary" className="shrink-0">
            Search
          </Button>
          {query && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearchText("");
                router.push(basePath);
              }}
            >
              <X className="mr-1 h-3.5 w-3.5" />
              Clear
            </Button>
          )}
        </form>
      )}

      {items.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-neutral-300 bg-white/50 p-8 text-center text-sm text-neutral-500">
          {query
            ? `No ${label.toLowerCase()} match "${query}".`
            : `No ${label.toLowerCase()} added yet.`}
        </p>
      ) : (
        <>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <EntityRow
                key={item.id}
                item={item}
                deleteAction={deleteAction}
                renameAction={renameAction}
                detailBasePath={detailBasePath}
              />
            ))}
          </ul>
          {basePath && (
            <PaginationControls
              basePath={basePath}
              page={page}
              totalPages={totalPages}
              total={total}
              limit={limit}
              searchParams={query ? { q: query } : {}}
            />
          )}
        </>
      )}
    </div>
  );
}
