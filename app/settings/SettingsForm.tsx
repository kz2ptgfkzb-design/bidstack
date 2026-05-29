"use client";
import { useState } from "react";
import { AlertTriangle, Check } from "lucide-react";

type Initial = {
  mode: "APPROVAL" | "AUTO";
  minBudget: number;
  maxBudget: number;
  skills: string[];
  voiceSamples: string;
  pollIntervalMin: number;
  autoRespondEnabled: boolean;
  autoRespondMinutes: number;
};

export function SettingsForm({ initial }: { initial: Initial }) {
  const [state, setState] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function save() {
    setSaving(true);
    setSaved(false);
    const res = await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(state),
    });
    setSaving(false);
    if (res.ok) {
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  }

  return (
    <div className="space-y-8">
      <Section title="Automation mode" description="Controls whether bids send automatically or wait for your approval.">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <ModeOption
            value="AUTO"
            current={state.mode}
            title="Fully automated"
            description="Quick Bid generates and sends in one click. Polled projects bid automatically."
            onSelect={() => setState({ ...state, mode: "AUTO" })}
          />
          <ModeOption
            value="APPROVAL"
            current={state.mode}
            title="Approval required"
            description="Drafts wait in Pending Approval. You review each one before it sends."
            onSelect={() => setState({ ...state, mode: "APPROVAL" })}
          />
        </div>
        {state.mode === "AUTO" && (
          <div className="mt-4 rounded-md border border-amber-500/30 bg-amber-500/10 p-3 flex gap-2.5">
            <AlertTriangle className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />
            <div className="text-xs text-amber-200">
              <strong>Heads up.</strong> Freelancer.com discourages non-human bidding. Bid balance is the natural ceiling (no daily cap here), but if patterns look bot-like, the account can be flagged. Voice samples below help proposals read as human.
            </div>
          </div>
        )}
      </Section>

      <Section title="Budget range (ZAR)" description="Only consider projects within this range when polling.">
        <div className="flex items-center gap-3">
          <Input
            type="number"
            value={state.minBudget}
            onChange={(e) => setState({ ...state, minBudget: Number(e.target.value) })}
            className="w-32"
          />
          <span className="text-slate-500">to</span>
          <Input
            type="number"
            value={state.maxBudget}
            onChange={(e) => setState({ ...state, maxBudget: Number(e.target.value) })}
            className="w-32"
          />
        </div>
      </Section>

      <Section title="Skills" description="Comma-separated. Used as the Freelancer.com job filter.">
        <Textarea
          rows={2}
          value={state.skills.join(", ")}
          onChange={(e) =>
            setState({
              ...state,
              skills: e.target.value.split(",").map((s) => s.trim()).filter(Boolean),
            })
          }
          className="font-mono"
        />
      </Section>

      <Section
        title="Voice samples"
        description="Paste 1 to 3 past winning proposals here. Claude uses them to match your voice when drafting."
      >
        <Textarea
          rows={6}
          value={state.voiceSamples}
          onChange={(e) => setState({ ...state, voiceSamples: e.target.value })}
          placeholder="Tone notes or past proposals..."
        />
      </Section>

      <Section title="Poll interval (minutes)" description="How often Bidstack checks Freelancer.com for new projects.">
        <Input
          type="number"
          min={1}
          max={60}
          value={state.pollIntervalMin}
          onChange={(e) => setState({ ...state, pollIntervalMin: Number(e.target.value) })}
          className="w-32"
        />
      </Section>

      <Section
        title="Auto-respond to client messages"
        description="If a client messages you and you don't reply within this many minutes, Claude drafts and sends a reply automatically. The reply matches your voice samples and pushes the conversation forward (suggests a call, asks a clarifying question)."
      >
        <div className="flex items-center gap-4">
          <label className="inline-flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={state.autoRespondEnabled}
              onChange={(e) => setState({ ...state, autoRespondEnabled: e.target.checked })}
              className="h-4 w-4 accent-amber-500"
            />
            Enabled
          </label>
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-400">Reply after</span>
            <Input
              type="number"
              min={1}
              max={1440}
              value={state.autoRespondMinutes}
              onChange={(e) => setState({ ...state, autoRespondMinutes: Number(e.target.value) })}
              className="w-20"
              disabled={!state.autoRespondEnabled}
            />
            <span className="text-sm text-slate-400">minutes</span>
          </div>
        </div>
      </Section>

      <div className="flex items-center gap-3 pt-4 border-t border-slate-800">
        <button
          disabled={saving}
          onClick={save}
          className="px-4 py-2 rounded-md bg-gradient-to-r from-amber-400 to-orange-500 text-slate-900 text-sm font-semibold hover:opacity-90 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save settings"}
        </button>
        {saved && (
          <span className="inline-flex items-center gap-1 text-sm text-emerald-400">
            <Check className="h-4 w-4" /> Saved
          </span>
        )}
      </div>
    </div>
  );
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`rounded-md border border-slate-800 bg-slate-900 text-slate-100 px-3 py-1.5 text-sm outline-none focus:border-slate-600 ${props.className ?? ""}`}
    />
  );
}

function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`w-full rounded-md border border-slate-800 bg-slate-900 text-slate-100 px-3 py-2 text-sm outline-none focus:border-slate-600 placeholder:text-slate-600 ${props.className ?? ""}`}
    />
  );
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-2">
        <div className="text-sm font-semibold text-slate-100">{title}</div>
        <div className="text-xs text-slate-500 mt-0.5">{description}</div>
      </div>
      {children}
    </div>
  );
}

function ModeOption({
  value,
  current,
  title,
  description,
  onSelect,
}: {
  value: "APPROVAL" | "AUTO";
  current: "APPROVAL" | "AUTO";
  title: string;
  description: string;
  onSelect: () => void;
}) {
  const active = value === current;
  return (
    <button
      onClick={onSelect}
      className={`text-left rounded-lg border p-4 transition ${
        active
          ? "border-amber-500/50 bg-amber-500/5"
          : "border-slate-800 bg-slate-900/60 hover:border-slate-700"
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-100">{title}</span>
        {active && <Check className="h-4 w-4 text-amber-400" />}
      </div>
      <p className="mt-1 text-xs text-slate-400">{description}</p>
    </button>
  );
}
