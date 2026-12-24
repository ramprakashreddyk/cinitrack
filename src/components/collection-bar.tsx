import { formatCrore } from "@/lib/format";
import { Badge } from "@/components/ui/badge";

export function CollectionBar({
  target,
  achieved,
}: {
  target: number | null;
  achieved: number | null;
}) {
  const hasData = target != null || achieved != null;
  if (!hasData) {
    return <p className="text-sm text-neutral-400">No collection data yet.</p>;
  }

  const percent =
    target && target > 0 && achieved != null
      ? Math.min(Math.round((achieved / target) * 100), 999)
      : null;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <span className="text-neutral-500">
          Target <span className="font-semibold text-neutral-700">{formatCrore(target)}</span>
        </span>
        <span className="text-neutral-500">
          Achieved{" "}
          <span className="font-semibold text-emerald-700">{formatCrore(achieved)}</span>
        </span>
      </div>
      {target != null && achieved != null && (
        <>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-neutral-200 shadow-inner">
            <div
              className={`h-full rounded-full bg-linear-to-r transition-all ${
                percent != null && percent >= 100
                  ? "from-emerald-400 to-emerald-600"
                  : "from-amber-400 to-amber-600"
              }`}
              style={{ width: `${Math.min(percent ?? 0, 100)}%` }}
            />
          </div>
          {percent != null && (
            <Badge
              variant="outline"
              className={
                percent >= 100
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-amber-200 bg-amber-50 text-amber-700"
              }
            >
              {percent}% of target
            </Badge>
          )}
        </>
      )}
    </div>
  );
}
