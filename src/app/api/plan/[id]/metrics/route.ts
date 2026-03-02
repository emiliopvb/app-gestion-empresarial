import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const metrics = await prisma.northStarMetric.findMany({ where: { planId: id } });
  return NextResponse.json(metrics);
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const metric = await prisma.northStarMetric.create({
    data: { ...body, planId: id },
  });
  return NextResponse.json(metric, { status: 201 });
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id: planId } = await params;
  const body = await request.json();
  // bulk upsert: delete existing and re-create
  await prisma.northStarMetric.deleteMany({ where: { planId } });
  const metrics = await prisma.northStarMetric.createMany({
    data: body.map((m: Record<string, unknown>) => ({ ...m, planId })),
  });
  return NextResponse.json(metrics);
}
