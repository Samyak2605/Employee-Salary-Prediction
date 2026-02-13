import { getAllRiders } from "@/data-access/delivery-locations";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const result = await getAllRiders();
    return NextResponse.json({ data: result, success: true });
  } catch (error) {
    console.error("Error fetching riders:", error);
    return NextResponse.json(
      { error: "Failed to fetch riders", success: false },
      { status: 500 },
    );
  }
}
