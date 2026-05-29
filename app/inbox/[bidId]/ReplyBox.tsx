"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Send, Sparkles } from "lucide-react";

export function ReplyBox({
  bidId,
  hasPendingAutoRespond,
}: {
  bidId: string;
  hasPendingAutoRespond: boolean;
}) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [drafting, setDrafting] = useState(false);

  async function send() {
    if (!text.trim()) return;
    setSending(true);
    try {
      const res = await fetch(`/api/messages/${bidId}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: text }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        alert(data.error ?? "Send failed");
        return;
      }
      setText("");
      router.refresh();
    } finally {
      setSending(false);
    }
  }

  async function draftWithAI() {
    setDrafting(true);
    try {
      const res = await fetch(`/api/messages/${bidId}/draft`, { method: "POST" });
      const data = await res.json();
      if (res.ok && data.draft) setText(data.draft);
    } finally {
      setDrafting(false);
    }
  }

  return (
    <div className="border-t border-slate-800 px-5 py-4 bg-slate-950/40">
      {hasPendingAutoRespond && (
        <div className="mb-2 text-[11px] text-amber-300 inline-flex items-center gap-1">
          Auto-response is queued. Sending a manual reply cancels it.
        </div>
      )}
      <div className="flex gap-2">
        <textarea
          rows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type your reply..."
          className="flex-1 rounded-md border border-slate-800 bg-slate-900 text-slate-100 px-3 py-2 text-sm outline-none focus:border-slate-600 placeholder:text-slate-600 resize-none"
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) send();
          }}
        />
        <div className="flex flex-col gap-2">
          <button
            onClick={send}
            disabled={sending || !text.trim()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-gradient-to-r from-amber-400 to-orange-500 text-slate-900 text-sm font-semibold hover:opacity-90 disabled:opacity-40"
          >
            <Send className="h-3.5 w-3.5" />
            {sending ? "..." : "Send"}
          </button>
          <button
            onClick={draftWithAI}
            disabled={drafting}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-violet-500/15 text-violet-300 ring-1 ring-violet-500/30 text-xs hover:bg-violet-500/25 disabled:opacity-50"
          >
            <Sparkles className="h-3 w-3" />
            {drafting ? "..." : "Draft with AI"}
          </button>
        </div>
      </div>
      <div className="mt-1.5 text-[10px] text-slate-600">⌘+Enter to send</div>
    </div>
  );
}
