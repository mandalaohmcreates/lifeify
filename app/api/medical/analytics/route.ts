import { NextResponse } from "next/server";
import { getAnalyticsSummary, getValidationReport } from "@/lib/medical/server-data";

export async function GET() {
  try {
    const analytics = getAnalyticsSummary();
    const validation = getValidationReport();
    return NextResponse.json({ success: true, analytics, validation });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
