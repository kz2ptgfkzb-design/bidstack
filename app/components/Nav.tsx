import Link from "next/link";
import {
  LayoutDashboard,
  Kanban,
  ListChecks,
  Settings,
  Zap,
  Briefcase,
  LogOut,
  User,
  ChevronDown,
  Inbox,
} from "lucide-react";
import { NavLink } from "./NavLink";
import { getAuthState } from "@/lib/auth";
import { prisma } from "@/lib/db";

const ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/jobs", label: "Jobs", icon: Briefcase },
  { href: "/pipeline", label: "Pipeline", icon: Kanban },
  { href: "/inbox", label: "Inbox", icon: Inbox },
  { href: "/deals", label: "Deals", icon: ListChecks },
  { href: "/settings", label: "Settings", icon: Settings },
];

const SMART_VIEWS = [
  { label: "Replied this week", href: "/deals?filter=replied" },
  { label: "Pending approval", href: "/deals?status=PENDING_APPROVAL" },
  { label: "High value (R 50k+)", href: "/deals?minAmount=50000" },
  { label: "Awaiting reply", href: "/inbox?filter=pending" },
];

export async function Nav() {
  const auth = await getAuthState();

  // Unread inbox count (incoming messages where you haven't replied since)
  const unreadInboxCount = await unreadCount();

  return (
    <aside className="w-60 shrink-0 bg-[#0B1220] text-slate-200 flex flex-col">
      <div className="px-4 py-4 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-gradient-to-br from-amber-400 to-orange-500 text-slate-900 shrink-0">
            <Zap className="h-4 w-4" />
          </div>
          <div className="leading-tight min-w-0">
            <div className="text-sm font-semibold text-white truncate">Bidstack</div>
            <div className="text-[11px] text-slate-400 flex items-center gap-1">
              {auth.signedIn ? auth.username : "Not signed in"}
              <ChevronDown className="h-3 w-3" />
            </div>
          </div>
        </div>
        {auth.signedIn && (
          <div className="h-8 w-8 rounded-full bg-gradient-to-br from-sky-400 to-violet-500 flex items-center justify-center text-xs font-semibold text-white shrink-0">
            {auth.username?.[0]?.toUpperCase() ?? <User className="h-4 w-4" />}
          </div>
        )}
      </div>

      <nav className="px-2 py-3 flex flex-col gap-0.5">
        {ITEMS.map((it) => (
          <NavLink
            key={it.href}
            href={it.href}
            label={it.label}
            icon={it.icon.name}
            badge={it.href === "/inbox" && unreadInboxCount > 0 ? unreadInboxCount : undefined}
          />
        ))}
      </nav>

      <div className="px-4 mt-2">
        <div className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold mb-2 px-1">
          Smart views
        </div>
        <div className="space-y-0.5 text-sm">
          {SMART_VIEWS.map((sv) => (
            <Link
              key={sv.href}
              href={sv.href}
              className="block w-full text-left px-3 py-1.5 rounded-md text-[13px] text-slate-300 hover:bg-white/5 hover:text-white transition truncate"
            >
              {sv.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-auto px-3 pb-4 pt-4">
        {auth.signedIn ? (
          <form action="/api/auth/signout" method="POST">
            <button
              type="submit"
              className="w-full inline-flex items-center gap-2 px-3 py-2 rounded-md text-xs text-slate-400 hover:text-white hover:bg-white/5 transition"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out of Freelancer
            </button>
          </form>
        ) : (
          <Link
            href="/api/auth/freelancer/login"
            className="block w-full text-center px-3 py-2 rounded-md bg-gradient-to-r from-amber-400 to-orange-500 text-slate-900 text-xs font-semibold hover:opacity-90"
          >
            Sign in with Freelancer
          </Link>
        )}
      </div>
    </aside>
  );
}

async function unreadCount(): Promise<number> {
  // Count bids whose latest message is direction=IN
  const bids = await prisma.bid.findMany({
    where: { messages: { some: { direction: "IN" } } },
    select: {
      messages: {
        orderBy: { sentAt: "desc" },
        take: 1,
        select: { direction: true },
      },
    },
  });
  return bids.filter((b) => b.messages[0]?.direction === "IN").length;
}
