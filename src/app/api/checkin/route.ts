import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const departmentId = searchParams.get("departmentId");
  const limit = searchParams.get("limit");

  const where: Record<string, unknown> = {};
  if (departmentId) where.departmentId = departmentId;

  const checkIns = await prisma.dailyCheckIn.findMany({
    where,
    include: { department: true, okr: true, keyResult: true },
    orderBy: { date: "desc" },
    take: limit ? parseInt(limit) : 50,
  });
  return NextResponse.json(checkIns);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const checkIn = await prisma.dailyCheckIn.create({
    data: {
      departmentId: body.departmentId || null,
      okrId: body.okrId || null,
      keyResultId: body.keyResultId || null,
      value: body.value !== undefined ? parseFloat(body.value) : null,
      notes: body.notes || null,
      blockers: body.blockers || null,
      wins: body.wins || null,
      mood: body.mood ? parseInt(body.mood) : null,
      date: body.date ? new Date(body.date) : new Date(),
    },
    include: { department: true, keyResult: true },
  });

  // Update key result current value if provided
  if (body.keyResultId && body.value !== undefined) {
    await prisma.keyResult.update({
      where: { id: body.keyResultId },
      data: { currentValue: parseFloat(body.value) },
    });
  }

  return NextResponse.json(checkIn, { status: 201 });
}
