import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const departments = await prisma.department.findMany({ orderBy: { order: "asc" } });
  return NextResponse.json(departments);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const dept = await prisma.department.create({ data: body });
  return NextResponse.json(dept, { status: 201 });
}
