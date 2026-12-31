"use client";

import { useRouter, useSearchParams } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function MonthFilterSelect({
  months,
  selectedMonth,
  basePath = "/",
  paramName = "month",
  resetParams = ["monthPage"],
  includeAllOption = false,
  allLabel = "All months",
}: {
  months: { value: string; label: string }[];
  selectedMonth: string;
  basePath?: string;
  paramName?: string;
  resetParams?: string[];
  includeAllOption?: boolean;
  allLabel?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function handleChange(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    for (const key of resetParams) {
      params.delete(key);
    }
    if (value === "all" && includeAllOption) {
      params.delete(paramName);
    } else {
      params.set(paramName, value);
    }
    const qs = params.toString();
    router.push(qs ? `${basePath}?${qs}` : basePath);
  }

  return (
    <Select value={selectedMonth} onValueChange={handleChange}>
      <SelectTrigger
        className="w-full border-white/15 bg-white/5 text-white focus:ring-indigo-500 sm:w-48"
        aria-label="Filter by month"
      >
        <SelectValue placeholder="Select month" />
      </SelectTrigger>
      <SelectContent>
        {includeAllOption && <SelectItem value="all">{allLabel}</SelectItem>}
        {months.map((m) => (
          <SelectItem key={m.value} value={m.value}>
            {m.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
