"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3, Target, Calendar, CalendarCheck, ClipboardCheck,
  Download, LogOut, ChevronRight, AlertCircle,
} from "lucide-react";

const navItems = [
  { href: "/", label: "Dashboard", icon: BarChart3 },
  { href: "/plan", label: "Plan 3 Años", icon: Target },
  { href: "/annual", label: "Plan Anual", icon: Calendar },
  { href: "/monthly", label: "OKRs Mensuales", icon: CalendarCheck },
  { href: "/checkin", label: "Check-in Diario", icon: ClipboardCheck },
  { href: "/export", label: "Exportar", icon: Download },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <aside className="w-60 min-h-screen bg-slate-900 flex flex-col border-r border-slate-800">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-slate-800">
        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center flex-shrink-0">
          <BarChart3 className="w-4 h-4 text-white" />
        </div>
        <div>
          <p className="text-sm font-semibold text-white leading-tight">Plan Estratégico</p>
          <p className="text-xs text-slate-500">3-Year Roadmap</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== "/" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors group ${
                active
                  ? "bg-indigo-600/20 text-indigo-400 font-medium"
                  : "text-slate-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <Icon className={`w-4 h-4 flex-shrink-0 ${active ? "text-indigo-400" : "text-slate-500 group-hover:text-slate-300"}`} />
              <span className="flex-1">{label}</span>
              {active && <ChevronRight className="w-3 h-3 text-indigo-400" />}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-3 py-4 border-t border-slate-800">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-sm text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Cerrar sesión</span>
        </button>
      </div>
    </aside>
  );
}

// Traffic light badge component
export function TrafficLight({ value, target, size = "md" }: { value: number | null; target: number | null; size?: "sm" | "md" }) {
  if (value === null || target === null || target === 0) {
    return <span className={`inline-block rounded-full bg-gray-300 ${size === "sm" ? "w-2.5 h-2.5" : "w-3 h-3"}`} title="Sin datos" />;
  }
  const pct = (value / target) * 100;
  const color = pct >= 90 ? "bg-green-500" : pct >= 70 ? "bg-yellow-400" : "bg-red-500";
  const label = pct >= 90 ? "En objetivo" : pct >= 70 ? "En riesgo" : "Fuera de objetivo";
  return <span className={`inline-block rounded-full ${color} ${size === "sm" ? "w-2.5 h-2.5" : "w-3 h-3"}`} title={`${label} (${pct.toFixed(0)}%)`} />;
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; cls: string }> = {
    not_started: { label: "No iniciado", cls: "bg-gray-100 text-gray-600" },
    in_progress: { label: "En curso", cls: "bg-blue-100 text-blue-700" },
    completed: { label: "Completado", cls: "bg-green-100 text-green-700" },
    on_track: { label: "En objetivo", cls: "bg-green-100 text-green-700" },
    at_risk: { label: "En riesgo", cls: "bg-yellow-100 text-yellow-700" },
    off_track: { label: "Fuera de objetivo", cls: "bg-red-100 text-red-700" },
  };
  const { label, cls } = map[status] || { label: status, cls: "bg-gray-100 text-gray-600" };
  return <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${cls}`}>{label}</span>;
}

export function AlertBadge({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <span className="inline-flex items-center gap-1 text-red-400 text-xs">
      <AlertCircle className="w-3 h-3" />
      {count}
    </span>
  );
}
