import { getChildCategories } from "@/data-access/categories";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const categories = await getChildCategories();
    return NextResponse.json({ data: categories, success: true });
  } catch (error) {
    console.error("Error fetching child categories:", error);
    return NextResponse.json(
      { error: "Failed to fetch child categories", success: false },
      { status: 500 },
    );
  }
}
