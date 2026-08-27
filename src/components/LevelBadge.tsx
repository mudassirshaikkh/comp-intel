import { STANDARD_LEVEL_LABELS } from "@/lib/format";
import type { StandardLevel } from "@/lib/types";

const COLORS: Record<StandardLevel, string> = {
  ENTRY: "bg-slate-100 text-slate-700",
  JUNIOR: "bg-teal-100 text-teal-700",
  MID: "bg-blue-100 text-blue-700",
  SENIOR: "bg-indigo-100 text-indigo-700",
  STAFF: "bg-purple-100 text-purple-700",
  PRINCIPAL: "bg-fuchsia-100 text-fuchsia-700",
  DISTINGUISHED: "bg-amber-100 text-amber-700",
};

export default function LevelBadge({ level }: { level: StandardLevel }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${COLORS[level]}`}
    >
      {STANDARD_LEVEL_LABELS[level]}
    </span>
  );
}
