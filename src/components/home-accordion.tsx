"use client";

import { useEffect, useState, type ReactNode } from "react";
import { ChevronDown, ChevronsDownUp, ChevronsUpDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function KpiScrollCard({
  sectionId,
  children,
}: {
  sectionId: string;
  children: ReactNode;
}) {
  function handleClick() {
    window.dispatchEvent(
      new CustomEvent("open-home-section", { detail: { id: sectionId } })
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="w-full cursor-pointer text-left transition-transform active:scale-[0.99] focus:outline-none"
    >
      {children}
    </button>
  );
}

export interface AccordionSectionItem {
  id: string;
  title: string;
  subtitle?: string;
  badge?: string;
  accentClass: string;
  defaultOpen?: boolean;
  headerRight?: ReactNode;
  content: ReactNode;
}

export function HomeAccordion({
  sections,
}: {
  sections: AccordionSectionItem[];
}) {
  const [openIds, setOpenIds] = useState<Set<string>>(
    () => new Set(sections.filter((s) => s.defaultOpen).map((s) => s.id))
  );

  useEffect(() => {
    function handleOpenSection(event: Event) {
      const custom = event as CustomEvent<{ id?: string }>;
      const id = custom.detail?.id;
      if (!id) return;

      setOpenIds((prev) => {
        if (prev.has(id)) return prev;
        const next = new Set(prev);
        next.add(id);
        return next;
      });

      window.setTimeout(() => {
        document
          .getElementById(`section-${id}`)
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    }

    window.addEventListener("open-home-section", handleOpenSection);
    return () => window.removeEventListener("open-home-section", handleOpenSection);
  }, []);

  function toggleSection(id: string) {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  const allOpen = sections.every((s) => openIds.has(s.id));

  function toggleAll() {
    if (allOpen) {
      setOpenIds(new Set());
    } else {
      setOpenIds(new Set(sections.map((s) => s.id)));
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={toggleAll}
          className="rounded-full text-xs text-neutral-500 hover:text-neutral-900"
        >
          {allOpen ? (
            <>
              <ChevronsDownUp className="mr-1.5 h-3.5 w-3.5" />
              Collapse all
            </>
          ) : (
            <>
              <ChevronsUpDown className="mr-1.5 h-3.5 w-3.5" />
              Expand all
            </>
          )}
        </Button>
      </div>

      {sections.map((section) => {
        const isOpen = openIds.has(section.id);
        return (
          <section
            key={section.id}
            id={`section-${section.id}`}
            className="scroll-mt-20 overflow-hidden rounded-2xl border border-neutral-200/80 bg-white/80 shadow-sm transition-colors hover:border-indigo-200/80"
          >
            <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`section-panel-${section.id}`}
                onClick={() => toggleSection(section.id)}
                className="flex min-w-0 flex-1 items-start gap-3 text-left focus:outline-none sm:items-center"
              >
                <span
                  className={`mt-1 h-5 w-1.5 shrink-0 rounded-full sm:mt-0 sm:h-6 ${section.accentClass}`}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-bold text-neutral-900 sm:text-xl">
                      {section.title}
                    </h2>
                    {section.badge && (
                      <Badge variant="secondary" className="whitespace-nowrap text-[11px] sm:text-xs">
                        {section.badge}
                      </Badge>
                    )}
                  </div>
                  {section.subtitle && (
                    <p className="mt-0.5 text-xs text-neutral-500 sm:text-sm">
                      {section.subtitle}
                    </p>
                  )}
                </div>
                <ChevronDown
                  className={`mt-1 h-5 w-5 shrink-0 text-neutral-400 transition-transform duration-200 sm:mt-0 ${
                    isOpen ? "rotate-180 text-indigo-600" : ""
                  }`}
                />
              </button>

              {section.headerRight && (
                <div className="w-full pl-4.5 sm:w-auto sm:shrink-0 sm:pl-4">
                  {section.headerRight}
                </div>
              )}
            </div>

            {isOpen && (
              <div
                id={`section-panel-${section.id}`}
                className="border-t border-neutral-100 px-4 py-4 sm:px-6 sm:py-5"
              >
                {section.content}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
