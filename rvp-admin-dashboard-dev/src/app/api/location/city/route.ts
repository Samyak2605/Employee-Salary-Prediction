import { getCities } from "@/data-access/locations";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const result = await getCities();
    return NextResponse.json({ data: result, success: true });
  } catch (error) {
    console.error("Error fetching cities:", error);
    return NextResponse.json(
      { error: "Failed to fetch cities", success: false },
      { status: 500 },
    );
  }
}
