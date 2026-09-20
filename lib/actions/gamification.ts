"use server";

import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { POINT_VALUES, calculateNewLevel, BADGE_DEFINITIONS } from "@/lib/rules/domains/gamification";

export async function awardGamificationPoints(actionType: string) {
  const user = await requireUser();
  const addedPoints = POINT_VALUES[actionType] ?? 5;

  const current = await prisma.gamificationProfile.upsert({
    where: { userId: user.id },
    create: {
      userId: user.id,
      points: addedPoints,
      level: 1,
      streak: 1,
    },
    update: {
      points: { increment: addedPoints },
    },
  });

  const newLevel = calculateNewLevel(current.points);
  if (newLevel !== current.level) {
    await prisma.gamificationProfile.update({
      where: { userId: user.id },
      data: { level: newLevel },
    });
  }

  // Evaluate badge unlocks asynchronously
  await checkAndAwardBadges(user.id, current.streak);

  return { points: current.points, level: newLevel };
}

export async function checkAndAwardBadges(userId: string, currentStreak: number) {
  try {
    const earned = await prisma.userBadge.findMany({
      where: { userId },
      select: { badgeCode: true },
    });
    const earnedCodes = new Set(earned.map((b) => b.badgeCode));

    const toAward: string[] = [];

    // 1. HEALTH_PIONEER: Onboarding complete
    if (!earnedCodes.has("HEALTH_PIONEER")) {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: { profile: true },
      });
      if (user?.onboardingComplete || user?.profile) {
        toAward.push("HEALTH_PIONEER");
      }
    }

    // 2. CHECKIN_STREAK_7: 7+ days streak
    if (!earnedCodes.has("CHECKIN_STREAK_7")) {
      const checkinCount = await prisma.dailyCheckIn.count({
        where: { userId, completed: true },
      });
      if (checkinCount >= 7 || currentStreak >= 7) {
        toAward.push("CHECKIN_STREAK_7");
      }
    }

    // 3. MED_BRONZE: 7 taken doses
    if (!earnedCodes.has("MED_BRONZE")) {
      const takenDoses = await prisma.medicationDose.count({
        where: { userId, status: "taken" },
      });
      if (takenDoses >= 7) {
        toAward.push("MED_BRONZE");
      }
    }

    // 4. HYDRATION_HERO: 7 water logs
    if (!earnedCodes.has("HYDRATION_HERO")) {
      const waterLogs = await prisma.healthLog.count({
        where: { userId, type: "water" },
      });
      if (waterLogs >= 7) {
        toAward.push("HYDRATION_HERO");
      }
    }

    for (const code of toAward) {
      const def = BADGE_DEFINITIONS.find((b) => b.code === code);
      await prisma.userBadge.upsert({
        where: { userId_badgeCode: { userId, badgeCode: code } },
        create: {
          userId,
          badgeCode: code,
          name: def?.name || code,
        },
        update: {},
      });
    }
  } catch (err) {
    console.error("Error evaluating badges:", err);
  }
}

export async function getUserGamificationData() {
  const user = await requireUser();
  const profile = await prisma.gamificationProfile.findUnique({
    where: { userId: user.id },
  });

  const earnedBadges = await prisma.userBadge.findMany({
    where: { userId: user.id },
  });

  return {
    profile: profile ?? { points: 0, level: 1, streak: 0 },
    badges: BADGE_DEFINITIONS.map((def) => ({
      ...def,
      isEarned: earnedBadges.some((b) => b.badgeCode === def.code),
    })),
  };
}
