import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const user = await requireUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const profile = await prisma.fitnessProfile.findUnique({ where: { userId: user.id } });
    return NextResponse.json({ profile });
  } catch {
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const body = await req.json();
    const profile = await prisma.fitnessProfile.upsert({
      where: { userId: user.id },
      update: {
        primaryGoal: body.primaryGoal,
        secondaryGoal: body.secondaryGoal || null,
        fitnessLevel: body.fitnessLevel,
        availableDays: body.availableDays || 3,
        availableMinutes: body.availableMinutes || 30,
        equipment: JSON.stringify(body.equipment || []),
        preferredTypes: JSON.stringify(body.preferredTypes || []),
        dislikedTypes: JSON.stringify(body.dislikedTypes || []),
        limitations: body.limitations ? JSON.stringify(body.limitations) : null,
      },
      create: {
        userId: user.id,
        primaryGoal: body.primaryGoal,
        secondaryGoal: body.secondaryGoal || null,
        fitnessLevel: body.fitnessLevel,
        availableDays: body.availableDays || 3,
        availableMinutes: body.availableMinutes || 30,
        equipment: JSON.stringify(body.equipment || []),
        preferredTypes: JSON.stringify(body.preferredTypes || []),
        dislikedTypes: JSON.stringify(body.dislikedTypes || []),
        limitations: body.limitations ? JSON.stringify(body.limitations) : null,
      },
    });
    return NextResponse.json({ profile });
  } catch {
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
