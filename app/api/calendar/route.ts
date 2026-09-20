import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const dateStr = searchParams.get("date"); // YYYY-MM-DD
  const monthStr = searchParams.get("month"); // YYYY-MM

  // If specific date requested, return detailed events for that day
  if (dateStr) {
    const start = new Date(`${dateStr}T00:00:00.000Z`);
    const end = new Date(`${dateStr}T23:59:59.999Z`);

    const [doses, vitals, logs, checkIns, symptoms, records] = await Promise.all([
      prisma.medicationDose.findMany({
        where: { userId: user.id, scheduledAt: { gte: start, lte: end } },
        include: { medication: true },
        orderBy: { scheduledAt: "asc" },
      }),
      prisma.vitalReading.findMany({
        where: { userId: user.id, takenAt: { gte: start, lte: end } },
        orderBy: { takenAt: "asc" },
      }),
      prisma.healthLog.findMany({
        where: { userId: user.id, startTime: { gte: start, lte: end } },
        orderBy: { startTime: "asc" },
      }),
      prisma.dailyCheckIn.findFirst({
        where: { userId: user.id, date: { gte: start, lte: end } },
      }),
      prisma.sideEffect.findMany({
        where: { userId: user.id, createdAt: { gte: start, lte: end } },
        include: { medication: true },
      }),
      prisma.medicalRecord.findMany({
        where: { userId: user.id, date: { gte: start, lte: end } },
      }),
    ]);

    return NextResponse.json({
      ok: true,
      date: dateStr,
      events: {
        doses,
        vitals,
        logs,
        checkIn: checkIns,
        symptoms,
        records,
      },
    });
  }

  // Otherwise return month summary overview
  const targetMonth = monthStr || new Date().toISOString().slice(0, 7);
  const [year, month] = targetMonth.split("-").map(Number);
  const startOfMonth = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0));
  const endOfMonth = new Date(Date.UTC(year, month, 0, 23, 59, 59));

  const [doses, vitals, logs, checkIns] = await Promise.all([
    prisma.medicationDose.findMany({
      where: { userId: user.id, scheduledAt: { gte: startOfMonth, lte: endOfMonth } },
      select: { scheduledAt: true, status: true },
    }),
    prisma.vitalReading.findMany({
      where: { userId: user.id, takenAt: { gte: startOfMonth, lte: endOfMonth } },
      select: { takenAt: true, type: true },
    }),
    prisma.healthLog.findMany({
      where: { userId: user.id, startTime: { gte: startOfMonth, lte: endOfMonth } },
      select: { startTime: true, type: true },
    }),
    prisma.dailyCheckIn.findMany({
      where: { userId: user.id, date: { gte: startOfMonth, lte: endOfMonth } },
      select: { date: true, completed: true },
    }),
  ]);

  const summary: Record<string, { doses: number; vitals: number; logs: number; checkIn: boolean }> = {};

  for (const d of doses) {
    const key = d.scheduledAt.toISOString().slice(0, 10);
    if (!summary[key]) summary[key] = { doses: 0, vitals: 0, logs: 0, checkIn: false };
    summary[key].doses++;
  }

  for (const v of vitals) {
    const key = v.takenAt.toISOString().slice(0, 10);
    if (!summary[key]) summary[key] = { doses: 0, vitals: 0, logs: 0, checkIn: false };
    summary[key].vitals++;
  }

  for (const l of logs) {
    const key = l.startTime.toISOString().slice(0, 10);
    if (!summary[key]) summary[key] = { doses: 0, vitals: 0, logs: 0, checkIn: false };
    summary[key].logs++;
  }

  for (const c of checkIns) {
    const key = c.date.toISOString().slice(0, 10);
    if (!summary[key]) summary[key] = { doses: 0, vitals: 0, logs: 0, checkIn: false };
    summary[key].checkIn = c.completed;
  }

  return NextResponse.json({ ok: true, month: targetMonth, summary });
}
