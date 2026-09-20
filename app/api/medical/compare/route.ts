import { NextRequest, NextResponse } from "next/server";
import { compareTwoDiseases } from "@/lib/medical/server-data";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const a = searchParams.get("a");
  const b = searchParams.get("b");

  if (!a || !b) {
    return NextResponse.json({ success: false, error: "Missing parameters 'a' and 'b'" }, { status: 400 });
  }

  try {
    const result = compareTwoDiseases(a, b);
    if (!result) {
      return NextResponse.json({ success: false, error: "One or both diseases not found in dataset." }, { status: 404 });
    }
    return NextResponse.json({ success: true, comparison: result });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
