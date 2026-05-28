import Link from "next/link";
import { formatZAR } from "@/lib/zar";
import { Star } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

type Bid = {
  id: string;
  amount: number;
  status: string;
  sentAt: Date | null;
  wonAt: Date | null;
  updatedAt: Date;
  project: {
    title: string;
    description: string;
    clientName: string;
    clientRating: number | null;
    budgetMin: number;
    budgetMax: number;
    jobs: string;
    postedAt: Date;
  };
};

const AVATAR_GRADIENTS = [
  "from-sky-400 to-violet-500",
  "from-emerald-400 to-teal-500",
  "from-orange-400 to-pink-500",
  "from-indigo-400 to-purple-500",
  "from-amber-400 to-red-500",
  "from-cyan-400 to-blue-500",
];

function gradientFor(seed: string) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0;
  return AVATAR_GRADIENTS[Math.abs(h) % AVATAR_GRADIENTS.length];
}

export function PipelineCard({ bid }: { bid: Bid }) {
  const jobs = JSON.parse(bid.project.jobs) as string[];
  const visibleJobs = jobs.slice(0, 3);
  const extraJobs = jobs.length - visibleJobs.length;
  const referenceDate = bid.sentAt ?? bid.wonAt ?? bid.updatedAt;
  const initials = bid.project.clientName
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const gradient = gradientFor(bid.project.clientName);

  return (
    <Link
      href={`/deals/${bid.id}`}
      className="block bg-slate-900/70 rounded-lg border border-slate-800 hover:border-slate-600 hover:bg-slate-900 transition overflow-hidden group"
    >
      <div className="p-3.5">
        <h3 className="text-sm font-semibold text-sky-400 group-hover:text-sky-300 leading-snug line-clamp-2 mb-2.5">
          {bid.project.title}
        </h3>

        <div className="flex items-center gap-2.5">
          <div
            className={`h-8 w-8 rounded-full bg-gradient-to-br ${gradient} flex items-center justify-center text-[10px] font-bold text-white shrink-0`}
          >
            {initials}
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold text-slate-100 tabular-nums">
              {formatZAR(bid.amount)}
            </div>
            <div className="text-[11px] text-slate-400 truncate">
              {bid.project.clientName}
              {bid.project.clientRating && (
                <span className="inline-flex items-center gap-0.5 ml-1.5">
                  <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
                  {bid.project.clientRating.toFixed(1)}
                </span>
              )}
            </div>
          </div>
        </div>

        <p className="mt-3 text-xs text-slate-400 line-clamp-2 leading-relaxed">
          {bid.project.description}
        </p>
      </div>

      <div className="border-t border-slate-800 px-3.5 py-2.5 bg-slate-950/40 space-y-1.5 text-xs">
        <Row
          label="Budget Range"
          value={`${formatZAR(bid.project.budgetMin)} – ${formatZAR(bid.project.budgetMax)}`}
        />
        <Row label="Posted" value={formatDistanceToNow(bid.project.postedAt, { addSuffix: true })} />
        <Row
          label="Last Activity"
          value={formatDistanceToNow(referenceDate, { addSuffix: true })}
        />
        <div className="flex items-start justify-between gap-2 pt-0.5">
          <span className="text-slate-500 shrink-0">Stack</span>
          <div className="flex flex-wrap gap-1 justify-end">
            {visibleJobs.map((j) => (
              <span
                key={j}
                className="text-[10px] bg-slate-800 border border-slate-700 text-slate-300 rounded px-1.5 py-0.5"
              >
                {j}
              </span>
            ))}
            {extraJobs > 0 && (
              <span className="text-[10px] text-slate-500 self-center">+{extraJobs} more</span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-slate-500">{label}</span>
      <span className="text-slate-200 font-medium text-right truncate">{value}</span>
    </div>
  );
}
