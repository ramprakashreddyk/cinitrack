"use client";

import { useEffect, useState } from "react";
import { useActionState } from "react";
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
          <div className="sticky top-0 z-10 border-b border-neutral-100 bg-white p-1.5">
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

  const [actorId, setActorId] = useState(movie?.actorId ?? "");
  const [actressId, setActressId] = useState(movie?.actressId ?? "");
  const [directorId, setDirectorId] = useState(movie?.directorId ?? "");
  const [productionHouseId, setProductionHouseId] = useState(movie?.productionHouseId ?? "");
  const [verdict, setVerdict] = useState<string>(movie?.verdict ?? "__auto__");
  const [language, setLanguage] = useState<string>(movie?.language ?? NONE);

  const [activeModal, setActiveModal] = useState<ActiveModal>(null);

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
      <form action={formAction} className="space-y-4">
        <Field label="Movie name" name="title" defaultValue={movie?.title} required />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Release date"
            name="releaseDate"
            type="date"
            defaultValue={movie ? toDateInputValue(movie.releaseDate) : undefined}
            required
          />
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
