import { NextRequest, NextResponse } from "next/server";

interface ParsedPlan {
  name: string;
  startYear: number;
  vision: string;
  mission: string;
  northStarMetrics: Array<{ name: string; target?: number; unit?: string }>;
  pillars: Array<{
    name: string;
    description: string;
    initiatives: Array<{ name: string; description: string; priority: string }>;
  }>;
}

function parsePlanText(text: string): ParsedPlan {
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);

  const result: ParsedPlan = {
    name: "Plan Estratégico",
    startYear: new Date().getFullYear(),
    vision: "",
    mission: "",
    northStarMetrics: [],
    pillars: [],
  };

  let currentSection = "";
  let currentPillar: ParsedPlan["pillars"][0] | null = null;
  let currentPillarIdx = -1;

  for (const line of lines) {
    const lower = line.toLowerCase();

    // Detect plan name
    if (lower.startsWith("plan ") || lower.startsWith("# plan") || lower.startsWith("plan estratégico")) {
      result.name = line.replace(/^#+ /, "").trim();
      const yearMatch = line.match(/\b(20\d{2})\b/);
      if (yearMatch) result.startYear = parseInt(yearMatch[1]);
      continue;
    }

    // Detect sections
    if (lower.includes("visión") || lower.includes("vision")) { currentSection = "vision"; continue; }
    if (lower.includes("misión") || lower.includes("mission")) { currentSection = "mission"; continue; }
    if (lower.includes("north star") || lower.includes("métricas clave") || lower.includes("kpi")) { currentSection = "metrics"; continue; }
    if (lower.includes("pilar") || lower.includes("pillar") || (lower.startsWith("##") && !lower.includes("iniciativa"))) {
      currentSection = "pillar";
      const pillarName = line.replace(/^#+\s*/, "").replace(/pilar\s*\d*:?\s*/i, "").trim();
      currentPillar = { name: pillarName || line, description: "", initiatives: [] };
      result.pillars.push(currentPillar);
      currentPillarIdx = result.pillars.length - 1;
      continue;
    }
    if (lower.includes("iniciativa") || lower.includes("initiative") || lower.startsWith("- ") || lower.startsWith("* ")) {
      if (currentSection === "pillar" || currentSection === "initiative") currentSection = "initiative";
    }

    const cleanLine = line.replace(/^[-*•]\s*/, "").replace(/^#+\s*/, "").trim();
    if (!cleanLine) continue;

    if (currentSection === "vision") {
      result.vision += (result.vision ? " " : "") + cleanLine;
    } else if (currentSection === "mission") {
      result.mission += (result.mission ? " " : "") + cleanLine;
    } else if (currentSection === "metrics") {
      const numMatch = cleanLine.match(/(\d[\d.,]*)\s*([€$%kKmM]?)/);
      result.northStarMetrics.push({
        name: cleanLine.replace(/[:]\s*[\d.,]+.*$/, "").trim(),
        target: numMatch ? parseFloat(numMatch[1].replace(",", ".")) : undefined,
        unit: numMatch?.[2] || undefined,
      });
    } else if (currentSection === "initiative" && currentPillar) {
      const priority = cleanLine.toLowerCase().includes("alta") || cleanLine.toLowerCase().includes("crítica")
        ? "high"
        : cleanLine.toLowerCase().includes("baja") ? "low" : "medium";
      result.pillars[currentPillarIdx].initiatives.push({
        name: cleanLine.split(":")[0].trim(),
        description: cleanLine.split(":").slice(1).join(":").trim() || cleanLine,
        priority,
      });
    } else if (currentSection === "pillar" && currentPillar) {
      result.pillars[currentPillarIdx].description += (result.pillars[currentPillarIdx].description ? " " : "") + cleanLine;
    }
  }

  // Ensure at least 4 pillars with placeholder data
  const pillarNames = ["Crecimiento", "Operaciones", "Producto", "Personas"];
  while (result.pillars.length < 4) {
    result.pillars.push({
      name: pillarNames[result.pillars.length] || `Pilar ${result.pillars.length + 1}`,
      description: "Definir descripción del pilar estratégico",
      initiatives: [],
    });
  }

  // Ensure at least 1 north star metric
  if (result.northStarMetrics.length === 0) {
    result.northStarMetrics.push({ name: "Revenue Anual", unit: "€" });
  }

  return result;
}

export async function POST(request: NextRequest) {
  const { text } = await request.json();
  if (!text) return NextResponse.json({ error: "Text required" }, { status: 400 });

  const parsed = parsePlanText(text);
  return NextResponse.json(parsed);
}
