import { Search } from "lucide-react";
import { formatZAR } from "@/lib/zar";

export function PipelineHeader({
  totalActive,
  totalValue,
}: {
  totalActive: number;
  totalValue: number;
}) {
  return (
    <>
      <div className="bg-slate-950 border-b border-slate-800 px-6 h-14 flex items-center gap-4">
        <div className="flex-1 max-w-md relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search bids, clients, projects..."
            className="w-full pl-9 pr-3 h-9 rounded-md bg-slate-900 border border-slate-800 focus:border-slate-600 text-sm text-slate-200 outline-none transition placeholder:text-slate-500"
          />
        </div>
      </div>

      <div className="bg-slate-950 px-6 pt-6 pb-5 border-b border-slate-800">
        <h1 className="text-2xl font-semibold text-slate-100">Sales Pipeline</h1>
        <p className="mt-1 text-sm text-slate-400">
          {totalActive} active opportunities · {formatZAR(totalValue)} in pipeline (excluding lost)
        </p>
      </div>
    </>
  );
}
