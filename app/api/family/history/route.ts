import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { audit } from "@/lib/audit";

export async function GET(_req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

  const history = await prisma.familyMedicalHistory.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ ok: true, history });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const { condition, relationship, notes } = body;

    if (!condition || !relationship) {
      return NextResponse.json({ ok: false, error: "Condition and relationship are required" }, { status: 400 });
    }

    const item = await prisma.familyMedicalHistory.create({
      data: {
        userId: user.id,
        condition: String(condition).trim(),
        relationship: String(relationship).trim(),
        notes: notes ? String(notes).trim() : null,
      },
    });

    await audit({
      userId: user.id,
      action: "FAMILY_HISTORY_CREATE",
      entity: "FamilyMedicalHistory",
      entityId: item.id,
      metadata: { condition, relationship },
    });

    return NextResponse.json({ ok: true, data: item }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}
