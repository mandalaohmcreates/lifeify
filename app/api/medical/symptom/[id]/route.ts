import { NextRequest, NextResponse } from "next/server";
import { getSymptomById } from "@/lib/medical/server-data";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const decodedId = decodeURIComponent(id);
    const symptom = getSymptomById(decodedId);
    if (!symptom) {
      return NextResponse.json({ success: false, error: "Symptom not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, symptom });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
