import { getSuperCategories } from "@/data-access/categories";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const categories = await getSuperCategories();
    return NextResponse.json({ data: categories, success: true });
  } catch (error) {
    console.error("Error fetching super categories:", error);
    return NextResponse.json(
      { error: "Failed to fetch super categories", success: false },
      { status: 500 },
    );
  }
}
