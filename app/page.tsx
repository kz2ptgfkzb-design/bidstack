import { prisma } from "@/lib/db";
import { formatZAR, formatZARCompact } from "@/lib/zar";
import { PageHeader } from "./components/PageHeader";
import { StatusBadge } from "./components/StatusBadge";
import {
  ArrowUpRight,
  Send,
  MessageCircleReply,
  Wallet,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { PIPELINE_COLUMNS, type BidStatus } from "@/lib/status";

async function getStats() {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const [bids, sentThisMonth, repliedBids, earnings, openPipeline, recentBids, wonCount, allBids] =
    await Promise.all([
      prisma.bid.count(),
      prisma.bid.count({ where: { sentAt: { gte: monthStart } } }),
      prisma.bid.findMany({
        where: { sentAt: { gte: monthStart } },
        include: { messages: true },
      }),
      prisma.bid.aggregate({
        where: { status: "WON", completedAt: { gte: monthStart } },
        _sum: { earnings: true },
      }),
      prisma.bid.aggregate({
        where: { status: { in: ["SENT", "IN_PROGRESS", "PENDING_APPROVAL"] } },
        _sum: { amount: true },
      }),
      prisma.bid.findMany({
        take: 8,
        orderBy: { updatedAt: "desc" },
        include: { project: true },
      }),
      prisma.bid.count({ where: { status: "WON" } }),
      prisma.bid.findMany({ select: { status: true, amount: true } }),
    ]);

  const replied = repliedBids.filter((b) => b.messages.some((m) => m.direction === "IN")).length;
  const responseRate = sentThisMonth > 0 ? Math.round((replied / sentThisMonth) * 100) : 0;
  const winRate = bids > 0 ? Math.round((wonCount / bids) * 100) : 0;

  const byStatus = PIPELINE_COLUMNS.map((c) => ({
    ...c,
    count: allBids.filter((b) => b.status === c.key).length,
    value: allBids.filter((b) => b.status === c.key).reduce((s, b) => s + b.amount, 0),
  }));

  return {
    sentThisMonth,
    responseRate,
    earningsThisMonth: earnings._sum.earnings ?? 0,
    openPipelineValue: openPipeline._sum.amount ?? 0,
    winRate,
    recentBids,
    totalBids: bids,
    byStatus,
  };
}

export default async function DashboardPage() {
  const stats = await getStats();

  return (
    <div className="min-h-screen bg-slate-950">
      <PageHeader
        title="Dashboard"
        subtitle="Overview of bids sent, replies received, and revenue."
      />
      <div className="p-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Sent this month"
            value={String(stats.sentThisMonth)}
            sub={`${stats.totalBids} total all-time`}
            icon={<Send className="h-5 w-5" />}
            tone="sky"
          />
          <StatCard
            label="Response rate"
            value={`${stats.responseRate}%`}
            sub="this month"
            icon={<MessageCircleReply className="h-5 w-5" />}
            tone="indigo"
          />
          <StatCard
            label="Earned this month"
            value={formatZARCompact(stats.earningsThisMonth)}
            sub={formatZAR(stats.earningsThisMonth)}
            icon={<Wallet className="h-5 w-5" />}
            tone="emerald"
          />
          <StatCard
            label="Open pipeline value"
            value={formatZARCompact(stats.openPipelineValue)}
            sub={`${stats.winRate}% all-time win rate`}
            icon={<TrendingUp className="h-5 w-5" />}
            tone="amber"
          />
        </div>

        <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">Pipeline at a glance</h2>
              <p className="text-xs text-slate-500 mt-0.5">Distribution across all stages</p>
            </div>
            <Link
              href="/pipeline"
              className="text-xs text-sky-400 hover:text-sky-300 inline-flex items-center gap-1"
            >
              Open full pipeline <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
          <PipelineStrip data={stats.byStatus} />
        </section>

        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wide">
              Recent activity
            </h2>
            <Link
              href="/deals"
              className="text-sm text-sky-400 hover:text-sky-300 inline-flex items-center gap-1"
            >
              View all deals <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-900/60 divide-y divide-slate-800/60">
            {stats.recentBids.map((b) => (
              <Link
                key={b.id}
                href={`/deals/${b.id}`}
                className="flex items-center justify-between px-5 py-3 hover:bg-slate-800/40 transition"
              >
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-slate-100 truncate">{b.project.title}</div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {b.project.clientName} · {formatDistanceToNow(b.updatedAt, { addSuffix: true })}
                  </div>
                </div>
                <div className="flex items-center gap-4 ml-4">
                  <span className="font-semibold text-slate-100 tabular-nums">{formatZAR(b.amount)}</span>
                  <StatusBadge status={b.status} />
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

const TONES: Record<string, { bg: string; ring: string; text: string; glow: string }> = {
  sky: {
    bg: "bg-sky-500/10",
    ring: "ring-sky-500/30",
    text: "text-sky-400",
    glow: "shadow-sky-500/5",
  },
  indigo: {
    bg: "bg-indigo-500/10",
    ring: "ring-indigo-500/30",
    text: "text-indigo-400",
    glow: "shadow-indigo-500/5",
  },
  emerald: {
    bg: "bg-emerald-500/10",
    ring: "ring-emerald-500/30",
    text: "text-emerald-400",
    glow: "shadow-emerald-500/5",
  },
  amber: {
    bg: "bg-amber-500/10",
    ring: "ring-amber-500/30",
    text: "text-amber-400",
    glow: "shadow-amber-500/5",
  },
};

function StatCard({
  label,
  value,
  sub,
  icon,
  tone,
}: {
  label: string;
  value: string;
  sub: string;
  icon: React.ReactNode;
  tone: keyof typeof TONES;
}) {
  const t = TONES[tone];
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 hover:border-slate-700 transition shadow-lg shadow-black/10">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{label}</span>
        <span className={`flex h-9 w-9 items-center justify-center rounded-lg ring-1 ${t.bg} ${t.ring} ${t.text}`}>
          {icon}
        </span>
      </div>
      <div className="mt-3 text-3xl font-bold text-slate-100 tabular-nums">{value}</div>
      <div className="mt-1 text-xs text-slate-500">{sub}</div>
    </div>
  );
}

function PipelineStrip({
  data,
}: {
  data: { key: BidStatus; label: string; tone: string; dot: string; count: number; value: number }[];
}) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  return (
    <div className="space-y-3">
      <div className="flex h-3 rounded-full overflow-hidden bg-slate-800">
        {data.map((d) => (
          <div
            key={d.key}
            className={d.dot}
            style={{ width: `${(d.value / total) * 100}%` }}
            title={`${d.label}: ${formatZAR(d.value)}`}
          />
        ))}
      </div>
      <div className="grid grid-cols-3 lg:grid-cols-6 gap-3 pt-1">
        {data.map((d) => (
          <div key={d.key} className="border-l-2 border-slate-800 pl-3">
            <div className="flex items-center gap-1.5">
              <span className={`h-2 w-2 rounded-full ${d.dot}`} />
              <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                {d.label}
              </span>
            </div>
            <div className="text-lg font-bold text-slate-100 mt-0.5 tabular-nums">{d.count}</div>
            <div className="text-[11px] text-slate-500 tabular-nums">{formatZARCompact(d.value)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export const dynamic = "force-dynamic";
