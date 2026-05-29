"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Kanban,
  ListChecks,
  Settings as SettingsIcon,
  Briefcase,
  Inbox,
} from "lucide-react";
import clsx from "clsx";

const ICONS: Record<string, typeof LayoutDashboard> = {
  LayoutDashboard,
  Kanban,
  ListChecks,
  Settings: SettingsIcon,
  Briefcase,
  Inbox,
};

export function NavLink({
  href,
  label,
  icon,
  badge,
}: {
  href: string;
  label: string;
  icon: string;
  badge?: number;
}) {
  const pathname = usePathname();
  const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
  const Icon = ICONS[icon] ?? LayoutDashboard;
  return (
    <Link
      href={href}
      className={clsx(
        "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition",
        active
          ? "bg-white/10 text-white"
          : "text-slate-300 hover:bg-white/5 hover:text-white",
      )}
    >
      <Icon className="h-4 w-4" />
      <span className="flex-1">{label}</span>
      {badge !== undefined && badge > 0 && (
        <span className="h-5 min-w-5 px-1.5 rounded-full bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/40 text-[10px] font-bold flex items-center justify-center">
          {badge}
        </span>
      )}
    </Link>
  );
}
