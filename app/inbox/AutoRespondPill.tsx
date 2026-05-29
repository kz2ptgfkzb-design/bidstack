"use client";
import { useEffect, useState } from "react";
import { Clock, Bot } from "lucide-react";

export function AutoRespondPill({
  targetAt,
  bidId,
}: {
  targetAt: string;
  bidId: string;
}) {
  const [remaining, setRemaining] = useState<number | null>(null);
  const [titleStr, setTitleStr] = useState<string>("");

  useEffect(() => {
    const target = new Date(targetAt).getTime();
    setTitleStr(`Auto-response fires at ${new Date(target).toLocaleTimeString()}`);
    const tick = () => setRemaining(Math.max(0, target - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [targetAt]);

  if (remaining === null) {
    return (
      <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-400 bg-slate-800/40 rounded px-2 py-0.5">
        <Clock className="h-3 w-3" />
        Auto-respond pending
      </span>
    );
  }

  if (remaining === 0) {
    return (
      <span className="inline-flex items-center gap-1.5 text-[11px] text-emerald-300 bg-emerald-500/10 ring-1 ring-emerald-500/30 rounded px-2 py-0.5 font-medium">
        <Bot className="h-3 w-3" />
        Auto-respond eligible now
      </span>
    );
  }

  const min = Math.floor(remaining / 60_000);
  const sec = Math.floor((remaining % 60_000) / 1000);

  return (
    <span
      className="inline-flex items-center gap-1.5 text-[11px] text-amber-300 bg-amber-500/10 ring-1 ring-amber-500/30 rounded px-2 py-0.5 font-medium"
      title={titleStr}
      data-bid={bidId}
    >
      <Clock className="h-3 w-3" />
      Auto-respond in {min}m {sec.toString().padStart(2, "0")}s
    </span>
  );
}
