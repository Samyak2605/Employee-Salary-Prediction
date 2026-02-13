import { getHeroBanners } from "@/data-access/hero-banner";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const result = await getHeroBanners();
    return NextResponse.json({ data: result, success: true });
  } catch (error) {
    console.error("Error fetching banners:", error);
    const errorMessage = error instanceof Error ? error.message : "Failed to fetch banners";
    return NextResponse.json(
      { error: errorMessage, success: false },
      { status: 403 },
    );
  }
}
