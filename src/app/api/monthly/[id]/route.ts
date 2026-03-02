import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const okr = await prisma.monthlyOKR.update({
    where: { id },
    data: {
      objective: body.objective,
      description: body.description,
      departmentId: body.departmentId,
    },
    include: { department: true, keyResults: true },
  });
  return NextResponse.json(okr);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await prisma.monthlyOKR.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
