import { getSingleCustomeDetails } from "@/data-access/customers";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  try {
    const categories = await getSingleCustomeDetails(Number(id));
    return NextResponse.json({ data: categories, success: true });
  } catch (error) {
    console.error("Error fetching customer:", error);
    return NextResponse.json(
      { error: "Failed to fetch customer", success: false },
      { status: 500 },
    );
  }
}
