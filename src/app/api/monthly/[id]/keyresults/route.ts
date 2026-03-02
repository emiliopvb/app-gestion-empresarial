import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const kr = await prisma.keyResult.create({
    data: {
      okrId: id,
      name: body.name,
      target: parseFloat(body.target),
      currentValue: body.currentValue ? parseFloat(body.currentValue) : 0,
      unit: body.unit || null,
    },
  });
  return NextResponse.json(kr, { status: 201 });
}
