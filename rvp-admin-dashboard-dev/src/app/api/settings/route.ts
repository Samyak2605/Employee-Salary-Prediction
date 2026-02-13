import { getSettings } from "@/data-access/settings";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const result = await getSettings();
    return NextResponse.json({ data: result, success: true });
  } catch (error) {
    console.error("Error fetching settings:", error);
    return NextResponse.json(
      { error: "Failed to fetch settings", success: false },
      { status: 500 },
    );
  }
}
