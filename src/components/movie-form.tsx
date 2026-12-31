"use client";

import { useEffect, useState } from "react";
import { useActionState } from "react";
import { Loader2, Search, Sparkles } from "lucide-react";
import type { ActionState } from "@/app/actions";
import { createPersonAction, createProductionHouseAction } from "@/app/actions";
import { MOVIE_LANGUAGES } from "@/lib/movie-constants";
import type { Movie } from "@/lib/movies";
import type { EntityItem } from "@/components/entity-manager";
import { toDateInputValue } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const initialState: ActionState = {};
const NONE = "__none__";

function Field({
  label,
  name,
  defaultValue,
  type = "text",
  required,
  step,
  min,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  type?: string;
  required?: boolean;
  step?: string;
  min?: string;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={name}>
        {label}
        {required && <span className="text-red-500"> *</span>}
      </Label>
      <Input
        id={name}
        name={name}
        type={type}
        defaultValue={defaultValue}
        required={required}
        step={step}
        min={min}
        className="focus-visible:ring-indigo-500"
      />
    </div>
  );
}

function AddEntityModal({
  title,
  fieldLabel,
  action,
  onClose,
  onCreated,
}: {
  title: string;
  fieldLabel: string;
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  onClose: () => void;
  onCreated: (item: EntityItem) => void;
}) {
  const [state, formAction, pending] = useActionState(action, initialState);

  useEffect(() => {
    if (state.created) {
      onCreated(state.created);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.created]);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <form action={formAction} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="modal-name">{fieldLabel}</Label>
            <Input
              id="modal-name"
              name="name"
              required
              autoFocus
              autoComplete="off"
              className="focus-visible:ring-indigo-500"
            />
          </div>
          {state.error && <p className="text-sm text-red-600">{state.error}</p>}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={pending}
              className="bg-linear-to-r from-indigo-600 to-violet-600 shadow-sm shadow-indigo-900/20 hover:from-indigo-500 hover:to-violet-500"
            >
              {pending ? "Adding…" : "Add"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function SelectField({
  label,
  name,
  options,
  value,
  onChange,
  onAddNew,
}: {
  label: string;
  name: string;
  options: EntityItem[];
  value: string;
  onChange: (value: string) => void;
  onAddNew: () => void;
}) {
  const [search, setSearch] = useState("");
  const filtered = search.trim()
    ? options.filter((o) =>
        o.name.toLowerCase().includes(search.trim().toLowerCase())
      )
    : options;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <Label htmlFor={name}>{label}</Label>
        <Button
          type="button"
          variant="link"
          onClick={onAddNew}
          className="h-auto p-0 text-xs text-indigo-600 hover:text-indigo-800"
        >
          + New
        </Button>
      </div>
      <input type="hidden" name={name} value={value} />
      <Select
        value={value || NONE}
        onValueChange={(next) => {
          onChange(next === NONE ? "" : next);
          setSearch("");
        }}
      >
        <SelectTrigger id={name} className="focus:ring-indigo-500">
          <SelectValue placeholder="— None —" />
        </SelectTrigger>
        <SelectContent>
          <div className="sticky top-0 z-10 border-b border-white/10 bg-[#0b0d14]/95 p-1.5 backdrop-blur-xl">
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.stopPropagation()}
              placeholder={`Search ${label.toLowerCase()}...`}
              className="h-8 text-xs focus-visible:ring-indigo-500"
            />
          </div>
          <SelectItem value={NONE}>— None —</SelectItem>
          {filtered.length === 0 ? (
            <div className="px-2 py-3 text-center text-xs text-neutral-400">
              No matches found
            </div>
          ) : (
            filtered.map((option) => (
              <SelectItem key={option.id} value={option.id}>
                {option.name}
              </SelectItem>
            ))
          )}
        </SelectContent>
      </Select>
    </div>
  );
}

type ActiveModal = "actor" | "actress" | "director" | "productionHouse" | null;

export function MovieForm({
  action,
  movie,
  people,
  productionHouses,
  submitLabel,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  movie?: Movie;
  people: EntityItem[];
  productionHouses: EntityItem[];
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState(action, initialState);

  const [peopleList, setPeopleList] = useState(people);
  const [productionHouseList, setProductionHouseList] = useState(productionHouses);

  const [title, setTitle] = useState(movie?.title ?? "");
  const [releaseDate, setReleaseDate] = useState(
    movie ? toDateInputValue(movie.releaseDate) : ""
  );
  const [actorId, setActorId] = useState(movie?.actorId ?? "");
  const [actressId, setActressId] = useState(movie?.actressId ?? "");
  const [directorId, setDirectorId] = useState(movie?.directorId ?? "");
  const [productionHouseId, setProductionHouseId] = useState(movie?.productionHouseId ?? "");
  const [verdict, setVerdict] = useState<string>(movie?.verdict ?? "__auto__");
  const [language, setLanguage] = useState<string>(movie?.language ?? NONE);
  const [notifyFamily, setNotifyFamily] = useState(true);

  const [tmdbMeta, setTmdbMeta] = useState<{
    tmdbId: number | null;
    posterUrl: string | null;
    backdropUrl: string | null;
    trailerKey: string | null;
    overview: string | null;
    tagline: string | null;
    runtime: number | null;
    genres: string[];
    certification: string | null;
    tmdbRating: number | null;
  }>({
    tmdbId: movie?.tmdbId ?? null,
    posterUrl: movie?.posterUrl ?? null,
    backdropUrl: movie?.backdropUrl ?? null,
    trailerKey: movie?.trailerKey ?? null,
    overview: movie?.overview ?? null,
    tagline: movie?.tagline ?? null,
    runtime: movie?.runtime ?? null,
    genres: movie?.genres ?? [],
    certification: movie?.certification ?? null,
    tmdbRating: movie?.tmdbRating ?? null,
  });

  const [tmdbQuery, setTmdbQuery] = useState("");
  const [tmdbSearching, setTmdbSearching] = useState(false);
  const [tmdbHits, setTmdbHits] = useState<
    { tmdbId: number; title: string; releaseDate: string; posterUrl: string | null }[]
  >([]);
  const [tmdbFilling, setTmdbFilling] = useState(false);

  const [activeModal, setActiveModal] = useState<ActiveModal>(null);

  async function handleTmdbSearch() {
    if (!tmdbQuery.trim()) return;
    setTmdbSearching(true);
    try {
      const res = await fetch(
        `/api/movies/search?q=${encodeURIComponent(tmdbQuery.trim())}`
      );
      const data = (await res.json()) as {
        results?: {
          tmdbId: number;
          title: string;
          releaseDate: string;
          posterUrl: string | null;
        }[];
      };
      setTmdbHits(data.results ?? []);
    } catch {
      setTmdbHits([]);
    } finally {
      setTmdbSearching(false);
    }
  }

  async function handleTmdbAutofill(tmdbId: number) {
    setTmdbFilling(true);
    try {
      const res = await fetch(`/api/movies/search?tmdbId=${tmdbId}`);
      const data = (await res.json()) as {
        movie?: {
          tmdbId: number;
          title: string;
          releaseDate: string;
          language: string | null;
          posterUrl: string | null;
          backdropUrl: string | null;
          trailerKey: string | null;
          overview: string;
          tagline: string | null;
          runtime: number | null;
          genres: string[];
          certification: string | null;
          tmdbRating: number | null;
          actor: string | null;
          actress: string | null;
          director: string | null;
          productionHouse: string | null;
        };
      };
      const m = data.movie;
      if (!m) return;

      setTitle(m.title);
      if (m.releaseDate) setReleaseDate(m.releaseDate);
      if (m.language) setLanguage(m.language);

      const matchPerson = (name: string | null) => {
        if (!name) return "";
        const found = peopleList.find(
          (p) => p.name.toLowerCase() === name.toLowerCase()
        );
        return found?.id ?? "";
      };
      const matchHouse = (name: string | null) => {
        if (!name) return "";
        const found = productionHouseList.find(
          (h) => h.name.toLowerCase() === name.toLowerCase()
        );
        return found?.id ?? "";
      };

      const matchedActor = matchPerson(m.actor);
      const matchedActress = matchPerson(m.actress);
      const matchedDirector = matchPerson(m.director);
      const matchedHouse = matchHouse(m.productionHouse);
      if (matchedActor) setActorId(matchedActor);
      if (matchedActress) setActressId(matchedActress);
      if (matchedDirector) setDirectorId(matchedDirector);
      if (matchedHouse) setProductionHouseId(matchedHouse);

      setTmdbMeta({
        tmdbId: m.tmdbId,
        posterUrl: m.posterUrl,
        backdropUrl: m.backdropUrl,
        trailerKey: m.trailerKey,
        overview: m.overview || null,
        tagline: m.tagline,
        runtime: m.runtime,
        genres: m.genres ?? [],
        certification: m.certification,
        tmdbRating: m.tmdbRating,
      });
      setTmdbHits([]);
    } finally {
      setTmdbFilling(false);
    }
  }

  function handlePersonCreated(item: EntityItem, setter: (id: string) => void) {
    setPeopleList((previous) => [...previous, item].sort((a, b) => a.name.localeCompare(b.name)));
    setter(item.id);
    setActiveModal(null);
  }

  function handleProductionHouseCreated(item: EntityItem) {
    setProductionHouseList((previous) =>
      [...previous, item].sort((a, b) => a.name.localeCompare(b.name))
    );
    setProductionHouseId(item.id);
    setActiveModal(null);
  }

  return (
    <>
      {!movie && (
        <div className="mb-5 rounded-xl border border-indigo-400/30 bg-indigo-500/12 p-3.5 backdrop-blur-xl">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-indigo-800">
            <Sparkles className="h-3.5 w-3.5" />
            Quick Auto-fill from TMDB
          </div>
          <div className="flex gap-2">
            <Input
              type="text"
              placeholder="Search movie title on TMDB..."
              value={tmdbQuery}
              onChange={(e) => setTmdbQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  void handleTmdbSearch();
                }
              }}
              className="h-9 border-white/15 bg-white/5 text-sm text-white placeholder:text-neutral-500"
            />
            <Button
              type="button"
              size="sm"
              variant="secondary"
              disabled={tmdbSearching || tmdbFilling}
              onClick={handleTmdbSearch}
              className="h-9 shrink-0"
            >
              {tmdbSearching || tmdbFilling ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Search className="mr-1.5 h-3.5 w-3.5" />
              )}
              Search
            </Button>
          </div>
          {tmdbHits.length > 0 && (
            <div className="mt-2 max-h-52 divide-y divide-white/10 overflow-y-auto rounded-lg border border-white/15 bg-[#0e1322]">
              {tmdbHits.map((hit) => (
                <button
                  key={hit.tmdbId}
                  type="button"
                  onClick={() => handleTmdbAutofill(hit.tmdbId)}
                  className="flex w-full items-center gap-3 px-3 py-2 text-left text-xs transition-colors hover:bg-indigo-500/15"
                >
                  {hit.posterUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={hit.posterUrl}
                      alt={hit.title}
                      className="h-10 w-7 shrink-0 rounded object-cover"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-white">
                      {hit.title}
                    </p>
                    <p className="text-[11px] text-neutral-500">
                      {hit.releaseDate || "Date TBA"}
                    </p>
                  </div>
                  <span className="text-[11px] font-medium text-indigo-600">
                    Use →
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <form action={formAction} className="space-y-4">
        <input type="hidden" name="tmdbId" value={tmdbMeta.tmdbId ?? ""} />
        <input type="hidden" name="posterUrl" value={tmdbMeta.posterUrl ?? ""} />
        <input type="hidden" name="backdropUrl" value={tmdbMeta.backdropUrl ?? ""} />
        <input type="hidden" name="trailerKey" value={tmdbMeta.trailerKey ?? ""} />
        <input type="hidden" name="overview" value={tmdbMeta.overview ?? ""} />
        <input type="hidden" name="tagline" value={tmdbMeta.tagline ?? ""} />
        <input type="hidden" name="runtime" value={tmdbMeta.runtime ?? ""} />
        <input type="hidden" name="genres" value={tmdbMeta.genres.join(",")} />
        <input type="hidden" name="certification" value={tmdbMeta.certification ?? ""} />
        <input type="hidden" name="tmdbRating" value={tmdbMeta.tmdbRating ?? ""} />
        <input type="hidden" name="notifyFamily" value={notifyFamily ? "on" : "off"} />

        <div className="space-y-1.5">
          <Label htmlFor="title">
            Movie name <span className="text-red-500">*</span>
          </Label>
          <Input
            id="title"
            name="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="focus-visible:ring-indigo-500"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="releaseDate">
              Release date <span className="text-red-500">*</span>
            </Label>
            <Input
              id="releaseDate"
              name="releaseDate"
              type="date"
              value={releaseDate}
              onChange={(e) => setReleaseDate(e.target.value)}
              required
              className="focus-visible:ring-indigo-500"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="language">Language / Industry</Label>
            <input type="hidden" name="language" value={language} />
            <Select value={language} onValueChange={setLanguage}>
              <SelectTrigger id="language" className="focus:ring-indigo-500">
                <SelectValue placeholder="— Optional —" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NONE}>— Optional —</SelectItem>
                {MOVIE_LANGUAGES.map((lang) => (
                  <SelectItem key={lang} value={lang}>
                    {lang}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            label="Actor"
            name="actorId"
            options={peopleList}
            value={actorId}
            onChange={setActorId}
            onAddNew={() => setActiveModal("actor")}
          />
          <SelectField
            label="Actress"
            name="actressId"
            options={peopleList}
            value={actressId}
            onChange={setActressId}
            onAddNew={() => setActiveModal("actress")}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            label="Director"
            name="directorId"
            options={peopleList}
            value={directorId}
            onChange={setDirectorId}
            onAddNew={() => setActiveModal("director")}
          />
          <SelectField
            label="Production house"
            name="productionHouseId"
            options={productionHouseList}
            value={productionHouseId}
            onChange={setProductionHouseId}
            onAddNew={() => setActiveModal("productionHouse")}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Target (Cr)"
            name="targetCollection"
            type="number"
            step="0.01"
            min="0"
            defaultValue={movie?.targetCollection?.toString()}
          />
          <div className="space-y-1.5">
            <Label htmlFor="verdict">Box Office Verdict</Label>
            <input type="hidden" name="verdict" value={verdict} />
            <Select value={verdict} onValueChange={setVerdict}>
              <SelectTrigger id="verdict" className="focus:ring-indigo-500">
                <SelectValue placeholder="Auto (from target)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__auto__">Auto (from target)</SelectItem>
                <SelectItem value="blockbuster">Blockbuster</SelectItem>
                <SelectItem value="super-hit">Super Hit</SelectItem>
                <SelectItem value="hit">Hit</SelectItem>
                <SelectItem value="average">Average</SelectItem>
                <SelectItem value="flop">Flop</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {!movie && (
          <label className="flex cursor-pointer items-center gap-2 text-xs text-neutral-300">
            <input
              type="checkbox"
              checked={notifyFamily}
              onChange={(e) => setNotifyFamily(e.target.checked)}
              className="h-4 w-4 rounded border-white/25 bg-white/5 accent-indigo-500 focus:ring-indigo-500"
            />
            Notify family members (In-App + Push alert)
          </label>
        )}

        {state.error && <p className="text-sm text-red-600">{state.error}</p>}

        <Button
          type="submit"
          disabled={pending}
          className="w-full bg-linear-to-r from-indigo-600 to-violet-600 py-6 text-base shadow-sm shadow-indigo-900/20 hover:from-indigo-500 hover:to-violet-500"
        >
          {pending ? "Saving…" : submitLabel}
        </Button>
      </form>

      {activeModal === "actor" && (
        <AddEntityModal
          title="Add actor"
          fieldLabel="Person name"
          action={createPersonAction}
          onClose={() => setActiveModal(null)}
          onCreated={(item) => handlePersonCreated(item, setActorId)}
        />
      )}
      {activeModal === "actress" && (
        <AddEntityModal
          title="Add actress"
          fieldLabel="Person name"
          action={createPersonAction}
          onClose={() => setActiveModal(null)}
          onCreated={(item) => handlePersonCreated(item, setActressId)}
        />
      )}
      {activeModal === "director" && (
        <AddEntityModal
          title="Add director"
          fieldLabel="Person name"
          action={createPersonAction}
          onClose={() => setActiveModal(null)}
          onCreated={(item) => handlePersonCreated(item, setDirectorId)}
        />
      )}
      {activeModal === "productionHouse" && (
        <AddEntityModal
          title="Add production house"
          fieldLabel="Production house name"
          action={createProductionHouseAction}
          onClose={() => setActiveModal(null)}
          onCreated={handleProductionHouseCreated}
        />
      )}
    </>
  );
}
