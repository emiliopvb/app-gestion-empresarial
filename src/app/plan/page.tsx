"use client";
import { useState, useEffect, useCallback } from "react";
import Sidebar from "@/components/Sidebar";
import {
  Plus, Trash2, Save, ChevronRight, ChevronLeft, Target,
  Star, Layers, Lightbulb, Check, FileText, RefreshCw, X,
} from "lucide-react";

interface Metric { id?: string; name: string; description: string; target: string; currentValue: string; unit: string; year1Target: string; year2Target: string; year3Target: string }
interface Initiative { id?: string; name: string; description: string; priority: string; departments: string[]; startYear: string; endYear: string }
interface Pillar { id?: string; name: string; description: string; color: string; initiatives: Initiative[] }
interface Plan { id?: string; name: string; startYear: string; vision: string; mission: string; northStarMetrics: Metric[]; pillars: Pillar[] }

const DEPT_OPTIONS = ["Producto", "Marketing", "Ops", "Finance", "B2B", "Amazon", "Marketplaces", "People"];
const PILLAR_COLORS = ["#6366F1", "#10B981", "#F59E0B", "#EC4899", "#3B82F6", "#8B5CF6"];
const STEPS = [
  { id: 0, label: "Visión & Misión", icon: Star },
  { id: 1, label: "North Star Metrics", icon: Target },
  { id: 2, label: "Pilares Estratégicos", icon: Layers },
  { id: 3, label: "Iniciativas", icon: Lightbulb },
];

const emptyMetric = (): Metric => ({ name: "", description: "", target: "", currentValue: "", unit: "", year1Target: "", year2Target: "", year3Target: "" });
const emptyInitiative = (): Initiative => ({ name: "", description: "", priority: "medium", departments: [], startYear: new Date().getFullYear().toString(), endYear: (new Date().getFullYear() + 2).toString() });
const emptyPillar = (i: number): Pillar => ({ name: "", description: "", color: PILLAR_COLORS[i] || "#6366F1", initiatives: [] });

