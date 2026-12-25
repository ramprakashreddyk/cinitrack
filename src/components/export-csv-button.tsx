"use client";

import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface CsvExportRow {
  title: string;
  releaseDate: string;
  language: string;
  director: string;
  actor: string;
  actress: string;
  productionHouse: string;
  targetCr: string;
  achievedCr: string;
  verdict: string;
}

function escapeCsvCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function ExportCsvButton({
  rows,
  filename = "movies-export.csv",
  label = "Export CSV",
}: {
  rows: CsvExportRow[];
  filename?: string;
  label?: string;
}) {
  function handleExport() {
    if (rows.length === 0) return;

    const headers = [
      "Title",
      "Release Date",
      "Language",
      "Director",
      "Actor",
      "Actress",
      "Production House",
      "Target (Cr)",
      "Achieved (Cr)",
      "Verdict",
    ];

    const lines = [
      headers.join(","),
      ...rows.map((r) =>
        [
          r.title,
          r.releaseDate,
          r.language,
          r.director,
          r.actor,
          r.actress,
          r.productionHouse,
          r.targetCr,
          r.achievedCr,
          r.verdict,
        ]
          .map(escapeCsvCell)
          .join(",")
      ),
    ];

    const blob = new Blob([lines.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={rows.length === 0}
      onClick={handleExport}
      className="rounded-full"
    >
      <Download className="mr-1.5 h-3.5 w-3.5" />
      {label}
    </Button>
  );
}
