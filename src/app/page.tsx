"use client";
import { useState, useEffect } from "react";
import Sidebar, { TrafficLight } from "@/components/Sidebar";
import {
  TrendingUp, AlertTriangle, CheckCircle2, Target, Users,
  Calendar, ArrowRight, RefreshCw, Bell,
} from "lucide-react";
import Link from "next/link";

interface DashboardData {
  plan: { id: string; name: string; startYear: number; northStarMetrics: Array<{ id: string; name: string; target: number | null; currentValue: number | null; unit: string | null; year1Target: number | null; year2Target: number | null; year3Target: number | null }> } | null;
  currentYear: number;
  currentMonth: number;
  annualObjectives: Array<{ id: string; name: string; target: number | null; currentValue: number | null; unit: string | null; status: string; traffic: string; completionPct: number | null; initiative?: { pillar?: { name: string } } }>;
  monthlyOKRs: Array<{ id: string; objective: string; department: { name: string; color: string }; keyResults: Array<{ name: string; target: number; currentValue: number; unit: string | null }>; traffic: string; completionPct: number | null }>;
  recentCheckIns: Array<{ id: string; date: string; wins: string | null; blockers: string | null; department?: { name: string } | null }>;
  alerts: Array<{ type: string; name: string; message: string }>;
  stats: { totalObjectives: number; greenObjectives: number; yellowObjectives: number; redObjectives: number; totalOKRs: number };
}

const MONTH_NAMES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

