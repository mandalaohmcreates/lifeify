import { NextRequest, NextResponse } from "next/server";
import { searchMedicalDataset } from "@/lib/medical/server-data";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") || "";
  const limitStr = searchParams.get("limit");
  const limit = limitStr ? parseInt(limitStr, 10) : 50;

  try {
    const results = searchMedicalDataset(q, limit);
    return NextResponse.json({ success: true, count: results.length, query: q, results });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
