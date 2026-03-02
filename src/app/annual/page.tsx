"use client";
import { useState, useEffect, useCallback } from "react";
import Sidebar, { TrafficLight, StatusBadge } from "@/components/Sidebar";
import { Plus, Trash2, Save, RefreshCw, Edit2, Check, X, ChevronDown } from "lucide-react";

interface AnnualObj {
  id: string; name: string; description: string | null; target: number | null;
  currentValue: number | null; unit: string | null; status: string; priority: string;
  year: number; departmentId: string | null;
  initiative?: { name: string; pillar?: { name: string; color: string } } | null;
}
interface Plan { id: string; name: string; startYear: number }
interface Department { id: string; name: string; color: string }

const STATUS_OPTIONS = ["not_started", "in_progress", "completed"];
const PRIORITY_OPTIONS = ["high", "medium", "low"];

function ObjectiveRow({ obj, departments, onUpdate, onDelete }: {
  obj: AnnualObj; departments: Department[];
  onUpdate: (id: string, data: Partial<AnnualObj>) => void;
  onDelete: (id: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ ...obj, target: obj.target?.toString() || "", currentValue: obj.currentValue?.toString() || "" });

  const dept = departments.find((d) => d.id === obj.departmentId);

  async function save() {
    await onUpdate(obj.id, { ...form, target: form.target ? parseFloat(form.target) : null, currentValue: form.currentValue ? parseFloat(form.currentValue) : null });
    setEditing(false);
  }

  if (editing) {
    return (
      <tr className="bg-indigo-50/50">
        <td className="px-4 py-2"><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full border rounded px-2 py-1 text-sm" /></td>
        <td className="px-4 py-2">
          <select value={form.departmentId || ""} onChange={(e) => setForm({ ...form, departmentId: e.target.value || null })} className="border rounded px-2 py-1 text-sm w-full">
            <option value="">—</option>
            {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </td>
        <td className="px-4 py-2"><input value={form.target} onChange={(e) => setForm({ ...form, target: e.target.value })} type="number" className="w-24 border rounded px-2 py-1 text-sm" /></td>
        <td className="px-4 py-2"><input value={form.currentValue} onChange={(e) => setForm({ ...form, currentValue: e.target.value })} type="number" className="w-24 border rounded px-2 py-1 text-sm" /></td>
        <td className="px-4 py-2"><input value={form.unit || ""} onChange={(e) => setForm({ ...form, unit: e.target.value })} className="w-16 border rounded px-2 py-1 text-sm" /></td>
        <td className="px-4 py-2">
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="border rounded px-2 py-1 text-sm">
            {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </td>
        <td className="px-4 py-2">
          <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className="border rounded px-2 py-1 text-sm">
            {PRIORITY_OPTIONS.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </td>
        <td className="px-4 py-2">
          <div className="flex gap-2">
            <button onClick={save} className="text-green-600 hover:text-green-800"><Check className="w-4 h-4" /></button>
            <button onClick={() => setEditing(false)} className="text-gray-400 hover:text-gray-600"><X className="w-4 h-4" /></button>
          </div>
        </td>
      </tr>
    );
  }

  return (
    <tr className="hover:bg-gray-50 border-t border-gray-100">
      <td className="px-4 py-3">
        <p className="text-sm font-medium text-gray-800">{obj.name}</p>
        {obj.initiative && <p className="text-xs text-gray-400 mt-0.5">{obj.initiative.pillar?.name} › {obj.initiative.name}</p>}
      </td>
      <td className="px-4 py-3">
        {dept ? (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs text-white font-medium" style={{ backgroundColor: dept.color }}>{dept.name}</span>
        ) : <span className="text-gray-300 text-xs">—</span>}
      </td>
      <td className="px-4 py-3 text-sm text-gray-700">
        {obj.target?.toLocaleString("es-ES") ?? "—"}{obj.unit ? ` ${obj.unit}` : ""}
      </td>
      <td className="px-4 py-3 text-sm text-gray-700">
        {obj.currentValue?.toLocaleString("es-ES") ?? "—"}{obj.unit ? ` ${obj.unit}` : ""}
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <TrafficLight value={obj.currentValue} target={obj.target} size="sm" />
          {obj.target && obj.currentValue !== null && (
            <span className="text-xs text-gray-500">{((obj.currentValue / obj.target) * 100).toFixed(0)}%</span>
          )}
        </div>
      </td>
      <td className="px-4 py-3"><StatusBadge status={obj.status} /></td>
      <td className="px-4 py-3">
        <span className={`text-xs font-medium px-2 py-0.5 rounded ${obj.priority === "high" ? "bg-red-100 text-red-600" : obj.priority === "medium" ? "bg-yellow-100 text-yellow-600" : "bg-gray-100 text-gray-500"}`}>
          {obj.priority === "high" ? "Alta" : obj.priority === "medium" ? "Media" : "Baja"}
        </span>
      </td>
      <td className="px-4 py-3">
        <div className="flex gap-2">
          <button onClick={() => setEditing(true)} className="text-gray-400 hover:text-indigo-600"><Edit2 className="w-3.5 h-3.5" /></button>
          <button onClick={() => onDelete(obj.id)} className="text-gray-400 hover:text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
        </div>
      </td>
    </tr>
  );
}

export default function AnnualPage() {
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState(currentYear);
  const [objectives, setObjectives] = useState<AnnualObj[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [newObj, setNewObj] = useState({ name: "", description: "", target: "", currentValue: "", unit: "", status: "not_started", priority: "medium", departmentId: "" });

  const loadData = useCallback(async () => {
    setLoading(true);
    const [objRes, planRes, deptRes] = await Promise.all([
      fetch(`/api/annual?year=${year}`),
      fetch("/api/plan"),
      fetch("/api/departments"),
    ]);
    if (objRes.ok) setObjectives(await objRes.json());
    if (planRes.ok) { const ps = await planRes.json(); setPlans(ps); if (ps.length > 0 && !selectedPlan) setSelectedPlan(ps[0]); }
    if (deptRes.ok) setDepartments(await deptRes.json());
    setLoading(false);
  }, [year, selectedPlan]);

  useEffect(() => { loadData(); }, [loadData]);

  async function handleUpdate(id: string, data: Partial<AnnualObj>) {
    await fetch(`/api/annual/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    setObjectives((prev) => prev.map((o) => o.id === id ? { ...o, ...data } : o));
  }

  async function handleDelete(id: string) {
    if (!confirm("¿Eliminar objetivo?")) return;
    await fetch(`/api/annual/${id}`, { method: "DELETE" });
    setObjectives((prev) => prev.filter((o) => o.id !== id));
  }

  async function handleAdd() {
    if (!selectedPlan || !newObj.name) return;
    const res = await fetch("/api/annual", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...newObj, planId: selectedPlan.id, year }),
    });
    if (res.ok) {
      const obj = await res.json();
      setObjectives((prev) => [...prev, obj]);
      setNewObj({ name: "", description: "", target: "", currentValue: "", unit: "", status: "not_started", priority: "medium", departmentId: "" });
      setShowAdd(false);
    }
  }

  async function generateAnnual() {
    if (!selectedPlan) return;
    setGenerating(true);
    const res = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "annual", planId: selectedPlan.id, year }),
    });
    const data = await res.json();
    alert(`Generados ${data.created} objetivos desde las iniciativas del plan.`);
    loadData();
    setGenerating(false);
  }

  const byYear = objectives.filter((o) => o.year === year);
  const green = byYear.filter((o) => o.target && o.currentValue !== null && (o.currentValue / o.target) >= 0.9).length;
  const yellow = byYear.filter((o) => o.target && o.currentValue !== null && (o.currentValue / o.target) >= 0.7 && (o.currentValue / o.target) < 0.9).length;
  const red = byYear.filter((o) => o.target && o.currentValue !== null && (o.currentValue / o.target) < 0.7).length;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Plan Anual</h1>
              <p className="text-gray-500 text-sm mt-0.5">Objetivos anuales desagregados del plan estratégico</p>
            </div>
            <div className="flex items-center gap-3">
              {/* Year selector */}
              <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-lg px-3 py-2">
                {[currentYear - 1, currentYear, currentYear + 1, currentYear + 2].map((y) => (
                  <button key={y} onClick={() => setYear(y)}
                    className={`px-2.5 py-1 rounded text-sm font-medium transition-colors ${y === year ? "bg-indigo-600 text-white" : "text-gray-500 hover:text-gray-700"}`}>
                    {y}
                  </button>
                ))}
              </div>
              {selectedPlan && (
                <button onClick={generateAnnual} disabled={generating}
                  className="flex items-center gap-2 border border-indigo-300 text-indigo-600 rounded-lg px-3 py-2 text-sm hover:bg-indigo-50 disabled:opacity-50">
                  <RefreshCw className={`w-3.5 h-3.5 ${generating ? "animate-spin" : ""}`} />
                  Generar desde plan
                </button>
              )}
              <button onClick={() => setShowAdd(!showAdd)}
                className="flex items-center gap-2 bg-indigo-600 text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-indigo-700">
                <Plus className="w-4 h-4" /> Añadir objetivo
              </button>
            </div>
          </div>

          {/* Summary badges */}
          <div className="flex items-center gap-4 mb-6">
            <span className="flex items-center gap-1.5 text-sm"><span className="w-2.5 h-2.5 rounded-full bg-green-500 inline-block" /> {green} en objetivo</span>
            <span className="flex items-center gap-1.5 text-sm"><span className="w-2.5 h-2.5 rounded-full bg-yellow-400 inline-block" /> {yellow} en riesgo</span>
            <span className="flex items-center gap-1.5 text-sm"><span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block" /> {red} fuera</span>
            <span className="text-sm text-gray-400">{byYear.length} totales</span>
          </div>

          {/* Plan selector */}
          {plans.length > 1 && (
            <div className="flex gap-2 mb-4">
              {plans.map((p) => (
                <button key={p.id} onClick={() => setSelectedPlan(p)}
                  className={`px-3 py-1.5 rounded-lg text-sm border ${selectedPlan?.id === p.id ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-gray-600 border-gray-200"}`}>
                  {p.name}
                </button>
              ))}
            </div>
          )}

          {/* Add form */}
          {showAdd && (
            <div className="bg-white border border-indigo-200 rounded-xl p-5 mb-5 space-y-3">
              <h3 className="font-medium text-gray-900">Nuevo objetivo {year}</h3>
              <div className="grid grid-cols-2 gap-3">
                <input value={newObj.name} onChange={(e) => setNewObj({ ...newObj, name: e.target.value })} placeholder="Nombre del objetivo *"
                  className="col-span-2 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                <input value={newObj.target} onChange={(e) => setNewObj({ ...newObj, target: e.target.value })} placeholder="Target" type="number"
                  className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none" />
                <input value={newObj.unit} onChange={(e) => setNewObj({ ...newObj, unit: e.target.value })} placeholder="Unidad (€, %, etc)"
                  className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none" />
                <select value={newObj.departmentId} onChange={(e) => setNewObj({ ...newObj, departmentId: e.target.value })}
                  className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
                  <option value="">Departamento (opcional)</option>
                  {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
                <select value={newObj.priority} onChange={(e) => setNewObj({ ...newObj, priority: e.target.value })}
                  className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
                  <option value="high">Prioridad Alta</option>
                  <option value="medium">Prioridad Media</option>
                  <option value="low">Prioridad Baja</option>
                </select>
              </div>
              <div className="flex gap-2">
                <button onClick={handleAdd} className="flex items-center gap-1 bg-indigo-600 text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-indigo-700"><Save className="w-3.5 h-3.5" /> Guardar</button>
                <button onClick={() => setShowAdd(false)} className="text-gray-400 hover:text-gray-600 px-3 py-2 text-sm">Cancelar</button>
              </div>
            </div>
          )}

          {/* Table */}
          <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
            {loading ? (
              <div className="flex items-center justify-center py-16 text-gray-400 gap-2">
                <RefreshCw className="w-5 h-5 animate-spin" /> Cargando...
              </div>
            ) : byYear.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-gray-400">Sin objetivos para {year}.</p>
                <p className="text-sm text-gray-300 mt-1">Genera desde el plan estratégico o añade manualmente.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100 text-xs font-medium text-gray-500 uppercase tracking-wide">
                      <th className="px-4 py-3 text-left">Objetivo</th>
                      <th className="px-4 py-3 text-left">Departamento</th>
                      <th className="px-4 py-3 text-left">Target</th>
                      <th className="px-4 py-3 text-left">Actual</th>
                      <th className="px-4 py-3 text-left">Semáforo</th>
                      <th className="px-4 py-3 text-left">Estado</th>
                      <th className="px-4 py-3 text-left">Prioridad</th>
                      <th className="px-4 py-3 text-left"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {byYear.map((obj) => (
                      <ObjectiveRow key={obj.id} obj={obj} departments={departments} onUpdate={handleUpdate} onDelete={handleDelete} />
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
