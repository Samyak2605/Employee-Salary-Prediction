import { fetchWhatsAppTemplates } from "@/data-access/messages";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const result = await fetchWhatsAppTemplates();
    
    if (!result.success) {
      return NextResponse.json(
        { error: result.error || "Failed to fetch templates", success: false },
        { status: 500 },
      );
    }

    return NextResponse.json({
      data: result.templates || [],
      success: true,
    });
  } catch (error) {
    console.error("Error fetching WhatsApp templates:", error);
    const errorMessage =
      error instanceof Error ? error.message : "Failed to fetch templates";
    return NextResponse.json(
      { error: errorMessage, success: false },
      { status: 500 },
    );
  }
}

