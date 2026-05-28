import { STATUS_BADGE, type BidStatus } from "@/lib/status";
import clsx from "clsx";

export function StatusBadge({ status }: { status: string }) {
  const tone = STATUS_BADGE[status as BidStatus] ?? "bg-slate-100 text-slate-700 ring-slate-300";
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset",
        tone,
      )}
    >
      {status.replace(/_/g, " ")}
    </span>
  );
}
