"use client";

import { useState, type ReactNode } from "react";
import { BarChart3, Tv, Users } from "lucide-react";

type DetailTab = "box-office" | "cast-story" | "ott-family";

export function MovieDetailTabs({
  boxOfficeContent,
  castStoryContent,
  ottFamilyContent,
}: {
  boxOfficeContent: ReactNode;
  castStoryContent: ReactNode;
  ottFamilyContent: ReactNode;
}) {
  const [tab, setTab] = useState<DetailTab>("box-office");

  const tabs: { id: DetailTab; label: string; icon: typeof BarChart3 }[] = [
    { id: "box-office", label: "Box Office", icon: BarChart3 },
    { id: "cast-story", label: "Cast & Story", icon: Users },
    { id: "ott-family", label: "OTT & Family", icon: Tv },
  ];

  return (
    <div className="space-y-5">
      {/* 3-Tab Segmented Switcher */}
      <div className="grid grid-cols-3 gap-1 rounded-2xl border border-white/15 bg-white/4 p-1 backdrop-blur-xl">
        {tabs.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`flex items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-xs font-semibold transition-all sm:text-sm ${
                active
                  ? "bg-linear-to-r from-indigo-500 via-violet-500 to-cyan-500 text-white shadow-md"
                  : "text-neutral-300 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>

      <div>
        {tab === "box-office" && boxOfficeContent}
        {tab === "cast-story" && castStoryContent}
        {tab === "ott-family" && ottFamilyContent}
      </div>
    </div>
  );
}
