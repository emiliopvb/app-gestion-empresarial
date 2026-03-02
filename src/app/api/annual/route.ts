import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const year = searchParams.get("year");
  const planId = searchParams.get("planId");

  const where: Record<string, unknown> = {};
  if (year) where.year = parseInt(year);
  if (planId) where.planId = planId;

  const objectives = await prisma.annualObjective.findMany({
    where,
    include: {
      initiative: { include: { pillar: true } },
      kpiUpdates: { orderBy: { date: "desc" }, take: 1 },
    },
    orderBy: [{ year: "asc" }, { priority: "asc" }],
  });
  return NextResponse.json(objectives);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const objective = await prisma.annualObjective.create({
    data: {
      planId: body.planId,
      initiativeId: body.initiativeId || null,
      departmentId: body.departmentId || null,
      year: body.year,
      name: body.name,
      description: body.description || null,
      target: body.target ? parseFloat(body.target) : null,
      currentValue: body.currentValue ? parseFloat(body.currentValue) : null,
      unit: body.unit || null,
      status: body.status || "not_started",
      priority: body.priority || "medium",
    },
    include: { initiative: true },
  });
  return NextResponse.json(objective, { status: 201 });
}
