import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const user = await requireUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const devices = await prisma.device.findMany({
      where: { userId: user.id },
      orderBy: { lastActiveAt: "desc" },
    });

    return NextResponse.json({ devices });
  } catch {
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { deviceId, platform = "WEB", deviceName, deviceModel, osVersion, appVersion, pushToken } = body;

    let device;
    if (deviceId) {
      device = await prisma.device.upsert({
        where: { id: deviceId },
        update: {
          platform,
          deviceName: deviceName || "Lifeify Client",
          deviceModel,
          osVersion,
          appVersion,
          pushToken,
          lastActiveAt: new Date(),
        },
        create: {
          id: deviceId,
          userId: user.id,
          platform,
          deviceName: deviceName || "Lifeify Client",
          deviceModel,
          osVersion,
          appVersion,
          pushToken,
          lastActiveAt: new Date(),
        },
      });
    } else {
      device = await prisma.device.create({
        data: {
          userId: user.id,
          platform,
          deviceName: deviceName || "Lifeify Client",
          deviceModel,
          osVersion,
          appVersion,
          pushToken,
          lastActiveAt: new Date(),
        },
      });
    }

    return NextResponse.json({ ok: true, device });
  } catch {
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const user = await requireUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const deviceId = searchParams.get("id");

    if (!deviceId) {
      return NextResponse.json({ error: "Device ID required" }, { status: 400 });
    }

    await prisma.device.deleteMany({
      where: { id: deviceId, userId: user.id },
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