function TextMode({ onImport }: { onImport: (plan: Plan) => void }) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleParse() {
    if (!text.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const parsed = await res.json();
      const plan: Plan = {
        name: parsed.name,
        startYear: parsed.startYear.toString(),
        vision: parsed.vision,
        mission: parsed.mission,
        northStarMetrics: parsed.northStarMetrics.map((m: { name: string; target?: number; unit?: string }) => ({
          name: m.name, description: "", target: m.target?.toString() || "", currentValue: "",
          unit: m.unit || "", year1Target: "", year2Target: "", year3Target: "",
        })),
        pillars: parsed.pillars.map((p: { name: string; description: string; initiatives: Array<{ name: string; description: string; priority: string }> }, i: number) => ({
          name: p.name, description: p.description, color: PILLAR_COLORS[i] || "#6366F1",
          initiatives: p.initiatives.map((ini: { name: string; description: string; priority: string }) => ({
            name: ini.name, description: ini.description, priority: ini.priority,
            departments: [], startYear: parsed.startYear.toString(), endYear: (parsed.startYear + 2).toString(),
          })),
        })),
      };
      onImport(plan);
    } catch {
      setError("Error al parsear el plan");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
        <p className="text-sm text-indigo-700 font-medium mb-1">Modo texto</p>
        <p className="text-xs text-indigo-600">Pega tu plan en texto libre. La app lo estructurará automáticamente. Incluye secciones como Visión, Misión, North Star Metrics, Pilares e Iniciativas.</p>
      </div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="w-full h-64 border border-gray-200 rounded-lg p-4 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
        placeholder={`Plan Estratégico 2025-2027\n\nVisión:\nSer la empresa líder en nuestro sector.\n\nMisión:\nOfrecer la mejor experiencia al cliente.\n\nNorth Star Metrics:\n- Revenue Anual: 10M€\n- EBITDA: 20%\n\nPilar 1: Crecimiento\nIniciativa: Expansión Amazon Internacional\nIniciativa: Programa B2B\n\nPilar 2: Operaciones\n...`}
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        onClick={handleParse}
        disabled={loading || !text.trim()}
        className="flex items-center gap-2 bg-indigo-600 text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
      >
        {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
        {loading ? "Estructurando..." : "Estructurar plan"}
      </button>
    </div>
  );
}

export default function PlanPage() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const [showTextMode, setShowTextMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [plan, setPlan] = useState<Plan>({
    name: "Plan Estratégico 2025-2027",
    startYear: new Date().getFullYear().toString(),
    vision: "", mission: "",
    northStarMetrics: [emptyMetric()],
    pillars: [0, 1, 2, 3].map(emptyPillar),
  });

  const loadPlans = useCallback(async () => {
    const res = await fetch("/api/plan");
    if (res.ok) {
      const data = await res.json();
      setPlans(data);
      if (data.length > 0 && !selectedPlanId) {
        loadPlan(data[0]);
      }
    }
  }, [selectedPlanId]);

  useEffect(() => { loadPlans(); }, [loadPlans]);

  function loadPlan(p: { id: string; name: string; startYear: number; vision: string | null; mission: string | null; northStarMetrics: Array<{ id: string; name: string; description: string | null; target: number | null; currentValue: number | null; unit: string | null; year1Target: number | null; year2Target: number | null; year3Target: number | null }>; strategicPillars: Array<{ id: string; name: string; description: string | null; color: string; initiatives: Array<{ id: string; name: string; description: string | null; priority: string; departments: string | null; startYear: number | null; endYear: number | null }> }> }) {
    setSelectedPlanId(p.id);
    setPlan({
      id: p.id,
      name: p.name,
      startYear: p.startYear.toString(),
      vision: p.vision || "",
      mission: p.mission || "",
      northStarMetrics: p.northStarMetrics.map((m) => ({
        id: m.id, name: m.name, description: m.description || "",
        target: m.target?.toString() || "", currentValue: m.currentValue?.toString() || "",
        unit: m.unit || "", year1Target: m.year1Target?.toString() || "",
        year2Target: m.year2Target?.toString() || "", year3Target: m.year3Target?.toString() || "",
      })),
      pillars: p.strategicPillars.map((pi) => ({
        id: pi.id, name: pi.name, description: pi.description || "", color: pi.color,
        initiatives: pi.initiatives.map((ini) => ({
          id: ini.id, name: ini.name, description: ini.description || "",
          priority: ini.priority,
          departments: ini.departments ? JSON.parse(ini.departments as string) : [],
          startYear: ini.startYear?.toString() || "",
          endYear: ini.endYear?.toString() || "",
        })),
      })),
    });
  }

  async function savePlan() {
    setSaving(true);
    try {
      let planId = plan.id;
      const planBody = { name: plan.name, startYear: parseInt(plan.startYear), vision: plan.vision, mission: plan.mission };

      if (planId) {
        await fetch(`/api/plan/${planId}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(planBody) });
      } else {
        const res = await fetch("/api/plan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(planBody) });
        const newPlan = await res.json();
        planId = newPlan.id;
        setPlan((prev) => ({ ...prev, id: planId }));
        setSelectedPlanId(planId!);
      }

      // Save metrics
      await fetch(`/api/plan/${planId}/metrics`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(plan.northStarMetrics.map((m) => ({
          name: m.name, description: m.description,
          target: m.target ? parseFloat(m.target) : null,
          currentValue: m.currentValue ? parseFloat(m.currentValue) : null,
          unit: m.unit || null,
          year1Target: m.year1Target ? parseFloat(m.year1Target) : null,
          year2Target: m.year2Target ? parseFloat(m.year2Target) : null,
          year3Target: m.year3Target ? parseFloat(m.year3Target) : null,
        }))),
      });

      // Save pillars
      for (let i = 0; i < plan.pillars.length; i++) {
        const pillar = plan.pillars[i];
        const pillarBody = { name: pillar.name, description: pillar.description, color: pillar.color, order: i };
        let pillarId = pillar.id;

        if (pillarId) {
          await fetch(`/api/plan/${planId}/pillars/${pillarId}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(pillarBody) });
        } else {
          const res = await fetch(`/api/plan/${planId}/pillars`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(pillarBody) });
          const newPillar = await res.json();
          pillarId = newPillar.id;
        }

        for (const ini of pillar.initiatives) {
          const iniBody = {
            name: ini.name, description: ini.description, priority: ini.priority,
            departments: JSON.stringify(ini.departments),
            startYear: ini.startYear ? parseInt(ini.startYear) : null,
            endYear: ini.endYear ? parseInt(ini.endYear) : null,
          };
          if (ini.id) {
            await fetch(`/api/plan/${planId}/pillars/${pillarId}/initiatives/${ini.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(iniBody) });
          } else {
            await fetch(`/api/plan/${planId}/pillars/${pillarId}/initiatives`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(iniBody) });
          }
        }
      }

      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
      loadPlans();
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  }

  async function generateAnnual() {
    if (!plan.id) { alert("Guarda el plan primero"); return; }
    const year = parseInt(plan.startYear);
    for (let y = year; y < year + 3; y++) {
      await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "annual", planId: plan.id, year: y }),
      });
    }
    alert("Objetivos anuales generados para los 3 años.");
  }

  const updateMetric = (i: number, field: keyof Metric, value: string) =>
    setPlan((p) => { const m = [...p.northStarMetrics]; m[i] = { ...m[i], [field]: value }; return { ...p, northStarMetrics: m }; });
  const updatePillar = (i: number, field: keyof Pillar, value: string) =>
    setPlan((p) => { const pls = [...p.pillars]; pls[i] = { ...pls[i], [field]: value as string }; return { ...p, pillars: pls }; });
  const updateInitiative = (pi: number, ii: number, field: keyof Initiative, value: string | string[]) =>
    setPlan((p) => { const pls = [...p.pillars]; const inis = [...pls[pi].initiatives]; inis[ii] = { ...inis[ii], [field]: value }; pls[pi] = { ...pls[pi], initiatives: inis }; return { ...p, pillars: pls }; });

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <div className="max-w-4xl mx-auto px-6 py-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Plan Estratégico 3 Años</h1>
              <p className="text-gray-500 text-sm mt-0.5">Define tu visión, métricas clave y pilares estratégicos</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowTextMode(!showTextMode)}
                className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-50"
              >
                <FileText className="w-4 h-4" />
                Modo texto
              </button>
              <button
                onClick={savePlan}
                disabled={saving}
                className="flex items-center gap-2 bg-indigo-600 text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
              >
                {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                {saving ? "Guardando..." : saved ? "Guardado!" : "Guardar"}
              </button>
            </div>
          </div>

          {/* Text Mode */}
          {showTextMode && (
            <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-gray-900">Importar plan desde texto</h2>
                <button onClick={() => setShowTextMode(false)}><X className="w-4 h-4 text-gray-400" /></button>
              </div>
              <TextMode onImport={(imported) => { setPlan(imported); setShowTextMode(false); }} />
            </div>
          )}

          {/* Existing plans */}
          {plans.length > 0 && (
            <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
              {plans.map((p) => (
                <button
                  key={p.id}
                  onClick={() => loadPlan(p as unknown as Parameters<typeof loadPlan>[0])}
                  className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-sm border transition-colors ${(p.id === selectedPlanId) ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-gray-600 border-gray-200 hover:border-indigo-300"}`}
                >
                  {p.name}
                </button>
              ))}
              <button
                onClick={() => { setSelectedPlanId(null); setPlan({ name: "Nuevo Plan", startYear: new Date().getFullYear().toString(), vision: "", mission: "", northStarMetrics: [emptyMetric()], pillars: [0,1,2,3].map(emptyPillar) }); }}
                className="flex-shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm border border-dashed border-gray-300 text-gray-400 hover:border-indigo-300 hover:text-indigo-600"
              >
                <Plus className="w-3.5 h-3.5" /> Nuevo
              </button>
            </div>
          )}

          {/* Step wizard */}
          <div className="flex items-center mb-8">
            {STEPS.map((s, i) => (
              <div key={s.id} className="flex items-center">
                <button
                  onClick={() => setStep(s.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${step === s.id ? "bg-indigo-600 text-white" : "text-gray-500 hover:text-gray-700"}`}
                >
                  <s.icon className="w-4 h-4" />
                  {s.label}
                </button>
                {i < STEPS.length - 1 && <ChevronRight className="w-4 h-4 text-gray-300 mx-1" />}
              </div>
            ))}
          </div>

          {/* Step Content */}
          <div className="bg-white border border-gray-100 rounded-xl p-6">

            {/* Step 0: Vision & Mission */}
            {step === 0 && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Nombre del plan</label>
                    <input value={plan.name} onChange={(e) => setPlan({ ...plan, name: e.target.value })}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Año de inicio</label>
                    <input type="number" value={plan.startYear} onChange={(e) => setPlan({ ...plan, startYear: e.target.value })}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Visión (¿dónde queremos estar en 3 años?)</label>
                  <textarea value={plan.vision} onChange={(e) => setPlan({ ...plan, vision: e.target.value })} rows={3}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                    placeholder="Ser la empresa de referencia en nuestro sector con presencia internacional..." />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Misión (¿por qué existimos?)</label>
                  <textarea value={plan.mission} onChange={(e) => setPlan({ ...plan, mission: e.target.value })} rows={3}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                    placeholder="Transformar la experiencia del cliente mediante productos de calidad..." />
                </div>
                <button onClick={() => setStep(1)} className="flex items-center gap-2 bg-indigo-600 text-white rounded-lg px-4 py-2 text-sm font-medium">
                  Siguiente <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Step 1: North Star Metrics */}
            {step === 1 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-gray-500">Define las 3-5 métricas clave que guían toda la estrategia</p>
                  <button onClick={() => setPlan((p) => ({ ...p, northStarMetrics: [...p.northStarMetrics, emptyMetric()] }))}
                    className="flex items-center gap-1 text-indigo-600 text-sm hover:underline">
                    <Plus className="w-3.5 h-3.5" /> Añadir métrica
                  </button>
                </div>
                {plan.northStarMetrics.map((m, i) => (
                  <div key={i} className="border border-gray-100 rounded-xl p-4 space-y-3 bg-gray-50/50">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Métrica {i + 1}</span>
                      {plan.northStarMetrics.length > 1 && (
                        <button onClick={() => setPlan((p) => ({ ...p, northStarMetrics: p.northStarMetrics.filter((_, j) => j !== i) }))} className="text-red-400 hover:text-red-600"><Trash2 className="w-3.5 h-3.5" /></button>
                      )}
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div className="col-span-2">
                        <input value={m.name} onChange={(e) => updateMetric(i, "name", e.target.value)} placeholder="Nombre (ej: Revenue Anual)"
                          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                      </div>
                      <input value={m.unit} onChange={(e) => updateMetric(i, "unit", e.target.value)} placeholder="Unidad (€, %, etc)"
                        className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <input value={m.currentValue} onChange={(e) => updateMetric(i, "currentValue", e.target.value)} placeholder="Valor actual"
                        type="number" className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                      <input value={m.target} onChange={(e) => updateMetric(i, "target", e.target.value)} placeholder="Target final (año 3)"
                        type="number" className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      {[1, 2, 3].map((yr) => (
                        <input key={yr} value={m[`year${yr}Target` as keyof Metric]} onChange={(e) => updateMetric(i, `year${yr}Target` as keyof Metric, e.target.value)}
                          placeholder={`Target Año ${yr}`} type="number"
                          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                      ))}
                    </div>
                  </div>
                ))}
                <div className="flex gap-3 pt-2">
                  <button onClick={() => setStep(0)} className="flex items-center gap-1 text-gray-500 text-sm hover:text-gray-700"><ChevronLeft className="w-4 h-4" /> Anterior</button>
                  <button onClick={() => setStep(2)} className="flex items-center gap-2 bg-indigo-600 text-white rounded-lg px-4 py-2 text-sm font-medium">Siguiente <ChevronRight className="w-4 h-4" /></button>
                </div>
              </div>
            )}

            {/* Step 2: Strategic Pillars */}
            {step === 2 && (
              <div className="space-y-4">
                <p className="text-sm text-gray-500 mb-2">Define hasta 4 pilares estratégicos que estructuran el plan</p>
                {plan.pillars.map((pillar, i) => (
                  <div key={i} className="border border-gray-100 rounded-xl p-4 space-y-3" style={{ borderLeftColor: pillar.color, borderLeftWidth: 3 }}>
                    <div className="flex items-center gap-3">
                      <input type="color" value={pillar.color} onChange={(e) => updatePillar(i, "color", e.target.value)}
                        className="w-8 h-8 rounded border-0 cursor-pointer" />
                      <input value={pillar.name} onChange={(e) => updatePillar(i, "name", e.target.value)} placeholder={`Pilar ${i + 1} (ej: Crecimiento de Ingresos)`}
                        className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                    <textarea value={pillar.description} onChange={(e) => updatePillar(i, "description", e.target.value)} rows={2}
                      placeholder="Descripción del pilar..."
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
                  </div>
                ))}
                <div className="flex gap-3 pt-2">
                  <button onClick={() => setStep(1)} className="flex items-center gap-1 text-gray-500 text-sm hover:text-gray-700"><ChevronLeft className="w-4 h-4" /> Anterior</button>
                  <button onClick={() => setStep(3)} className="flex items-center gap-2 bg-indigo-600 text-white rounded-lg px-4 py-2 text-sm font-medium">Siguiente <ChevronRight className="w-4 h-4" /></button>
                </div>
              </div>
            )}

            {/* Step 3: Initiatives */}
            {step === 3 && (
              <div className="space-y-6">
                {plan.pillars.map((pillar, pi) => (
                  <div key={pi} className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-medium text-gray-800 flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full inline-block" style={{ backgroundColor: pillar.color }} />
                        {pillar.name || `Pilar ${pi + 1}`}
                      </h3>
                      <button onClick={() => setPlan((p) => { const pls = [...p.pillars]; pls[pi] = { ...pls[pi], initiatives: [...pls[pi].initiatives, emptyInitiative()] }; return { ...p, pillars: pls }; })}
                        className="flex items-center gap-1 text-indigo-600 text-xs hover:underline">
                        <Plus className="w-3 h-3" /> Iniciativa
                      </button>
                    </div>
                    {pillar.initiatives.length === 0 && (
                      <p className="text-sm text-gray-400 italic pl-5">Sin iniciativas. Añade al menos una.</p>
                    )}
                    {pillar.initiatives.map((ini, ii) => (
                      <div key={ii} className="border border-gray-100 rounded-lg p-4 bg-gray-50/50 space-y-3 ml-5">
                        <div className="flex items-center gap-2">
                          <input value={ini.name} onChange={(e) => updateInitiative(pi, ii, "name", e.target.value)} placeholder="Nombre de la iniciativa"
                            className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                          <select value={ini.priority} onChange={(e) => updateInitiative(pi, ii, "priority", e.target.value)}
                            className="border border-gray-200 rounded-lg px-2 py-2 text-sm focus:outline-none">
                            <option value="high">Alta</option>
                            <option value="medium">Media</option>
                            <option value="low">Baja</option>
                          </select>
                          <button onClick={() => setPlan((p) => { const pls = [...p.pillars]; pls[pi] = { ...pls[pi], initiatives: pls[pi].initiatives.filter((_, j) => j !== ii) }; return { ...p, pillars: pls }; })}
                            className="text-red-400 hover:text-red-600"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                        <textarea value={ini.description} onChange={(e) => updateInitiative(pi, ii, "description", e.target.value)} rows={1}
                          placeholder="Descripción..."
                          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
                        <div>
                          <p className="text-xs text-gray-500 mb-1.5">Departamentos responsables</p>
                          <div className="flex flex-wrap gap-1.5">
                            {DEPT_OPTIONS.map((dept) => (
                              <button key={dept} onClick={() => {
                                const current = ini.departments || [];
                                const next = current.includes(dept) ? current.filter((d) => d !== dept) : [...current, dept];
                                updateInitiative(pi, ii, "departments", next);
                              }}
                                className={`px-2 py-1 rounded text-xs border transition-colors ${(ini.departments || []).includes(dept) ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-gray-500 border-gray-200 hover:border-indigo-300"}`}>
                                {dept}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="text-xs text-gray-500">Año inicio</label>
                            <input type="number" value={ini.startYear} onChange={(e) => updateInitiative(pi, ii, "startYear", e.target.value)}
                              className="w-full border border-gray-200 rounded-lg px-3 py-1.5 text-sm mt-1 focus:outline-none" />
                          </div>
                          <div>
                            <label className="text-xs text-gray-500">Año fin</label>
                            <input type="number" value={ini.endYear} onChange={(e) => updateInitiative(pi, ii, "endYear", e.target.value)}
                              className="w-full border border-gray-200 rounded-lg px-3 py-1.5 text-sm mt-1 focus:outline-none" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
                <div className="flex gap-3 pt-2">
                  <button onClick={() => setStep(2)} className="flex items-center gap-1 text-gray-500 text-sm hover:text-gray-700"><ChevronLeft className="w-4 h-4" /> Anterior</button>
                  <button onClick={savePlan} disabled={saving}
                    className="flex items-center gap-2 bg-indigo-600 text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-indigo-700 disabled:opacity-50">
                    <Save className="w-4 h-4" />
                    {saving ? "Guardando..." : "Guardar plan completo"}
                  </button>
                  <button onClick={generateAnnual}
                    className="flex items-center gap-2 border border-indigo-300 text-indigo-600 rounded-lg px-4 py-2 text-sm font-medium hover:bg-indigo-50">
                    <RefreshCw className="w-4 h-4" />
                    Generar objetivos anuales
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
