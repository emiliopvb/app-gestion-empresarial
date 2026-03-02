"use client";
import { useState } from "react";
import Sidebar from "@/components/Sidebar";
import { Download, FileSpreadsheet, FileText, RefreshCw, Check } from "lucide-react";

type ExportType = "annual" | "monthly" | "checkin";

interface ExportOption {
  type: ExportType;
  label: string;
  description: string;
}

const EXPORT_OPTIONS: ExportOption[] = [
  { type: "annual", label: "Plan Anual", description: "Objetivos anuales con targets, valores actuales y semáforos" },
  { type: "monthly", label: "OKRs Mensuales", description: "OKRs y Key Results por departamento con progreso" },
  { type: "checkin", label: "Check-ins", description: "Historial de check-ins diarios con wins y blockers" },
];

export default function ExportPage() {
  const [year, setYear] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState<ExportType | null>(null);
  const [done, setDone] = useState<ExportType | null>(null);

  async function downloadCSV(type: ExportType) {
    setLoading(type);
    try {
      const url = `/api/export/csv?type=${type}&year=${year}`;
      const res = await fetch(url);
      const blob = await res.blob();
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `${type}-${year}.csv`;
      link.click();
      setDone(type);
      setTimeout(() => setDone(null), 2000);
    } finally {
      setLoading(null);
    }
  }

  async function generatePDF() {
    setLoading("annual");
    try {
      const [annualRes, planRes] = await Promise.all([
        fetch(`/api/annual?year=${year}`),
        fetch("/api/plan"),
      ]);
      const annual = await annualRes.json();
      const plans = await planRes.json();
      const plan = plans[0];

      const { default: jsPDF } = await import("jspdf");
      const { default: autoTable } = await import("jspdf-autotable");

      const doc = new jsPDF("landscape", "mm", "a4");

      // Title
      doc.setFillColor(79, 70, 229);
      doc.rect(0, 0, 297, 30, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(18);
      doc.setFont("helvetica", "bold");
      doc.text("Plan Estratégico " + year, 14, 14);
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.text(plan?.name || "", 14, 22);

      // Summary stats
      const green = annual.filter((o: { target: number | null; currentValue: number | null }) => o.target && o.currentValue !== null && (o.currentValue / o.target) >= 0.9).length;
      const yellow = annual.filter((o: { target: number | null; currentValue: number | null }) => o.target && o.currentValue !== null && (o.currentValue / o.target) >= 0.7 && (o.currentValue / o.target) < 0.9).length;
      const red = annual.filter((o: { target: number | null; currentValue: number | null }) => o.target && o.currentValue !== null && (o.currentValue / o.target) < 0.7).length;

      doc.setTextColor(0, 0, 0);
      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.text("Resumen de Semáforos", 14, 40);
      doc.setFontSize(9);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(34, 197, 94); doc.text(`En objetivo: ${green}`, 14, 48);
      doc.setTextColor(234, 179, 8); doc.text(`En riesgo: ${yellow}`, 55, 48);
      doc.setTextColor(239, 68, 68); doc.text(`Fuera: ${red}`, 90, 48);

      // North Star Metrics
      if (plan?.northStarMetrics?.length > 0) {
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(11);
        doc.setFont("helvetica", "bold");
        doc.text("North Star Metrics", 14, 58);
        autoTable(doc, {
          startY: 62,
          head: [["Métrica", "Actual", "Target Año 1", "Target Año 2", "Target Final", "Unidad"]],
          body: plan.northStarMetrics.map((m: { name: string; currentValue: number | null; year1Target: number | null; year2Target: number | null; target: number | null; unit: string | null }) => [
            m.name,
            m.currentValue?.toLocaleString("es-ES") || "—",
            m.year1Target?.toLocaleString("es-ES") || "—",
            m.year2Target?.toLocaleString("es-ES") || "—",
            m.target?.toLocaleString("es-ES") || "—",
            m.unit || "—",
          ]),
          styles: { fontSize: 8 },
          headStyles: { fillColor: [79, 70, 229] },
        });
      }

      // Annual Objectives
      const startY = (doc as InstanceType<typeof jsPDF> & { lastAutoTable: { finalY: number } }).lastAutoTable?.finalY ?? 95;
      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.text("Objetivos Anuales " + year, 14, startY + 10);

      autoTable(doc, {
        startY: startY + 14,
        head: [["Objetivo", "Target", "Actual", "% Avance", "Semáforo", "Estado", "Prioridad"]],
        body: annual.map((o: { name: string; target: number | null; currentValue: number | null; unit: string | null; status: string; priority: string }) => {
          const pct = o.target && o.currentValue !== null ? (o.currentValue / o.target) * 100 : null;
          const semaforo = pct === null ? "—" : pct >= 90 ? "Verde" : pct >= 70 ? "Amarillo" : "Rojo";
          return [
            o.name,
            o.target ? o.target.toLocaleString("es-ES") + (o.unit ? ` ${o.unit}` : "") : "—",
            o.currentValue !== null ? o.currentValue.toLocaleString("es-ES") + (o.unit ? ` ${o.unit}` : "") : "—",
            pct !== null ? pct.toFixed(0) + "%" : "—",
            semaforo,
            o.status,
            o.priority,
          ];
        }),
        styles: { fontSize: 8 },
        headStyles: { fillColor: [79, 70, 229] },
        didParseCell: (data) => {
          if (data.section === "body" && data.column.index === 4) {
            const val = data.cell.raw as string;
            if (val === "Verde") { data.cell.styles.textColor = [34, 197, 94]; data.cell.styles.fontStyle = "bold"; }
            else if (val === "Amarillo") { data.cell.styles.textColor = [234, 179, 8]; data.cell.styles.fontStyle = "bold"; }
            else if (val === "Rojo") { data.cell.styles.textColor = [239, 68, 68]; data.cell.styles.fontStyle = "bold"; }
          }
        },
      });

      // Footer
      const pageCount = doc.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text(`Página ${i} de ${pageCount} — Generado el ${new Date().toLocaleDateString("es-ES")}`, 14, doc.internal.pageSize.height - 5);
      }

      doc.save(`plan-estrategico-${year}.pdf`);
      setDone("annual");
      setTimeout(() => setDone(null), 2000);
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <div className="max-w-3xl mx-auto px-6 py-8">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900">Exportar</h1>
            <p className="text-gray-500 text-sm mt-0.5">Descarga tu plan en PDF o CSV</p>
          </div>

          {/* Year selector */}
          <div className="flex items-center gap-2 mb-8">
            <span className="text-sm text-gray-600 font-medium">Año:</span>
            {[new Date().getFullYear() - 1, new Date().getFullYear(), new Date().getFullYear() + 1].map((y) => (
              <button key={y} onClick={() => setYear(y)}
                className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${y === year ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-gray-500 border-gray-200 hover:border-indigo-300"}`}>
                {y}
              </button>
            ))}
          </div>

          {/* PDF Export */}
          <div className="bg-white border border-gray-100 rounded-xl p-6 mb-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <FileText className="w-6 h-6 text-red-600" />
              </div>
              <div className="flex-1">
                <h2 className="font-semibold text-gray-900">Reporte PDF Completo</h2>
                <p className="text-sm text-gray-500 mt-1">Exporta el plan estratégico completo con north star metrics, objetivos anuales, semáforos y progreso en un PDF formateado.</p>
              </div>
              <button
                onClick={generatePDF}
                disabled={loading === "annual"}
                className="flex items-center gap-2 bg-red-600 text-white rounded-lg px-4 py-2.5 text-sm font-medium hover:bg-red-700 disabled:opacity-50 flex-shrink-0"
              >
                {loading === "annual" ? <RefreshCw className="w-4 h-4 animate-spin" /> : done === "annual" ? <Check className="w-4 h-4" /> : <Download className="w-4 h-4" />}
                {loading === "annual" ? "Generando..." : done === "annual" ? "Descargado!" : "Exportar PDF"}
              </button>
            </div>
          </div>

          {/* CSV Exports */}
          <div className="space-y-3">
            {EXPORT_OPTIONS.map(({ type, label, description }) => (
              <div key={type} className="bg-white border border-gray-100 rounded-xl p-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <FileSpreadsheet className="w-6 h-6 text-green-600" />
                  </div>
                  <div className="flex-1">
                    <h2 className="font-semibold text-gray-900">{label} — CSV</h2>
                    <p className="text-sm text-gray-500 mt-1">{description}</p>
                  </div>
                  <button
                    onClick={() => downloadCSV(type)}
                    disabled={loading === type}
                    className="flex items-center gap-2 bg-green-600 text-white rounded-lg px-4 py-2.5 text-sm font-medium hover:bg-green-700 disabled:opacity-50 flex-shrink-0"
                  >
                    {loading === type ? <RefreshCw className="w-4 h-4 animate-spin" /> : done === type ? <Check className="w-4 h-4" /> : <Download className="w-4 h-4" />}
                    {loading === type ? "Generando..." : done === type ? "Descargado!" : "Exportar CSV"}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 bg-indigo-50 border border-indigo-200 rounded-xl p-4 text-sm text-indigo-700">
            <p className="font-medium mb-1">Sobre las exportaciones</p>
            <ul className="space-y-1 text-indigo-600 text-xs list-disc list-inside">
              <li>Los CSVs se pueden abrir en Excel, Google Sheets o cualquier herramienta de BI</li>
              <li>El PDF incluye semáforos (Verde/Amarillo/Rojo) basados en % de cumplimiento vs target</li>
              <li>Verde ≥ 90% · Amarillo 70-90% · Rojo &lt; 70%</li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
}
