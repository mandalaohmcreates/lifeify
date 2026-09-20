import { NextRequest, NextResponse } from "next/server";
import { getExerciseDbGifUrl } from "@/lib/fitness/exercise-db-mapper";
import { getFreeDbImageUrls } from "@/lib/fitness/free-db-mapper";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const exerciseId = searchParams.get("exerciseId") || "";
    const name = searchParams.get("name") || "";
    let url = searchParams.get("url");

    if (!url && exerciseId) {
      url = getExerciseDbGifUrl(exerciseId, name);
    }

    if (!url) {
      url = "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Bench_Press_-_Medium_Grip/0.jpg";
    }

    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "image/gif,image/webp,image/apng,image/*,*/*;q=0.8",
      },
      next: { revalidate: 86400 },
    });

    if (!res.ok) {
      // Fallback to FreeDB image
      const fallbackUrl = getFreeDbImageUrls(exerciseId, name).start;
      const fbRes = await fetch(fallbackUrl);
      if (!fbRes.ok) {
        return NextResponse.json({ error: "Media unavailable" }, { status: 404 });
      }
      const fbBuffer = await fbRes.arrayBuffer();
      return new NextResponse(fbBuffer, {
        status: 200,
        headers: {
          "Content-Type": fbRes.headers.get("content-type") || "image/jpeg",
          "Cache-Control": "public, max-age=86400, s-maxage=86400",
          "Access-Control-Allow-Origin": "*",
        },
      });
    }

    const buffer = await res.arrayBuffer();
    const contentType = res.headers.get("content-type") || (url.endsWith(".gif") ? "image/gif" : "image/jpeg");

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=86400, s-maxage=86400",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to proxy media" }, { status: 500 });
  }
}
