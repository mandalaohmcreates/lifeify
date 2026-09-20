import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const user = await requireUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const logs = await prisma.foodLog.findMany({
      where: {
        userId: user.id,
        loggedAt: { gte: todayStart },
      },
      orderBy: { loggedAt: "desc" },
    });

    const totalCalories = logs.reduce((acc, item) => acc + item.calories, 0);
    const totalProtein = Number(logs.reduce((acc, item) => acc + item.protein, 0).toFixed(1));
    const totalCarbs = Number(logs.reduce((acc, item) => acc + item.carbs, 0).toFixed(1));
    const totalFat = Number(logs.reduce((acc, item) => acc + item.fat, 0).toFixed(1));

    return NextResponse.json({
      logs,
      totals: {
        calories: totalCalories,
        protein: totalProtein,
        carbs: totalCarbs,
        fat: totalFat,
      },
    });
  } catch {
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { foodName, portion = 1, calories, protein, carbs, fat } = body;

    const log = await prisma.foodLog.create({
      data: {
        userId: user.id,
        foodName,
        portion,
        calories,
        protein,
        carbs,
        fat,
      },
    });

    return NextResponse.json({ ok: true, log });
  } catch {
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
