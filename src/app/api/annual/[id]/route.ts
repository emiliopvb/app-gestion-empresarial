import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const objective = await prisma.annualObjective.update({
    where: { id },
    data: {
      name: body.name,
      description: body.description,
      target: body.target ? parseFloat(body.target) : null,
      currentValue: body.currentValue ? parseFloat(body.currentValue) : null,
      unit: body.unit,
      status: body.status,
      priority: body.priority,
      departmentId: body.departmentId,
    },
  });
  return NextResponse.json(objective);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await prisma.annualObjective.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
