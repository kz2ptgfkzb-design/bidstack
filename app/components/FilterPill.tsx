"use client";
import { useState, useRef, useEffect } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import {
  ChevronDown,
  Check,
  Briefcase,
  Wallet,
  Clock,
  ListFilter,
  SlidersHorizontal,
  Calendar,
  type LucideIcon,
} from "lucide-react";
import clsx from "clsx";

export type FilterOption = { value: string; label: string };

const ICON_MAP: Record<string, LucideIcon> = {
  briefcase: Briefcase,
  wallet: Wallet,
  clock: Clock,
  listFilter: ListFilter,
  sort: SlidersHorizontal,
  calendar: Calendar,
};

export function FilterPill({
  iconName,
  label,
  paramName,
  options,
}: {
  iconName?: string;
  label: string;
  paramName: string;
  options: FilterOption[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const currentValue = searchParams.get(paramName) ?? "";
  const currentLabel =
    options.find((o) => o.value === currentValue)?.label ?? options[0]?.label ?? "All";
  const isFiltered = currentValue !== "" && currentValue !== options[0]?.value;
  const Icon = iconName ? ICON_MAP[iconName] : null;

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  function select(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(paramName, value);
    else params.delete(paramName);
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname);
    setOpen(false);
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={clsx(
          "inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-sm border transition",
          isFiltered
            ? "bg-sky-500/15 text-sky-300 border-sky-500/40 hover:bg-sky-500/20"
            : "text-slate-300 border-slate-800 bg-slate-900/60 hover:bg-slate-800/80",
        )}
      >
        {Icon && (
          <Icon
            className={clsx("h-3.5 w-3.5", isFiltered ? "text-sky-300/80" : "text-slate-500")}
          />
        )}
        <span className="font-semibold">{label}:</span>
        <span>{currentLabel}</span>
        <ChevronDown
          className={clsx("h-3.5 w-3.5", isFiltered ? "text-sky-300/80" : "text-slate-500")}
        />
      </button>
      {open && (
        <div className="absolute z-20 top-full mt-1 left-0 bg-slate-900 border border-slate-700 rounded-md shadow-xl shadow-black/40 py-1 min-w-[200px] max-h-80 overflow-auto">
          {options.map((o) => {
            const active = o.value === currentValue;
            return (
              <button
                key={o.value}
                type="button"
                onClick={() => select(o.value)}
                className={clsx(
                  "w-full text-left px-3 py-1.5 text-sm flex items-center justify-between hover:bg-slate-800",
                  active ? "font-semibold text-sky-300" : "text-slate-300",
                )}
              >
                <span>{o.label}</span>
                {active && <Check className="h-3.5 w-3.5 text-sky-300" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
