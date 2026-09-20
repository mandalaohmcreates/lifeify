import { NextResponse } from "next/server";
import { ExerciseService } from "@/services/fitness/ExerciseService";

export async function GET() {
  const equipment = ExerciseService.getEquipmentTaxonomy();
  return NextResponse.json({ success: true, count: Object.keys(equipment).length, equipment });
}