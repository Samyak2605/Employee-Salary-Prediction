import { getSubCategories } from "@/data-access/categories";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const categories = await getSubCategories();
    return NextResponse.json({ data: categories, success: true });
  } catch (error) {
    console.error("Error fetching sub categories:", error);
    return NextResponse.json(
      { error: "Failed to fetch sub categories", success: false },
      { status: 500 },
    );
  }
}
