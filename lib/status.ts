export const BID_STATUSES = [
  "DRAFTED",
  "PENDING_APPROVAL",
  "SENT",
  "IN_PROGRESS",
  "WON",
  "LOST",
  "EXPIRED",
] as const;

export type BidStatus = (typeof BID_STATUSES)[number];

export const PIPELINE_COLUMNS: { key: BidStatus; label: string; tone: string; dot: string }[] = [
  { key: "DRAFTED", label: "Drafted", tone: "bg-slate-700 text-slate-200", dot: "bg-slate-500" },
  { key: "PENDING_APPROVAL", label: "Pending Approval", tone: "bg-amber-500/20 text-amber-300", dot: "bg-amber-400" },
  { key: "SENT", label: "Sent", tone: "bg-sky-500/20 text-sky-300", dot: "bg-sky-400" },
  { key: "IN_PROGRESS", label: "In Progress", tone: "bg-indigo-500/20 text-indigo-300", dot: "bg-indigo-400" },
  { key: "WON", label: "Won", tone: "bg-emerald-500/20 text-emerald-300", dot: "bg-emerald-400" },
  { key: "LOST", label: "Lost", tone: "bg-rose-500/15 text-rose-300", dot: "bg-rose-400" },
];

export const STATUS_BADGE: Record<BidStatus, string> = {
  DRAFTED: "bg-slate-700/60 text-slate-200 ring-slate-600",
  PENDING_APPROVAL: "bg-amber-500/10 text-amber-300 ring-amber-500/30",
  SENT: "bg-sky-500/10 text-sky-300 ring-sky-500/30",
  IN_PROGRESS: "bg-indigo-500/10 text-indigo-300 ring-indigo-500/30",
  WON: "bg-emerald-500/10 text-emerald-300 ring-emerald-500/30",
  LOST: "bg-rose-500/10 text-rose-300 ring-rose-500/30",
  EXPIRED: "bg-zinc-700/40 text-zinc-400 ring-zinc-600",
};
