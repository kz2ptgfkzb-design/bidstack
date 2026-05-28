import { prisma } from "@/lib/db";
import { formatZAR } from "@/lib/zar";
import { PIPELINE_COLUMNS } from "@/lib/status";
import { PipelineCard } from "./PipelineCard";
import { PipelineHeader } from "./PipelineHeader";

export default async function PipelinePage() {
  const bids = await prisma.bid.findMany({
    where: { status: { in: PIPELINE_COLUMNS.map((c) => c.key) } },
    include: { project: true },
    orderBy: { updatedAt: "desc" },
  });

  const totalPipeline = bids
    .filter((b) => b.status !== "LOST")
    .reduce((s, b) => s + b.amount, 0);

  return (
    <div className="min-h-screen bg-slate-950">
      <PipelineHeader totalActive={bids.length} totalValue={totalPipeline} />

      <div className="px-6 py-5 overflow-x-auto">
        <div className="flex gap-5 min-w-max pb-6">
          {PIPELINE_COLUMNS.map((col) => {
            const colBids = bids.filter((b) => b.status === col.key);
            const colTotal = colBids.reduce((s, b) => s + b.amount, 0);
            return (
              <section key={col.key} className="w-[320px] shrink-0">
                <div className="mb-3">
                  <div
                    className={`inline-flex items-center px-3 py-1 rounded-md text-[11px] font-bold uppercase tracking-wide ${col.tone}`}
                  >
                    {col.label}
                  </div>
                  <div className="mt-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    {colBids.length} {colBids.length === 1 ? "opportunity" : "opportunities"}
                  </div>
                  <div className="mt-1.5 pt-2.5 border-t border-slate-800 flex items-baseline justify-between">
                    <span className="text-[10px] uppercase tracking-wider text-slate-500 font-medium">
                      Pipeline Value
                    </span>
                    <span className="text-sm font-semibold text-slate-100 tabular-nums">
                      {formatZAR(colTotal)}
                    </span>
                  </div>
                </div>
                <div className="space-y-2.5">
                  {colBids.map((b) => (
                    <PipelineCard key={b.id} bid={b} />
                  ))}
                  {colBids.length === 0 && (
                    <div className="rounded-lg border border-dashed border-slate-800 bg-slate-900/40 p-6 text-xs text-slate-600 text-center">
                      No opportunities
                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export const dynamic = "force-dynamic";
