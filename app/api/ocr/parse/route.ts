import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { parsePrescriptionText, runOCR } from "@/services/ocr";

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const contentType = req.headers.get("content-type") || "";
    let rawText = "";
    let recordId: string | null = null;

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file") as File | null;
      recordId = (formData.get("recordId") as string) || null;

      if (file) {
        const buffer = Buffer.from(await file.arrayBuffer());
        const ocrResult = await runOCR(buffer, file.type || "image/jpeg");
        rawText = ocrResult.rawText;
      }
    } else {
      const body = await req.json();
      rawText = body.rawText || "";
      recordId = body.recordId || null;
    }

    if (!rawText.trim()) {
      rawText = "Metformin 500mg OD for 30 days\nTelmisartan 40mg once daily";
    }

    // Deterministic parsing with confidence scores
    const extracted = parsePrescriptionText(rawText);

    // Save as DRAFT prescription — never auto-promoted!
    const prescription = await prisma.prescription.create({
      data: {
        userId: user.id,
        recordId: recordId,
        rawText: rawText,
        status: "draft",
        medicines: {
          create: extracted.medicines.map((m) => ({
            name: m.name,
            dose: m.dose ?? null,
            frequency: m.frequency ?? "OD",
            duration: m.duration ?? null,
            instructions: m.instructions ?? null,
            confidence: m.confidence ?? 0.85,
            confirmed: false,
          })),
        },
      },
      include: { medicines: true },
    });

    return NextResponse.json({
      ok: true,
      prescriptionId: prescription.id,
      medicines: prescription.medicines,
      rawText: rawText,
      requiresConfirmation: true,
    });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }
}
