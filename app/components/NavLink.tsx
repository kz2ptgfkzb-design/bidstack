"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Kanban,
  ListChecks,
  Settings as SettingsIcon,
  Briefcase,
} from "lucide-react";
import clsx from "clsx";

const ICONS: Record<string, typeof LayoutDashboard> = {
  LayoutDashboard,
  Kanban,
  ListChecks,
  Settings: SettingsIcon,
  Briefcase,
};

export function NavLink({ href, label, icon }: { href: string; label: string; icon: string }) {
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
      {label}
    </Link>
  );
}
