import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const kr = await prisma.keyResult.update({
    where: { id },
    data: {
      name: body.name,
      target: body.target ? parseFloat(body.target) : undefined,
      currentValue: body.currentValue !== undefined ? parseFloat(body.currentValue) : undefined,
      unit: body.unit,
      status: body.status,
    },
  });
  return NextResponse.json(kr);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await prisma.keyResult.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
