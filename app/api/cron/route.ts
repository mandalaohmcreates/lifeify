import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();
  const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000);
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
  const threeDaysAhead = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);

  let processedUsers = 0;
  let notificationsCreated = 0;

  try {
    const activeUsers = await prisma.user.findMany({
      where: { status: "ACTIVE" },
      select: { id: true },
    });

    for (const user of activeUsers) {
      processedUsers++;

      // 1. Check for missed medication doses
      const overdueDoses = await prisma.medicationDose.findMany({
        where: {
          userId: user.id,
          status: "scheduled",
          scheduledAt: { lt: twoHoursAgo, gte: todayStart },
        },
        include: { medication: true },
      });

      for (const dose of overdueDoses) {
        await prisma.medicationDose.update({
          where: { id: dose.id },
          data: { status: "missed" },
        });

        await prisma.notification.create({
          data: {
            userId: user.id,
            type: "MISSED_DOSE",
            title: `Missed Dose: ${dose.medication?.name || "Medication"}`,
            body: `A scheduled dose for ${dose.medication?.name} at ${dose.scheduledAt.toLocaleTimeString()} was marked as missed.`,
            severity: "WARNING",
          },
        });
        notificationsCreated++;
      }

      // 2. Check low medication stock
      const stocks = await prisma.medicationStock.findMany({
        where: {
          userId: user.id,
          remainingQty: { lte: 5 },
        },
        include: { medication: true },
      });

      for (const stock of stocks) {
        const existingNotifToday = await prisma.notification.findFirst({
          where: {
            userId: user.id,
            type: "LOW_STOCK",
            createdAt: { gte: todayStart },
            data: { contains: stock.medicationId },
          },
        });

        if (!existingNotifToday) {
          await prisma.notification.create({
            data: {
              userId: user.id,
              type: "LOW_STOCK",
              title: `Low Medicine Stock: ${stock.medication?.name}`,
              body: `Only ${stock.remainingQty} ${stock.unit} remaining. Consider ordering a refill soon.`,
              severity: "INFO",
              data: JSON.stringify({ medicationId: stock.medicationId }),
            },
          });
          notificationsCreated++;
        }
      }

      // 3. Check upcoming follow-ups
      const upcomingFollowUps = await prisma.followUp.findMany({
        where: {
          userId: user.id,
          status: "PENDING",
          dueDate: { gte: now, lte: threeDaysAhead },
        },
      });

      for (const fu of upcomingFollowUps) {
        const existingFollowupNotif = await prisma.notification.findFirst({
          where: {
            userId: user.id,
            type: "FOLLOWUP_REMINDER",
            createdAt: { gte: todayStart },
            data: { contains: fu.id },
          },
        });

        if (!existingFollowupNotif) {
          await prisma.notification.create({
            data: {
              userId: user.id,
              type: "FOLLOWUP_REMINDER",
              title: `Upcoming Clinical Follow-Up`,
              body: `You have a scheduled clinical follow-up due on ${fu.dueDate.toLocaleDateString()}.${fu.doctorName ? ` (Dr. ${fu.doctorName})` : ""}`,
              severity: "INFO",
              data: JSON.stringify({ followUpId: fu.id }),
            },
          });
          notificationsCreated++;
        }
      }
    }

    return NextResponse.json({
      ok: true,
      processedUsers,
      notificationsCreated,
      timestamp: now.toISOString(),
    });
  } catch (err: any) {
    console.error("Cron execution error:", err);
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}
