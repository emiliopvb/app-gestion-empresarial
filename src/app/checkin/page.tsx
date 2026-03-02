"use client";
import { useState, useEffect, useCallback } from "react";
import Sidebar from "@/components/Sidebar";
import { Save, RefreshCw, Smile, Meh, Frown, ChevronDown, CheckCircle2, AlertCircle, Calendar } from "lucide-react";

interface Department { id: string; name: string; color: string }
interface MonthlyOKR { id: string; objective: string; department: { name: string } }
interface KeyResult { id: string; name: string; target: number; currentValue: number; unit: string | null; okrId: string }
interface CheckIn { id: string; date: string; wins: string | null; blockers: string | null; notes: string | null; mood: number | null; value: number | null; department?: { name: string; color: string } | null; keyResult?: { name: string } | null }

const MOOD_OPTIONS = [
  { value: 5, label: "Excelente", icon: Smile, color: "text-green-500" },
  { value: 4, label: "Bien", icon: Smile, color: "text-green-400" },
  { value: 3, label: "Normal", icon: Meh, color: "text-yellow-400" },
  { value: 2, label: "Mal", icon: Frown, color: "text-orange-400" },
  { value: 1, label: "Muy mal", icon: Frown, color: "text-red-500" },
];

export default function CheckInPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [okrs, setOkrs] = useState<MonthlyOKR[]>([]);
  const [keyResults, setKeyResults] = useState<KeyResult[]>([]);
  const [recentCheckIns, setRecentCheckIns] = useState<CheckIn[]>([]);
  const [form, setForm] = useState({
    departmentId: "", okrId: "", keyResultId: "",
    value: "", notes: "", blockers: "", wins: "",
    mood: 3, date: new Date().toISOString().split("T")[0],
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const now = new Date();

  const loadData = useCallback(async () => {
    setLoading(true);
    const [deptRes, checkRes] = await Promise.all([
      fetch("/api/departments"),
      fetch("/api/checkin?limit=20"),
    ]);
    if (deptRes.ok) setDepartments(await deptRes.json());
    if (checkRes.ok) setRecentCheckIns(await checkRes.json());
    setLoading(false);
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  useEffect(() => {
    if (!form.departmentId) { setOkrs([]); setKeyResults([]); return; }
    fetch(`/api/monthly?year=${now.getFullYear()}&month=${now.getMonth() + 1}&departmentId=${form.departmentId}`)
      .then((r) => r.json()).then((data) => {
        setOkrs(data);
        const krs = data.flatMap((okr: { id: string; objective: string; keyResults: KeyResult[] }) => okr.keyResults.map((kr: KeyResult) => ({ ...kr, okrId: okr.id })));
        setKeyResults(krs);
      });
  }, [form.departmentId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await fetch("/api/checkin", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, value: form.value ? parseFloat(form.value) : undefined }),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
      setForm((f) => ({ ...f, notes: "", blockers: "", wins: "", value: "", keyResultId: "" }));
      loadData();
    } finally {
      setSaving(false);
    }
  }

  const filteredKRs = form.okrId ? keyResults.filter((kr) => kr.okrId === form.okrId) : keyResults;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <div className="max-w-5xl mx-auto px-6 py-8">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900">Check-in Diario</h1>
            <p className="text-gray-500 text-sm mt-0.5">Registra el progreso, wins y blockers del equipo</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* Form */}
            <div className="lg:col-span-3">
              <form onSubmit={handleSubmit} className="bg-white border border-gray-100 rounded-xl p-6 space-y-5">
                <div className="flex items-center gap-3">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })}
                    className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>

                {/* Department */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Departamento</label>
                  <div className="flex flex-wrap gap-2">
                    {departments.map((d) => (
                      <button key={d.id} type="button" onClick={() => setForm({ ...form, departmentId: d.id, okrId: "", keyResultId: "" })}
                        className={`px-3 py-1.5 rounded-lg text-sm border transition-colors ${form.departmentId === d.id ? "text-white border-transparent" : "bg-white text-gray-500 border-gray-200 hover:border-gray-300"}`}
                        style={form.departmentId === d.id ? { backgroundColor: d.color } : {}}>
                        {d.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* OKR */}
                {okrs.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">OKR (opcional)</label>
                    <select value={form.okrId} onChange={(e) => setForm({ ...form, okrId: e.target.value, keyResultId: "" })}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                      <option value="">Sin OKR específico</option>
                      {okrs.map((okr) => <option key={okr.id} value={okr.id}>{okr.objective}</option>)}
                    </select>
                  </div>
                )}

                {/* Key Result */}
                {filteredKRs.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Key Result (opcional)</label>
                    <select value={form.keyResultId} onChange={(e) => setForm({ ...form, keyResultId: e.target.value })}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                      <option value="">Sin KR específico</option>
                      {filteredKRs.map((kr) => <option key={kr.id} value={kr.id}>{kr.name} ({kr.currentValue}/{kr.target}{kr.unit ? ` ${kr.unit}` : ""})</option>)}
                    </select>
                    {form.keyResultId && (
                      <div className="mt-2">
                        <label className="block text-xs text-gray-500 mb-1">Nuevo valor</label>
                        <input type="number" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} placeholder="Actualiza el valor actual del KR"
                          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none" />
                      </div>
                    )}
                  </div>
                )}

                {/* Wins */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-green-500" /> Wins del día
                  </label>
                  <textarea value={form.wins} onChange={(e) => setForm({ ...form, wins: e.target.value })} rows={2}
                    placeholder="¿Qué logramos hoy? ¿Qué salió bien?"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
                </div>

                {/* Blockers */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 text-red-500" /> Blockers
                  </label>
                  <textarea value={form.blockers} onChange={(e) => setForm({ ...form, blockers: e.target.value })} rows={2}
                    placeholder="¿Qué obstáculos tuvimos? ¿Qué necesitamos para desbloquearnos?"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
                </div>

                {/* Notes */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Notas adicionales</label>
                  <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2}
                    placeholder="Cualquier nota relevante..."
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
                </div>

                {/* Mood */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Estado del equipo</label>
                  <div className="flex items-center gap-2">
                    {MOOD_OPTIONS.map(({ value, label, icon: Icon, color }) => (
                      <button key={value} type="button" onClick={() => setForm({ ...form, mood: value })}
                        className={`flex flex-col items-center gap-1 p-2 rounded-lg border transition-all ${form.mood === value ? "border-indigo-400 bg-indigo-50" : "border-gray-200 hover:border-gray-300"}`}>
                        <Icon className={`w-5 h-5 ${color}`} />
                        <span className="text-xs text-gray-500">{label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <button type="submit" disabled={saving}
                  className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white rounded-lg py-2.5 text-sm font-medium hover:bg-indigo-700 disabled:opacity-50">
                  {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : saved ? <CheckCircle2 className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                  {saving ? "Guardando..." : saved ? "¡Guardado!" : "Guardar check-in"}
                </button>
              </form>
            </div>

            {/* Recent check-ins */}
            <div className="lg:col-span-2">
              <h2 className="text-sm font-semibold text-gray-700 mb-3">Check-ins recientes</h2>
              {loading ? (
                <div className="flex items-center justify-center py-8 text-gray-300 gap-2"><RefreshCw className="w-4 h-4 animate-spin" /></div>
              ) : recentCheckIns.length === 0 ? (
                <div className="text-center py-8 text-gray-400 text-sm bg-white border border-dashed border-gray-200 rounded-xl">Sin check-ins</div>
              ) : (
                <div className="space-y-3">
                  {recentCheckIns.map((ci) => (
                    <div key={ci.id} className="bg-white border border-gray-100 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          {ci.department && (
                            <span className="text-xs text-white px-2 py-0.5 rounded font-medium" style={{ backgroundColor: ci.department.color }}>
                              {ci.department.name}
                            </span>
                          )}
                          <span className="text-xs text-gray-400">{new Date(ci.date).toLocaleDateString("es-ES", { day: "numeric", month: "short" })}</span>
                        </div>
                        {ci.mood !== null && (
                          <span className="text-xs text-gray-400">
                            {ci.mood >= 4 ? "😊" : ci.mood >= 3 ? "😐" : "😟"} {ci.mood}/5
                          </span>
                        )}
                      </div>
                      {ci.wins && (
                        <div className="mb-1.5">
                          <span className="text-xs font-medium text-green-600">Wins: </span>
                          <span className="text-xs text-gray-600">{ci.wins}</span>
                        </div>
                      )}
                      {ci.blockers && (
                        <div>
                          <span className="text-xs font-medium text-red-500">Blockers: </span>
                          <span className="text-xs text-gray-600">{ci.blockers}</span>
                        </div>
                      )}
                      {ci.keyResult && ci.value !== null && (
                        <div className="mt-1.5 text-xs text-gray-500">
                          KR: {ci.keyResult.name} → {ci.value}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
