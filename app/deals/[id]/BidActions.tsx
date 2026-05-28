"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, X, Send } from "lucide-react";

export function BidActions({ bidId, status }: { bidId: string; status: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);

  async function act(action: string) {
    setLoading(action);
    try {
      const res = await fetch(`/api/bids/${bidId}/${action}`, { method: "POST" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        alert(`Failed: ${data.error ?? res.statusText}`);
        return;
      }
      router.refresh();
    } finally {
      setLoading(null);
    }
  }

  if (!["DRAFTED", "PENDING_APPROVAL"].includes(status)) {
    if (status === "SENT") {
      return (
        <div className="mt-5 flex gap-2 border-t border-slate-800 pt-4">
          <button
            disabled={loading !== null}
            onClick={() => act("mark-won")}
            className="px-3 py-1.5 text-xs font-medium rounded-md bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30 hover:bg-emerald-500/25 disabled:opacity-50"
          >
            Mark as won
          </button>
          <button
            disabled={loading !== null}
            onClick={() => act("mark-lost")}
            className="px-3 py-1.5 text-xs font-medium rounded-md bg-slate-800 text-slate-300 hover:bg-slate-700 disabled:opacity-50"
          >
            Mark as lost
          </button>
        </div>
      );
    }
    return null;
  }

  return (
    <div className="mt-5 flex gap-2 border-t border-slate-800 pt-4">
      <button
        disabled={loading !== null}
        onClick={() => act("approve")}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-gradient-to-r from-amber-400 to-orange-500 text-slate-900 hover:opacity-90 disabled:opacity-50"
      >
        {loading === "approve" ? "Sending..." : <><Send className="h-3.5 w-3.5" /> Approve & send</>}
      </button>
      <button
        disabled={loading !== null}
        onClick={() => act("reject")}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/30 hover:bg-rose-500/25 disabled:opacity-50"
      >
        <X className="h-3.5 w-3.5" /> Reject
      </button>
      <button
        disabled={loading !== null}
        onClick={() => act("regenerate")}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-slate-800 text-slate-300 hover:bg-slate-700 disabled:opacity-50"
      >
        <Check className="h-3.5 w-3.5" /> Regenerate
      </button>
    </div>
  );
}
