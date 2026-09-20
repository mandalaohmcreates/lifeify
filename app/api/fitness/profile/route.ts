import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const profile = await prisma.fitnessProfile.findUnique({
      where: { userId: user.id },
    });

    return NextResponse.json({ success: true, profile });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const {
      primaryGoal = "Muscle Gain",
      secondaryGoal = "Strength",
      fitnessLevel = "Intermediate",
      availableDays = 4,
      availableMinutes = 45,
      equipment = ["dumbbells", "barbell", "bench"],
      preferredTypes = ["hypertrophy"],
      dislikedTypes = [],
      limitations = [],
    } = body;

    const profile = await prisma.fitnessProfile.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        primaryGoal,
        secondaryGoal,
        fitnessLevel,
        availableDays: Number(availableDays),
        availableMinutes: Number(availableMinutes),
        equipment: JSON.stringify(equipment),
        preferredTypes: JSON.stringify(preferredTypes),
        dislikedTypes: JSON.stringify(dislikedTypes),
        limitations: JSON.stringify(limitations),
      },
      update: {
        primaryGoal,
        secondaryGoal,
        fitnessLevel,
        availableDays: Number(availableDays),
        availableMinutes: Number(availableMinutes),
        equipment: JSON.stringify(equipment),
        preferredTypes: JSON.stringify(preferredTypes),
        dislikedTypes: JSON.stringify(dislikedTypes),
        limitations: JSON.stringify(limitations),
      },
    });

    // Also sync onboarding flag on User
    await prisma.user.update({
      where: { id: user.id },
      data: { onboardingComplete: true },
    });

    return NextResponse.json({ success: true, profile });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
