import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const plan = await prisma.threeYearPlan.findUnique({
    where: { id },
    include: {
      northStarMetrics: true,
      strategicPillars: {
        include: { initiatives: true },
        orderBy: { order: "asc" },
      },
    },
  });
  if (!plan) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(plan);
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const plan = await prisma.threeYearPlan.update({
    where: { id },
    data: {
      name: body.name,
      startYear: body.startYear,
      vision: body.vision,
      mission: body.mission,
    },
    include: {
      northStarMetrics: true,
      strategicPillars: { include: { initiatives: true } },
    },
  });
  return NextResponse.json(plan);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await prisma.threeYearPlan.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
