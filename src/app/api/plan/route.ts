import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const plans = await prisma.threeYearPlan.findMany({
    include: {
      northStarMetrics: true,
      strategicPillars: {
        include: { initiatives: true },
        orderBy: { order: "asc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(plans);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const plan = await prisma.threeYearPlan.create({
    data: {
      name: body.name,
      startYear: body.startYear,
      vision: body.vision,
      mission: body.mission,
    },
    include: {
      northStarMetrics: true,
      strategicPillars: { include: { initiatives: true } },
    },
  });
  return NextResponse.json(plan, { status: 201 });
}
