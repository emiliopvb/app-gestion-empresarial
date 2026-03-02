"use client";
import { useState, useEffect, useCallback } from "react";
import Sidebar, { TrafficLight, StatusBadge } from "@/components/Sidebar";
import { Plus, Trash2, RefreshCw, ChevronDown, ChevronRight, Save, X, Check, Edit2 } from "lucide-react";

interface KeyResult { id: string; name: string; target: number; currentValue: number; unit: string | null; status: string }
interface MonthlyOKR {
  id: string; objective: string; description: string | null; year: number; month: number;
  department: { id: string; name: string; color: string };
  keyResults: KeyResult[];
  completionPct?: number | null;
  annualObjective?: { name: string } | null;
}
interface Department { id: string; name: string; color: string }

const MONTH_NAMES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

function KRRow({ kr, onUpdate, onDelete }: { kr: KeyResult; onUpdate: (id: string, data: Partial<KeyResult>) => void; onDelete: (id: string) => void }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ ...kr, target: kr.target.toString(), currentValue: kr.currentValue.toString() });
  const pct = kr.target > 0 ? (kr.currentValue / kr.target) * 100 : null;

  async function save() {
    await onUpdate(kr.id, { ...form, target: parseFloat(form.target), currentValue: parseFloat(form.currentValue) });
    setEditing(false);
  }

  if (editing) {
    return (
      <div className="flex items-center gap-2 p-2 bg-indigo-50 rounded-lg">
        <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="flex-1 border rounded px-2 py-1 text-sm" />
        <input value={form.currentValue} onChange={(e) => setForm({ ...form, currentValue: e.target.value })} type="number" placeholder="Actual" className="w-20 border rounded px-2 py-1 text-sm" />
        <input value={form.target} onChange={(e) => setForm({ ...form, target: e.target.value })} type="number" placeholder="Target" className="w-20 border rounded px-2 py-1 text-sm" />
        <input value={form.unit || ""} onChange={(e) => setForm({ ...form, unit: e.target.value })} placeholder="%" className="w-12 border rounded px-2 py-1 text-sm" />
        <button onClick={save} className="text-green-600"><Check className="w-4 h-4" /></button>
        <button onClick={() => setEditing(false)} className="text-gray-400"><X className="w-4 h-4" /></button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-50">
      <TrafficLight value={kr.currentValue} target={kr.target} size="sm" />
      <div className="flex-1 min-w-0">
        <p className="text-sm text-gray-700">{kr.name}</p>
        <div className="flex items-center gap-2 mt-0.5">
          <div className="flex-1 bg-gray-100 rounded-full h-1.5 max-w-32">
            <div className={`h-1.5 rounded-full ${pct !== null && pct >= 90 ? "bg-green-500" : pct !== null && pct >= 70 ? "bg-yellow-400" : "bg-red-500"}`}
              style={{ width: `${Math.min(100, pct || 0)}%` }} />
          </div>
          <span className="text-xs text-gray-400">{kr.currentValue?.toLocaleString("es-ES")}/{kr.target?.toLocaleString("es-ES")}{kr.unit ? ` ${kr.unit}` : ""}</span>
        </div>
      </div>
      <div className="flex gap-1">
        <button onClick={() => setEditing(true)} className="text-gray-300 hover:text-indigo-500 p-1"><Edit2 className="w-3 h-3" /></button>
        <button onClick={() => onDelete(kr.id)} className="text-gray-300 hover:text-red-500 p-1"><Trash2 className="w-3 h-3" /></button>
      </div>
    </div>
  );
}

