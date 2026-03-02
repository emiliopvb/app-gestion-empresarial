import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string; pillarId: string }> }) {
  const { pillarId } = await params;
  const body = await request.json();
  const pillar = await prisma.strategicPillar.update({
    where: { id: pillarId },
    data: body,
    include: { initiatives: true },
  });
  return NextResponse.json(pillar);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string; pillarId: string }> }) {
  const { pillarId } = await params;
  await prisma.strategicPillar.delete({ where: { id: pillarId } });
  return NextResponse.json({ success: true });
}