function StatCard({ label, value, sub, color }: { label: string; value: number | string; sub?: string; color: string }) {
  return (
    <div className={`bg-white rounded-xl border border-gray-100 p-5`}>
      <p className="text-sm text-gray-500">{label}</p>
      <p className={`text-3xl font-bold mt-1 ${color}`}>{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/dashboard");
      if (res.ok) setData(await res.json());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen">
        <Sidebar />
        <main className="flex-1 flex items-center justify-center">
          <div className="flex items-center gap-3 text-gray-400">
            <RefreshCw className="w-5 h-5 animate-spin" />
            <span>Cargando dashboard...</span>
          </div>
        </main>
      </div>
    );
  }

  const { plan, currentYear, currentMonth, annualObjectives, monthlyOKRs, recentCheckIns, alerts, stats } = data || {
    plan: null, currentYear: new Date().getFullYear(), currentMonth: new Date().getMonth() + 1,
    annualObjectives: [], monthlyOKRs: [], recentCheckIns: [], alerts: [], stats: { totalObjectives: 0, greenObjectives: 0, yellowObjectives: 0, redObjectives: 0, totalOKRs: 0 },
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
              <p className="text-gray-500 text-sm mt-0.5">
                {plan?.name || "Sin plan activo"} · {MONTH_NAMES[currentMonth - 1]} {currentYear}
              </p>
            </div>
            <div className="flex items-center gap-3">
              {alerts.length > 0 && (
                <div className="flex items-center gap-1.5 bg-red-50 border border-red-200 text-red-600 rounded-lg px-3 py-1.5 text-sm">
                  <Bell className="w-3.5 h-3.5" />
                  <span>{alerts.length} alertas</span>
                </div>
              )}
              <Link
                href="/plan"
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-4 py-2 text-sm font-medium transition-colors"
              >
                {plan ? "Editar plan" : "Crear plan"}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {!plan ? (
            <div className="bg-white border border-dashed border-gray-300 rounded-xl p-12 text-center">
              <Target className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <h2 className="text-lg font-semibold text-gray-700">No hay plan estratégico</h2>
              <p className="text-gray-400 text-sm mt-2 mb-6">Crea tu plan estratégico a 3 años para comenzar</p>
              <Link
                href="/plan"
                className="inline-flex items-center gap-2 bg-indigo-600 text-white rounded-lg px-5 py-2.5 text-sm font-medium hover:bg-indigo-700"
              >
                Crear plan ahora
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <>
              {/* Alerts */}
              {alerts.length > 0 && (
                <div className="mb-6 space-y-2">
                  {alerts.slice(0, 3).map((alert, i) => (
                    <div key={i} className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
                      <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-red-700">{alert.message}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
                <StatCard label="Objetivos Anuales" value={stats.totalObjectives} color="text-gray-900" />
                <StatCard label="En Objetivo" value={stats.greenObjectives} color="text-green-600" sub="verde" />
                <StatCard label="En Riesgo" value={stats.yellowObjectives} color="text-yellow-600" sub="amarillo" />
                <StatCard label="Fuera Objetivo" value={stats.redObjectives} color="text-red-600" sub="rojo" />
              </div>

              {/* North Star Metrics */}
              {plan.northStarMetrics.length > 0 && (
                <div className="mb-8">
                  <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3">North Star Metrics</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {plan.northStarMetrics.map((m) => {
                      const yearOffset = currentYear - plan.startYear;
                      const yearTarget = yearOffset === 0 ? m.year1Target : yearOffset === 1 ? m.year2Target : m.year3Target;
                      const pct = yearTarget && m.currentValue !== null ? (m.currentValue / yearTarget) * 100 : null;
                      return (
                        <div key={m.id} className="bg-white border border-gray-100 rounded-xl p-5">
                          <div className="flex items-center justify-between mb-3">
                            <p className="text-sm font-medium text-gray-700">{m.name}</p>
                            <TrafficLight value={m.currentValue} target={yearTarget || null} />
                          </div>
                          <p className="text-2xl font-bold text-gray-900">
                            {m.currentValue?.toLocaleString("es-ES") ?? "—"}{m.unit ? ` ${m.unit}` : ""}
                          </p>
                          <p className="text-xs text-gray-400 mt-1">
                            Target {currentYear}: {yearTarget?.toLocaleString("es-ES") ?? "—"}{m.unit ? ` ${m.unit}` : ""}
                          </p>
                          {pct !== null && (
                            <div className="mt-3">
                              <div className="flex justify-between text-xs text-gray-400 mb-1">
                                <span>Progreso</span>
                                <span>{pct.toFixed(0)}%</span>
                              </div>
                              <div className="w-full bg-gray-100 rounded-full h-1.5">
                                <div
                                  className={`h-1.5 rounded-full ${pct >= 90 ? "bg-green-500" : pct >= 70 ? "bg-yellow-400" : "bg-red-500"}`}
                                  style={{ width: `${Math.min(100, pct)}%` }}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Two columns: Annual Objectives + Monthly OKRs */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {/* Annual Objectives */}
                <div className="bg-white border border-gray-100 rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-indigo-500" />
                      Objetivos {currentYear}
                    </h2>
                    <Link href="/annual" className="text-indigo-600 text-xs hover:underline">Ver todos</Link>
                  </div>
                  <div className="space-y-2.5">
                    {annualObjectives.length === 0 ? (
                      <p className="text-sm text-gray-400 py-4 text-center">Sin objetivos anuales</p>
                    ) : annualObjectives.slice(0, 6).map((obj) => (
                      <div key={obj.id} className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-gray-50">
                        <TrafficLight value={obj.currentValue} target={obj.target} size="sm" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-800 truncate">{obj.name}</p>
                          {obj.initiative?.pillar && (
                            <p className="text-xs text-gray-400">{obj.initiative.pillar.name}</p>
                          )}
                        </div>
                        <div className="text-right flex-shrink-0">
                          {obj.completionPct !== null && (
                            <p className="text-xs font-medium text-gray-600">{obj.completionPct.toFixed(0)}%</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Monthly OKRs */}
                <div className="bg-white border border-gray-100 rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-purple-500" />
                      OKRs {MONTH_NAMES[currentMonth - 1]}
                    </h2>
                    <Link href="/monthly" className="text-indigo-600 text-xs hover:underline">Ver todos</Link>
                  </div>
                  <div className="space-y-2.5">
                    {monthlyOKRs.length === 0 ? (
                      <p className="text-sm text-gray-400 py-4 text-center">Sin OKRs este mes</p>
                    ) : monthlyOKRs.slice(0, 6).map((okr) => (
                      <div key={okr.id} className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-gray-50">
                        <TrafficLight value={okr.completionPct} target={100} size="sm" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-800 truncate">{okr.objective}</p>
                          <span className="inline-block text-xs px-1.5 py-0.5 rounded mt-0.5 text-white" style={{ backgroundColor: okr.department.color }}>
                            {okr.department.name}
                          </span>
                        </div>
                        {okr.completionPct !== null && (
                          <p className="text-xs font-medium text-gray-600 flex-shrink-0">{okr.completionPct.toFixed(0)}%</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recent Check-ins */}
              {recentCheckIns.length > 0 && (
                <div className="bg-white border border-gray-100 rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                      Check-ins Recientes
                    </h2>
                    <Link href="/checkin" className="text-indigo-600 text-xs hover:underline">Nuevo check-in</Link>
                  </div>
                  <div className="space-y-2">
                    {recentCheckIns.slice(0, 5).map((ci) => (
                      <div key={ci.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-medium text-gray-500">
                              {ci.department?.name || "General"}
                            </span>
                            <span className="text-xs text-gray-400">
                              {new Date(ci.date).toLocaleDateString("es-ES")}
                            </span>
                          </div>
                          {ci.wins && <p className="text-sm text-gray-700"><span className="text-green-600 font-medium">Wins: </span>{ci.wins}</p>}
                          {ci.blockers && <p className="text-sm text-gray-700 mt-0.5"><span className="text-red-500 font-medium">Blockers: </span>{ci.blockers}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Quick links */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
                {[
                  { href: "/checkin", label: "Check-in hoy", icon: ClipboardCheckIcon, color: "indigo" },
                  { href: "/monthly", label: "Ver OKRs", icon: CalendarIcon, color: "purple" },
                  { href: "/annual", label: "Plan anual", icon: TrendingUp, color: "blue" },
                  { href: "/export", label: "Exportar", icon: DownloadIcon, color: "green" },
                ].map(({ href, label, icon: Icon, color }) => (
                  <Link
                    key={href}
                    href={href}
                    className={`flex items-center gap-2 p-4 bg-white border border-gray-100 rounded-xl hover:border-${color}-200 hover:bg-${color}-50/50 transition-colors group`}
                  >
                    <Icon className={`w-5 h-5 text-${color}-500`} />
                    <span className="text-sm font-medium text-gray-700">{label}</span>
                  </Link>
                ))}
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

// Inline icon wrappers for quick links
const ClipboardCheckIcon = ({ className }: { className?: string }) => <CheckCircle2 className={className} />;
const CalendarIcon = ({ className }: { className?: string }) => <Calendar className={className} />;
const DownloadIcon = ({ className }: { className?: string }) => <Target className={className} />;
