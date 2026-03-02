import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ pillarId: string }> }) {
  const { pillarId } = await params;
  const initiatives = await prisma.initiative.findMany({ where: { pillarId } });
  return NextResponse.json(initiatives);
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ pillarId: string }> }) {
  const { pillarId } = await params;
  const body = await request.json();
  const initiative = await prisma.initiative.create({
    data: { ...body, pillarId },
  });
  return NextResponse.json(initiative, { status: 201 });
}
