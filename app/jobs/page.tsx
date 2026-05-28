import { prisma } from "@/lib/db";
import { formatZAR, formatZARCompact } from "@/lib/zar";
import { PageHeader } from "../components/PageHeader";
import { FilterBar } from "../components/FilterBar";
import { Avatar } from "../components/Avatar";
import { QuickBidButton } from "./QuickBidButton";
import { Star, Clock } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { getAuthState } from "@/lib/auth";
import Link from "next/link";

type Search = { skill?: string; budget?: string; sort?: string };

const SKILL_OPTIONS = [
  { value: "", label: "All skills" },
  { value: "React", label: "React" },
  { value: "Next.js", label: "Next.js" },
  { value: "TypeScript", label: "TypeScript" },
  { value: "Node.js", label: "Node.js" },
  { value: "Python", label: "Python" },
  { value: "Shopify", label: "Shopify" },
  { value: "Stripe", label: "Stripe" },
  { value: "WordPress", label: "WordPress" },
];

const BUDGET_OPTIONS = [
  { value: "", label: "Any budget" },
  { value: "lt-10k", label: "Under R 10k" },
  { value: "10-50k", label: "R 10k to R 50k" },
  { value: "50-100k", label: "R 50k to R 100k" },
  { value: "gt-100k", label: "Over R 100k" },
];

const SORT_OPTIONS = [
  { value: "", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "budget-desc", label: "Budget (high to low)" },
  { value: "budget-asc", label: "Budget (low to high)" },
];

function budgetWhere(budget: string | undefined) {
  switch (budget) {
    case "lt-10k":
      return { budgetMax: { lt: 10000 } };
    case "10-50k":
      return { budgetMin: { gte: 10000 }, budgetMax: { lte: 50000 } };
    case "50-100k":
      return { budgetMin: { gte: 50000 }, budgetMax: { lte: 100000 } };
    case "gt-100k":
      return { budgetMin: { gte: 100000 } };
    default:
      return {};
  }
}

function sortOrder(sort: string | undefined) {
  switch (sort) {
    case "oldest":
      return { postedAt: "asc" as const };
    case "budget-desc":
      return { budgetMax: "desc" as const };
    case "budget-asc":
      return { budgetMin: "asc" as const };
    default:
      return { postedAt: "desc" as const };
  }
}

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const sp = await searchParams;
  const auth = await getAuthState();

  const where: Record<string, unknown> = {
    bid: null,
    ...budgetWhere(sp.budget),
  };
  if (sp.skill) where.jobs = { contains: sp.skill };

  const projects = await prisma.project.findMany({
    where,
    orderBy: sortOrder(sp.sort),
    take: 50,
  });

  const totalValue = projects.reduce((s, p) => s + (p.budgetMin + p.budgetMax) / 2, 0);

  return (
    <div className="min-h-screen bg-slate-950">
      <PageHeader
        title="Open Jobs"
        subtitle={`${projects.length} matching projects · ${formatZARCompact(totalValue)} in potential value`}
        action={
          auth.signedIn ? (
            <span className="text-xs text-slate-400">
              Quick bid as <span className="font-semibold text-slate-200">{auth.username}</span>
            </span>
          ) : (
            <Link
              href="/api/auth/freelancer/login"
              className="px-3 py-1.5 rounded-md bg-gradient-to-r from-amber-400 to-orange-500 text-slate-900 text-sm font-semibold hover:opacity-90"
            >
              Sign in with Freelancer
            </Link>
          )
        }
      />
      <FilterBar
        left={[
          { iconName: "briefcase", label: "Skill", paramName: "skill", options: SKILL_OPTIONS },
          { iconName: "wallet", label: "Budget", paramName: "budget", options: BUDGET_OPTIONS },
        ]}
        right={[{ iconName: "sort", label: "Sort", paramName: "sort", options: SORT_OPTIONS }]}
      />
      <div className="p-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {projects.map((p) => {
            const jobs = JSON.parse(p.jobs) as string[];
            const visibleJobs = jobs.slice(0, 4);
            const extra = jobs.length - visibleJobs.length;
            return (
              <article
                key={p.id}
                className="rounded-xl border border-slate-800 bg-slate-900/60 hover:border-slate-700 hover:bg-slate-900 transition overflow-hidden group"
              >
                <div className="p-5">
                  <div className="flex items-start gap-3 mb-3">
                    <Avatar name={p.clientName} size="lg" />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-slate-100 leading-snug line-clamp-2 group-hover:text-sky-300 transition">
                        {p.title}
                      </h3>
                      <div className="flex items-center gap-2.5 text-xs text-slate-500 mt-1">
                        <span className="font-medium text-slate-300">{p.clientName}</span>
                        {p.clientRating && (
                          <span className="inline-flex items-center gap-0.5">
                            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                            {p.clientRating.toFixed(1)}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 text-slate-500">
                          <Clock className="h-3 w-3" />
                          {formatDistanceToNow(p.postedAt, { addSuffix: true })}
                        </span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-[10px] uppercase tracking-wide text-slate-500 font-medium">
                        Budget
                      </div>
                      <div className="text-sm font-bold text-emerald-400 tabular-nums">
                        {formatZARCompact(p.budgetMin)} – {formatZARCompact(p.budgetMax)}
                      </div>
                    </div>
                  </div>

                  <p className="text-sm text-slate-400 leading-relaxed line-clamp-3 mb-3">
                    {p.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {visibleJobs.map((j) => (
                      <span
                        key={j}
                        className="text-[11px] bg-slate-800 text-slate-300 rounded-full px-2.5 py-0.5"
                      >
                        {j}
                      </span>
                    ))}
                    {extra > 0 && (
                      <span className="text-[11px] text-slate-500 self-center">+{extra} more</span>
                    )}
                  </div>
                </div>

                <div className="border-t border-slate-800 px-5 py-3 bg-slate-950/40 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[11px] text-slate-500">
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-violet-500/15 text-violet-300 font-medium ring-1 ring-violet-500/30">
                      AI proposal ready
                    </span>
                    <span>
                      ~{Math.round(((p.budgetMin + p.budgetMax) / 2) * 0.95).toLocaleString("en-ZA")} suggested bid
                    </span>
                  </div>
                  <QuickBidButton projectId={p.id} signedIn={auth.signedIn} />
                </div>
              </article>
            );
          })}
        </div>
        {projects.length === 0 && (
          <div className="rounded-lg border border-dashed border-slate-700 p-12 text-center">
            <p className="text-slate-500">
              No projects match those filters. Try clearing skill or widening budget.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export const dynamic = "force-dynamic";
