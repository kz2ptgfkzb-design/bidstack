import { prisma } from "@/lib/db";
import { formatZAR } from "@/lib/zar";
import { PageHeader } from "../components/PageHeader";
import { StatusBadge } from "../components/StatusBadge";
import { FilterBar } from "../components/FilterBar";
import { Avatar } from "../components/Avatar";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { MessageCircle } from "lucide-react";
import type { Prisma } from "@prisma/client";

type Search = {
  status?: string;
  sort?: string;
  minAmount?: string;
  filter?: string;
};

const STATUS_OPTIONS = [
  { value: "", label: "All stages" },
  { value: "DRAFTED", label: "Drafted" },
  { value: "PENDING_APPROVAL", label: "Pending Approval" },
  { value: "SENT", label: "Sent" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "WON", label: "Won" },
  { value: "LOST", label: "Lost" },
];

const SORT_OPTIONS = [
  { value: "", label: "Recent activity" },
  { value: "amount-desc", label: "Amount (high to low)" },
  { value: "amount-asc", label: "Amount (low to high)" },
  { value: "newest", label: "Newest first" },
];

function sortOrder(sort: string | undefined): Prisma.BidOrderByWithRelationInput {
  switch (sort) {
    case "amount-desc":
      return { amount: "desc" };
    case "amount-asc":
      return { amount: "asc" };
    case "newest":
      return { createdAt: "desc" };
    default:
      return { updatedAt: "desc" };
  }
}

export default async function DealsPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const sp = await searchParams;
  const where: Prisma.BidWhereInput = {};
  if (sp.status) where.status = sp.status;
  if (sp.minAmount) where.amount = { gte: Number(sp.minAmount) };

  if (sp.filter === "replied") {
    where.messages = { some: { direction: "IN" } };
  } else if (sp.filter === "no-reply") {
    where.AND = [
      { sentAt: { lte: new Date(Date.now() - 5 * 86400000) } },
      { messages: { none: { direction: "IN" } } },
    ];
  }

  const bids = await prisma.bid.findMany({
    where,
    include: { project: true, messages: true },
    orderBy: sortOrder(sp.sort),
  });

  const totalValue = bids.reduce((s, b) => s + b.amount, 0);

  const smartViewLabel =
    sp.filter === "replied"
      ? "Replied this week"
      : sp.filter === "no-reply"
        ? "No reply after 5 days"
        : sp.minAmount
          ? `High value (R ${Number(sp.minAmount).toLocaleString("en-ZA")}+)`
          : null;

  return (
    <div className="min-h-screen bg-slate-950">
      <PageHeader
        title="Deals"
        subtitle={
          smartViewLabel
            ? `${smartViewLabel} · ${bids.length} bids · ${formatZAR(totalValue)}`
            : `${bids.length} bids · ${formatZAR(totalValue)} across all stages`
        }
        action={
          smartViewLabel ? (
            <Link
              href="/deals"
              className="text-xs text-sky-400 hover:text-sky-300 inline-flex items-center gap-1"
            >
              Clear filter ×
            </Link>
          ) : undefined
        }
      />
      <FilterBar
        left={[
          { iconName: "listFilter", label: "Status", paramName: "status", options: STATUS_OPTIONS },
        ]}
        right={[
          { iconName: "sort", label: "Sort", paramName: "sort", options: SORT_OPTIONS },
        ]}
      />
      <div className="p-8">
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 overflow-hidden shadow-lg shadow-black/20">
          <div className="grid grid-cols-[1fr_auto_auto_auto_auto] gap-4 px-5 py-3 bg-slate-900 border-b border-slate-800 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            <div>Project</div>
            <div className="text-right">Amount</div>
            <div>Status</div>
            <div className="text-center">Replies</div>
            <div className="text-right">Updated</div>
          </div>
          <div className="divide-y divide-slate-800/60">
            {bids.length === 0 && (
              <div className="px-5 py-12 text-center text-sm text-slate-500">
                No bids match those filters.
              </div>
            )}
            {bids.map((b) => {
              const jobs = JSON.parse(b.project.jobs) as string[];
              const replies = b.messages.filter((m) => m.direction === "IN").length;
              return (
                <Link
                  key={b.id}
                  href={`/deals/${b.id}`}
                  className="grid grid-cols-[1fr_auto_auto_auto_auto] gap-4 px-5 py-4 hover:bg-slate-800/40 transition items-center"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar name={b.project.clientName} size="md" />
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-100 truncate">
                        {b.project.title}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
                        <span>{b.project.clientName}</span>
                        <span className="text-slate-700">·</span>
                        <span className="flex gap-1 truncate">
                          {jobs.slice(0, 2).map((j) => (
                            <span
                              key={j}
                              className="bg-slate-800 text-slate-300 rounded px-1.5 py-0.5 text-[10px]"
                            >
                              {j}
                            </span>
                          ))}
                          {jobs.length > 2 && (
                            <span className="text-[10px] text-slate-500 self-center">
                              +{jobs.length - 2}
                            </span>
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right font-bold text-slate-100 tabular-nums whitespace-nowrap">
                    {formatZAR(b.amount)}
                  </div>
                  <div>
                    <StatusBadge status={b.status} />
                  </div>
                  <div className="text-center">
                    {replies > 0 ? (
                      <span className="inline-flex items-center gap-1 text-xs text-slate-200 font-medium">
                        <MessageCircle className="h-3 w-3 text-slate-500" />
                        {replies}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-700">—</span>
                    )}
                  </div>
                  <div className="text-right text-xs text-slate-500 whitespace-nowrap tabular-nums">
                    {formatDistanceToNow(b.updatedAt, { addSuffix: true })}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export const dynamic = "force-dynamic";
