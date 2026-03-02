import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const year = searchParams.get("year");
  const month = searchParams.get("month");
  const departmentId = searchParams.get("departmentId");

  const where: Record<string, unknown> = {};
  if (year) where.year = parseInt(year);
  if (month) where.month = parseInt(month);
  if (departmentId) where.departmentId = departmentId;

  const okrs = await prisma.monthlyOKR.findMany({
    where,
    include: {
      department: true,
      keyResults: true,
      initiative: true,
      annualObjective: true,
    },
    orderBy: [{ year: "asc" }, { month: "asc" }],
  });
  return NextResponse.json(okrs);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const okr = await prisma.monthlyOKR.create({
    data: {
      departmentId: body.departmentId,
      initiativeId: body.initiativeId || null,
      annualObjectiveId: body.annualObjectiveId || null,
      year: body.year,
      month: body.month,
      objective: body.objective,
      description: body.description || null,
    },
    include: { department: true, keyResults: true },
  });
  return NextResponse.json(okr, { status: 201 });
}
