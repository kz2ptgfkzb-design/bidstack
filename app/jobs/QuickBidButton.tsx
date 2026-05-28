"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Zap, Check, CircleAlert } from "lucide-react";

export function QuickBidButton({ projectId, signedIn }: { projectId: string; signedIn: boolean }) {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "loading" | "sent" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function fire() {
    setState("loading");
    setError(null);
    const started = Date.now();
    try {
      const res = await fetch(`/api/jobs/${projectId}/quick-bid`, { method: "POST" });
      const elapsed = Date.now() - started;
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.detail || data.error || `Failed in ${(elapsed / 1000).toFixed(1)}s`);
        setState("error");
        return;
      }
      setState("sent");
      setTimeout(() => router.refresh(), 700);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Network error");
      setState("error");
    }
  }

  if (state === "sent") {
    return (
      <div className="flex items-center gap-1.5 text-sm text-emerald-400 font-medium">
        <Check className="h-4 w-4" /> Bid sent
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between gap-2">
      <button
        onClick={fire}
        disabled={state === "loading" || !signedIn}
        title={!signedIn ? "Sign in with Freelancer first" : ""}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-gradient-to-r from-amber-400 to-orange-500 text-slate-900 text-sm font-semibold hover:opacity-90 disabled:from-slate-700 disabled:to-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed transition"
      >
        <Zap className="h-4 w-4" />
        {state === "loading" ? "Bidding..." : "Quick bid"}
      </button>
      {state === "error" && (
        <span className="text-xs text-rose-400 inline-flex items-center gap-1 max-w-[60%] text-right">
          <CircleAlert className="h-3 w-3 shrink-0" />
          <span className="truncate">{error}</span>
        </span>
      )}
    </div>
  );
}
