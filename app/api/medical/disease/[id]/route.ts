import { NextRequest, NextResponse } from "next/server";
import { getDiseaseById } from "@/lib/medical/server-data";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const decodedId = decodeURIComponent(id);
    const disease = getDiseaseById(decodedId);
    if (!disease) {
      return NextResponse.json({ success: false, error: "Disease not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, disease });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
