import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CalendarClient } from "./calendar-client";

export const metadata = {
  title: "Health Calendar | LIFEIFY Personal Health OS",
  description: "Monthly view of medications, vitals, daily check-ins, and health activity.",
};

export default async function CalendarPage() {
  const user = await requireUser();

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const startOfMonth = new Date(Date.UTC(year, month, 1, 0, 0, 0));
  const endOfMonth = new Date(Date.UTC(year, month + 1, 0, 23, 59, 59));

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

  const currentMonthStr = `${year}-${String(month + 1).padStart(2, "0")}`;

  return <CalendarClient initialMonth={currentMonthStr} initialSummary={summary} />;
}