function OKRCard({ okr, departments, onRefresh }: { okr: MonthlyOKR; departments: Department[]; onRefresh: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const [addingKR, setAddingKR] = useState(false);
  const [krForm, setKrForm] = useState({ name: "", target: "", unit: "" });
  const [savingKR, setSavingKR] = useState(false);
  const totalPct = okr.keyResults.length > 0
    ? (okr.keyResults.reduce((s, kr) => s + (kr.target > 0 ? (kr.currentValue / kr.target) * 100 : 0), 0) / okr.keyResults.length)
    : null;

  async function addKR() {
    if (!krForm.name || !krForm.target) return;
    setSavingKR(true);
    await fetch(`/api/monthly/${okr.id}/keyresults`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(krForm),
    });
    setKrForm({ name: "", target: "", unit: "" });
    setAddingKR(false);
    setSavingKR(false);
    onRefresh();
  }

  async function updateKR(id: string, data: Partial<KeyResult>) {
    await fetch(`/api/keyresults/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    onRefresh();
  }

  async function deleteKR(id: string) {
    await fetch(`/api/keyresults/${id}`, { method: "DELETE" });
    onRefresh();
  }

  async function deleteOKR() {
    if (!confirm("¿Eliminar este OKR?")) return;
    await fetch(`/api/monthly/${okr.id}`, { method: "DELETE" });
    onRefresh();
  }

  return (
    <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
      <div className="flex items-center gap-3 p-4">
        <button onClick={() => setExpanded(!expanded)} className="text-gray-400">
          {expanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-white px-2 py-0.5 rounded" style={{ backgroundColor: okr.department.color }}>{okr.department.name}</span>
            {okr.annualObjective && <span className="text-xs text-gray-400">↳ {okr.annualObjective.name}</span>}
          </div>
          <p className="text-sm font-medium text-gray-800 mt-1 truncate">{okr.objective}</p>
          <div className="flex items-center gap-3 mt-2">
            <TrafficLight value={totalPct} target={100} size="sm" />
            {totalPct !== null && (
              <>
                <div className="flex-1 bg-gray-100 rounded-full h-1.5 max-w-32">
                  <div className={`h-1.5 rounded-full ${totalPct >= 90 ? "bg-green-500" : totalPct >= 70 ? "bg-yellow-400" : "bg-red-500"}`}
                    style={{ width: `${Math.min(100, totalPct)}%` }} />
                </div>
                <span className="text-xs text-gray-400">{totalPct.toFixed(0)}%</span>
              </>
            )}
            <span className="text-xs text-gray-400">{okr.keyResults.length} KRs</span>
          </div>
        </div>
        <button onClick={deleteOKR} className="text-gray-300 hover:text-red-500 ml-2"><Trash2 className="w-3.5 h-3.5" /></button>
      </div>

      {expanded && (
        <div className="border-t border-gray-100 p-4 space-y-2 bg-gray-50/50">
          {okr.keyResults.length === 0 && <p className="text-sm text-gray-400 italic">Sin Key Results. Añade uno.</p>}
          {okr.keyResults.map((kr) => (
            <KRRow key={kr.id} kr={kr} onUpdate={updateKR} onDelete={deleteKR} />
          ))}
          {addingKR && (
            <div className="flex items-center gap-2 p-2 bg-white border border-indigo-200 rounded-lg">
              <input value={krForm.name} onChange={(e) => setKrForm({ ...krForm, name: e.target.value })} placeholder="Key Result..." className="flex-1 border rounded px-2 py-1 text-sm focus:outline-none" />
              <input value={krForm.target} onChange={(e) => setKrForm({ ...krForm, target: e.target.value })} type="number" placeholder="Target" className="w-20 border rounded px-2 py-1 text-sm" />
              <input value={krForm.unit} onChange={(e) => setKrForm({ ...krForm, unit: e.target.value })} placeholder="%" className="w-12 border rounded px-2 py-1 text-sm" />
              <button onClick={addKR} disabled={savingKR} className="text-indigo-600 disabled:opacity-50"><Save className="w-4 h-4" /></button>
              <button onClick={() => setAddingKR(false)} className="text-gray-400"><X className="w-4 h-4" /></button>
            </div>
          )}
          <button onClick={() => setAddingKR(true)} className="flex items-center gap-1 text-indigo-600 text-xs hover:underline mt-1">
            <Plus className="w-3 h-3" /> Añadir Key Result
          </button>
        </div>
      )}
    </div>
  );
}

export default function MonthlyPage() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [okrs, setOkrs] = useState<MonthlyOKR[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [filterDept, setFilterDept] = useState("");
  const [newOKR, setNewOKR] = useState({ objective: "", description: "", departmentId: "" });
  const [plans, setPlans] = useState<{ id: string; name: string }[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<string>("");

  const loadData = useCallback(async () => {
    setLoading(true);
    const [okrRes, deptRes, planRes] = await Promise.all([
      fetch(`/api/monthly?year=${year}&month=${month}`),
      fetch("/api/departments"),
      fetch("/api/plan"),
    ]);
    if (okrRes.ok) setOkrs(await okrRes.json());
    if (deptRes.ok) setDepartments(await deptRes.json());
    if (planRes.ok) { const ps = await planRes.json(); setPlans(ps); if (ps.length > 0 && !selectedPlan) setSelectedPlan(ps[0].id); }
    setLoading(false);
  }, [year, month, selectedPlan]);

  useEffect(() => { loadData(); }, [loadData]);

  async function handleAdd() {
    if (!newOKR.objective || !newOKR.departmentId) return;
    const res = await fetch("/api/monthly", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...newOKR, year, month }),
    });
    if (res.ok) { setNewOKR({ objective: "", description: "", departmentId: "" }); setShowAdd(false); loadData(); }
  }

  async function generateMonthly() {
    if (!selectedPlan) return;
    setGenerating(true);
    const res = await fetch("/api/generate", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "monthly", planId: selectedPlan, year, month }),
    });
    const data = await res.json();
    alert(`Generados ${data.created} OKRs mensuales.`);
    loadData();
    setGenerating(false);
  }

  const filtered = filterDept ? okrs.filter((o) => o.department.id === filterDept) : okrs;
  const totalPct = filtered.length > 0 ? (filtered.reduce((s, okr) => {
    const p = okr.keyResults.length > 0
      ? okr.keyResults.reduce((ss, kr) => ss + (kr.target > 0 ? (kr.currentValue / kr.target) * 100 : 0), 0) / okr.keyResults.length
      : 0;
    return s + p;
  }, 0) / filtered.length) : null;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <div className="max-w-5xl mx-auto px-6 py-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">OKRs Mensuales</h1>
              <p className="text-gray-500 text-sm mt-0.5">Objetivos y Key Results por departamento</p>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={generateMonthly} disabled={generating}
                className="flex items-center gap-2 border border-indigo-300 text-indigo-600 rounded-lg px-3 py-2 text-sm hover:bg-indigo-50 disabled:opacity-50">
                <RefreshCw className={`w-3.5 h-3.5 ${generating ? "animate-spin" : ""}`} />
                Generar OKRs
              </button>
              <button onClick={() => setShowAdd(!showAdd)}
                className="flex items-center gap-2 bg-indigo-600 text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-indigo-700">
                <Plus className="w-4 h-4" /> Añadir OKR
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="flex items-center gap-4 mb-6">
            {/* Month selector */}
            <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-lg p-1 flex-wrap">
              {MONTH_NAMES.map((name, i) => (
                <button key={i} onClick={() => setMonth(i + 1)}
                  className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${month === i + 1 ? "bg-indigo-600 text-white" : "text-gray-500 hover:text-gray-700"}`}>
                  {name.slice(0, 3)}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-lg p-1">
              {[now.getFullYear(), now.getFullYear() + 1].map((y) => (
                <button key={y} onClick={() => setYear(y)}
                  className={`px-3 py-1 rounded text-sm font-medium ${y === year ? "bg-indigo-600 text-white" : "text-gray-500"}`}>{y}</button>
              ))}
            </div>
          </div>

          {/* Dept filter */}
          <div className="flex items-center gap-2 mb-6 flex-wrap">
            <button onClick={() => setFilterDept("")}
              className={`px-3 py-1.5 rounded-lg text-sm border ${!filterDept ? "bg-gray-900 text-white border-gray-900" : "bg-white text-gray-500 border-gray-200"}`}>
              Todos
            </button>
            {departments.map((d) => (
              <button key={d.id} onClick={() => setFilterDept(filterDept === d.id ? "" : d.id)}
                className={`px-3 py-1.5 rounded-lg text-sm border transition-colors ${filterDept === d.id ? "text-white border-transparent" : "bg-white text-gray-500 border-gray-200"}`}
                style={filterDept === d.id ? { backgroundColor: d.color } : {}}>
                {d.name}
              </button>
            ))}
          </div>

          {/* Progress summary */}
          {totalPct !== null && (
            <div className="bg-white border border-gray-100 rounded-xl p-4 mb-6 flex items-center gap-4">
              <TrafficLight value={totalPct} target={100} />
              <div className="flex-1">
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>Progreso global {MONTH_NAMES[month - 1]} {year}</span>
                  <span className="font-semibold text-gray-700">{totalPct.toFixed(0)}%</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div className={`h-2 rounded-full ${totalPct >= 90 ? "bg-green-500" : totalPct >= 70 ? "bg-yellow-400" : "bg-red-500"}`}
                    style={{ width: `${Math.min(100, totalPct)}%` }} />
                </div>
              </div>
              <span className="text-sm text-gray-400">{filtered.length} OKRs</span>
            </div>
          )}

          {/* Add OKR form */}
          {showAdd && (
            <div className="bg-white border border-indigo-200 rounded-xl p-5 mb-5 space-y-3">
              <h3 className="font-medium text-gray-900">Nuevo OKR — {MONTH_NAMES[month - 1]} {year}</h3>
              <select value={newOKR.departmentId} onChange={(e) => setNewOKR({ ...newOKR, departmentId: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
                <option value="">Seleccionar departamento *</option>
                {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
              <input value={newOKR.objective} onChange={(e) => setNewOKR({ ...newOKR, objective: e.target.value })} placeholder="Objetivo (O en OKR) *"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none" />
              <textarea value={newOKR.description} onChange={(e) => setNewOKR({ ...newOKR, description: e.target.value })} rows={2}
                placeholder="Descripción..."
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none resize-none" />
              <div className="flex gap-2">
                <button onClick={handleAdd} className="flex items-center gap-1 bg-indigo-600 text-white rounded-lg px-4 py-2 text-sm font-medium"><Save className="w-3.5 h-3.5" /> Guardar</button>
                <button onClick={() => setShowAdd(false)} className="text-gray-400 text-sm px-3 py-2">Cancelar</button>
              </div>
            </div>
          )}

          {/* OKR cards */}
          {loading ? (
            <div className="flex items-center justify-center py-16 text-gray-400 gap-2">
              <RefreshCw className="w-5 h-5 animate-spin" /> Cargando...
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 bg-white border border-dashed border-gray-200 rounded-xl">
              <p className="text-gray-400">Sin OKRs para {MONTH_NAMES[month - 1]} {year}.</p>
              <p className="text-sm text-gray-300 mt-1">Genera desde el plan anual o crea manualmente.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((okr) => (
                <OKRCard key={okr.id} okr={okr} departments={departments} onRefresh={loadData} />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
