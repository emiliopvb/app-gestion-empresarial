import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const pillars = await prisma.strategicPillar.findMany({
    where: { planId: id },
    include: { initiatives: true },
    orderBy: { order: "asc" },
  });
  return NextResponse.json(pillars);
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const pillar = await prisma.strategicPillar.create({
    data: { ...body, planId: id },
    include: { initiatives: true },
  });
  return NextResponse.json(pillar, { status: 201 });
}
