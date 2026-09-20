import { NextRequest, NextResponse } from "next/server";
import { findKnowledgePath } from "@/lib/medical/server-data";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const start = searchParams.get("start");
  const end = searchParams.get("end");

  if (!start || !end) {
    return NextResponse.json({ success: false, error: "Missing 'start' and 'end' query parameters." }, { status: 400 });
  }

  try {
    const result = findKnowledgePath(start, end);
    return NextResponse.json({ success: true, result });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
