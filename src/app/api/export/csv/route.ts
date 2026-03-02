import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") || "annual";
  const year = searchParams.get("year");

  let csv = "";

  if (type === "annual") {
    const objectives = await prisma.annualObjective.findMany({
      where: year ? { year: parseInt(year) } : {},
      include: { initiative: { include: { pillar: true } } },
      orderBy: [{ year: "asc" }],
    });

    csv = "Año,Nombre,Descripción,Pilar,Iniciativa,Target,Valor Actual,Unidad,Estado,Prioridad\n";
    for (const obj of objectives) {
      csv += [
        obj.year,
        `"${obj.name}"`,
        `"${obj.description || ""}"`,
        `"${obj.initiative?.pillar?.name || ""}"`,
        `"${obj.initiative?.name || ""}"`,
        obj.target || "",
        obj.currentValue || "",
        obj.unit || "",
        obj.status,
        obj.priority,
      ].join(",") + "\n";
    }
  } else if (type === "monthly") {
    const okrs = await prisma.monthlyOKR.findMany({
      where: year ? { year: parseInt(year) } : {},
      include: { department: true, keyResults: true },
      orderBy: [{ year: "asc" }, { month: "asc" }],
    });

    csv = "Año,Mes,Departamento,Objetivo,Key Result,Target,Valor Actual,Unidad,Estado\n";
    for (const okr of okrs) {
      if (okr.keyResults.length === 0) {
        csv += [okr.year, okr.month, `"${okr.department.name}"`, `"${okr.objective}"`, "", "", "", "", ""].join(",") + "\n";
      }
      for (const kr of okr.keyResults) {
        csv += [
          okr.year, okr.month, `"${okr.department.name}"`, `"${okr.objective}"`,
          `"${kr.name}"`, kr.target, kr.currentValue, kr.unit || "", kr.status,
        ].join(",") + "\n";
      }
    }
  } else if (type === "checkin") {
    const checkIns = await prisma.dailyCheckIn.findMany({
      include: { department: true, keyResult: true },
      orderBy: { date: "desc" },
      take: 500,
    });

    csv = "Fecha,Departamento,KR,Valor,Notas,Blockers,Wins,Mood\n";
    for (const ci of checkIns) {
      csv += [
        ci.date.toISOString().split("T")[0],
        `"${ci.department?.name || ""}"`,
        `"${ci.keyResult?.name || ""}"`,
        ci.value || "",
        `"${(ci.notes || "").replace(/"/g, "'")}"`,
        `"${(ci.blockers || "").replace(/"/g, "'")}"`,
        `"${(ci.wins || "").replace(/"/g, "'")}"`,
        ci.mood || "",
      ].join(",") + "\n";
    }
  }

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${type}-${year || "all"}.csv"`,
    },
  });
}
