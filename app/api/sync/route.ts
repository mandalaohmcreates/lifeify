import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export interface SyncActionPayload {
  id: string;
  type: "LOG_FOOD" | "LOG_WORKOUT" | "LOG_WATER" | "LOG_WEIGHT" | "UPDATE_PROFILE";
  payload: Record<string, any>;
  clientTimestamp: number;
  sourceDevice: "WEB" | "ANDROID" | "IOS";
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const {
      lastSyncTimestamp = 0,
      sourceDevice = "WEB",
      pendingActions = [] as SyncActionPayload[],
    } = body;

    const processedActionIds: string[] = [];

    // 1. Process incoming client offline actions
    for (const action of pendingActions) {
      try {
        if (action.type === "LOG_FOOD") {
          const { foodName, portion = 1, calories, protein, carbs, fat } = action.payload;
          const log = await prisma.foodLog.create({
            data: {
              userId: user.id,
              foodName,
              portion,
              calories: Math.round(calories),
              protein: Number(protein || 0),
              carbs: Number(carbs || 0),
              fat: Number(fat || 0),
              loggedAt: new Date(action.clientTimestamp),
            },
          });

          await prisma.syncEvent.create({
            data: {
              userId: user.id,
              entityType: "FOOD_LOG",
              entityId: log.id,
              action: "CREATE",
              payloadJson: JSON.stringify(log),
              sourceDevice,
              clientTime: new Date(action.clientTimestamp),
            },
          });

          processedActionIds.push(action.id);
        } else if (action.type === "LOG_WATER") {
          const { amountMl } = action.payload;
          const water = await prisma.waterLog.create({
            data: {
              userId: user.id,
              amountMl: Number(amountMl || 250),
              loggedAt: new Date(action.clientTimestamp),
            },
          });

          await prisma.syncEvent.create({
            data: {
              userId: user.id,
              entityType: "WATER_LOG",
              entityId: water.id,
              action: "CREATE",
              payloadJson: JSON.stringify(water),
              sourceDevice,
              clientTime: new Date(action.clientTimestamp),
            },
          });

          processedActionIds.push(action.id);
        } else if (action.type === "LOG_WEIGHT") {
          const { weightKg, waistCm, notes } = action.payload;
          const weight = await prisma.weightLog.create({
            data: {
              userId: user.id,
              weightKg: Number(weightKg),
              waistCm: waistCm ? Number(waistCm) : null,
              notes,
              loggedAt: new Date(action.clientTimestamp),
            },
          });

          await prisma.syncEvent.create({
            data: {
              userId: user.id,
              entityType: "WEIGHT_LOG",
              entityId: weight.id,
              action: "CREATE",
              payloadJson: JSON.stringify(weight),
              sourceDevice,
              clientTime: new Date(action.clientTimestamp),
            },
          });

          processedActionIds.push(action.id);
        } else if (action.type === "LOG_WORKOUT") {
          const { workoutTitle, durationMin, caloriesBurned, trainingStrain, rpe } = action.payload;
          const session = await prisma.workoutSession.create({
            data: {
              userId: user.id,
              title: workoutTitle || "Master Workout",
              startTime: new Date(action.clientTimestamp - durationMin * 60000),
              endTime: new Date(action.clientTimestamp),
              durationMinutes: Number(durationMin),
              trainingLoad: Number(trainingStrain || 50),
              rpe: rpe ? Number(rpe) : null,
              notes: workoutTitle,
            },
          });

          if (rpe) {
            await prisma.workoutFeedback.create({
              data: {
                userId: user.id,
                workoutPlanId: session.id,
                rating: rpe <= 4 ? "TOO_EASY" : rpe <= 7 ? "GOOD" : "HARD",
                rpe: Number(rpe),
                loggedAt: new Date(action.clientTimestamp),
              },
            });
          }

          await prisma.syncEvent.create({
            data: {
              userId: user.id,
              entityType: "WORKOUT_SESSION",
              entityId: session.id,
              action: "CREATE",
              payloadJson: JSON.stringify(session),
              sourceDevice,
              clientTime: new Date(action.clientTimestamp),
            },
          });

          processedActionIds.push(action.id);
        }
      } catch (err) {
        console.error(`Error syncing action ${action.id}:`, err);
      }
    }

    // 2. Query server changes since lastSyncTimestamp
    const syncSinceDate = new Date(lastSyncTimestamp);
    const newServerEvents = await prisma.syncEvent.findMany({
      where: {
        userId: user.id,
        serverTime: { gt: syncSinceDate },
      },
      orderBy: { serverTime: "asc" },
    });

    const currentServerTimestamp = Date.now();

    return NextResponse.json({
      ok: true,
      processedActionIds,
      serverTimestamp: currentServerTimestamp,
      deltaEvents: newServerEvents,
    });
  } catch (e) {
    console.error("Sync API error:", e);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
