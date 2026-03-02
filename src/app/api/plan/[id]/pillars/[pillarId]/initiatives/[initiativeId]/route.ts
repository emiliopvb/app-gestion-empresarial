import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ initiativeId: string }> }) {
  const { initiativeId } = await params;
  const body = await request.json();
  const initiative = await prisma.initiative.update({ where: { id: initiativeId }, data: body });
  return NextResponse.json(initiative);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ initiativeId: string }> }) {
  const { initiativeId } = await params;
  await prisma.initiative.delete({ where: { id: initiativeId } });
  return NextResponse.json({ success: true });
}
