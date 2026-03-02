import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;

  const [plans, annualObjectives, monthlyOKRs, recentCheckIns] = await Promise.all([
    prisma.threeYearPlan.findMany({
      include: { northStarMetrics: true, strategicPillars: { include: { initiatives: true } } },
      orderBy: { createdAt: "desc" },
      take: 1,
    }),
    prisma.annualObjective.findMany({
      where: { year: currentYear },
      include: { initiative: { include: { pillar: true } } },
    }),
    prisma.monthlyOKR.findMany({
      where: { year: currentYear, month: currentMonth },
      include: { department: true, keyResults: true },
    }),
    prisma.dailyCheckIn.findMany({
      include: { department: true },
      orderBy: { date: "desc" },
      take: 10,
    }),
  ]);

  const plan = plans[0] || null;

  // Calculate traffic lights for annual objectives
  const objectivesWithStatus = annualObjectives.map((obj) => {
    const pct = obj.target && obj.currentValue !== null
      ? (obj.currentValue / obj.target) * 100
      : null;
    const traffic = pct === null ? "grey" : pct >= 90 ? "green" : pct >= 70 ? "yellow" : "red";
    return { ...obj, completionPct: pct, traffic };
  });

  // OKR summary
  const okrSummary = monthlyOKRs.map((okr) => {
    const totalTarget = okr.keyResults.reduce((s, kr) => s + kr.target, 0);
    const totalCurrent = okr.keyResults.reduce((s, kr) => s + kr.currentValue, 0);
    const pct = totalTarget > 0 ? (totalCurrent / totalTarget) * 100 : null;
    const traffic = pct === null ? "grey" : pct >= 90 ? "green" : pct >= 70 ? "yellow" : "red";
    return { ...okr, completionPct: pct, traffic };
  });

  // Alerts: red items
  const alerts = [
    ...objectivesWithStatus.filter((o) => o.traffic === "red").map((o) => ({
      type: "annual",
      name: o.name,
      message: `Objetivo anual "${o.name}" está en rojo (${o.completionPct?.toFixed(0)}% del target)`,
    })),
    ...okrSummary.filter((o) => o.traffic === "red").map((o) => ({
      type: "monthly",
      name: o.objective,
      message: `OKR "${o.objective}" (${o.department.name}) está en rojo`,
    })),
  ];

  return NextResponse.json({
    plan,
    currentYear,
    currentMonth,
    annualObjectives: objectivesWithStatus,
    monthlyOKRs: okrSummary,
    recentCheckIns,
    alerts,
    stats: {
      totalObjectives: annualObjectives.length,
      greenObjectives: objectivesWithStatus.filter((o) => o.traffic === "green").length,
      yellowObjectives: objectivesWithStatus.filter((o) => o.traffic === "yellow").length,
      redObjectives: objectivesWithStatus.filter((o) => o.traffic === "red").length,
      totalOKRs: monthlyOKRs.length,
    },
  });
}
