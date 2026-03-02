import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// POST /api/generate - auto-generate annual objectives or monthly OKRs
export async function POST(request: NextRequest) {
  const body = await request.json();
  const { type, planId, year, month } = body;

  if (type === "annual") {
    // Generate annual objectives from initiatives
    const plan = await prisma.threeYearPlan.findUnique({
      where: { id: planId },
      include: {
        strategicPillars: {
          include: { initiatives: true },
        },
      },
    });
    if (!plan) return NextResponse.json({ error: "Plan not found" }, { status: 404 });

    const created = [];
    for (const pillar of plan.strategicPillars) {
      for (const initiative of pillar.initiatives) {
        // Check if yearly objective already exists
        const existing = await prisma.annualObjective.findFirst({
          where: { planId, initiativeId: initiative.id, year: parseInt(year) },
        });
        if (!existing) {
          const obj = await prisma.annualObjective.create({
            data: {
              planId,
              initiativeId: initiative.id,
              year: parseInt(year),
              name: initiative.name,
              description: initiative.description,
              status: "not_started",
              priority: initiative.priority,
            },
          });
          created.push(obj);
        }
      }
    }
    return NextResponse.json({ created: created.length, objectives: created });
  }

  if (type === "monthly") {
    // Generate monthly OKRs from annual objectives per department
    const annualObjectives = await prisma.annualObjective.findMany({
      where: { planId, year: parseInt(year) },
      include: { initiative: true },
    });

    const departments = await prisma.department.findMany({ orderBy: { order: "asc" } });
    const created = [];

    for (const dept of departments) {
      for (const obj of annualObjectives) {
        // Check if initiative is for this department
        const deptNames = obj.initiative?.departments
          ? JSON.parse(obj.initiative.departments as string)
          : [];
        const isForDept = deptNames.length === 0 || deptNames.includes(dept.name);

        if (isForDept) {
          const existing = await prisma.monthlyOKR.findFirst({
            where: {
              departmentId: dept.id,
              annualObjectiveId: obj.id,
              year: parseInt(year),
              month: parseInt(month),
            },
          });
          if (!existing) {
            const okr = await prisma.monthlyOKR.create({
              data: {
                departmentId: dept.id,
                annualObjectiveId: obj.id,
                initiativeId: obj.initiativeId,
                year: parseInt(year),
                month: parseInt(month),
                objective: `${obj.name} - ${dept.name}`,
                description: obj.description,
              },
            });
            // Auto-create a key result
            if (obj.target) {
              await prisma.keyResult.create({
                data: {
                  okrId: okr.id,
                  name: `Avance en ${obj.name}`,
                  target: obj.target / 12,
                  unit: obj.unit || null,
                },
              });
            }
            created.push(okr);
          }
        }
      }
    }
    return NextResponse.json({ created: created.length, okrs: created });
  }

  return NextResponse.json({ error: "Invalid type" }, { status: 400 });
}
