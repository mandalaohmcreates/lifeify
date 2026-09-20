import { NextRequest, NextResponse } from "next/server";
import { inferDiseasesFromSymptoms } from "@/lib/medical/inference-engine";
import type { SymptomInferenceInput } from "@/lib/medical/types";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as SymptomInferenceInput;

    if (!body.symptoms || !Array.isArray(body.symptoms) || body.symptoms.length === 0) {
      return NextResponse.json(
        {
          ok: false,
          error: "Missing or empty 'symptoms' array. Please provide at least 1 symptom.",
        },
        { status: 400 }
      );
    }

    const result = inferDiseasesFromSymptoms({
      symptoms: body.symptoms,
      severity: body.severity,
      durationDays: body.durationDays,
      age: body.age,
      vitals: body.vitals,
      limit: body.limit || 10,
    });

    return NextResponse.json({
      ok: true,
      data: result,
    });
  } catch (error: any) {
    console.error("Error running symptom inference engine:", error);
    return NextResponse.json(
      {
        ok: false,
        error: error.message || "Internal server error during symptom inference",
      },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const symptomsParam = searchParams.get("symptoms") || searchParams.get("q") || "";
    const severityParam = searchParams.get("severity");
    const limitParam = searchParams.get("limit");

    if (!symptomsParam.trim()) {
      return NextResponse.json(
        {
          ok: false,
          error: "Missing 'symptoms' query parameter. Example: ?symptoms=fever,cough,fatigue",
        },
        { status: 400 }
      );
    }

    const symptomsList = symptomsParam
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const result = inferDiseasesFromSymptoms({
      symptoms: symptomsList,
      severity: severityParam ? parseInt(severityParam, 10) : undefined,
      limit: limitParam ? parseInt(limitParam, 10) : 10,
    });

    return NextResponse.json({
      ok: true,
      data: result,
    });
  } catch (error: any) {
    console.error("Error in GET /api/medical/infer:", error);
    return NextResponse.json(
      {
        ok: false,
        error: error.message || "Internal server error during symptom inference",
      },
      { status: 500 }
    );
  }
}
