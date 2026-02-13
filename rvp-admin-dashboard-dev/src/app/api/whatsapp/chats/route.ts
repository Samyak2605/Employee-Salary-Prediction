import { getWhatsAppChatList } from "@/data-access/messages";
import { NextResponse } from "next/server";

export async function GET(_req: Request) {
  const { searchParams } = new URL(_req.url);

  const limit = Number(searchParams.get("limit") ?? 20);
  const page = Number(searchParams.get("page") ?? 1);

  try {
    const result = await getWhatsAppChatList(limit, page);
    return NextResponse.json({ data: result, success: true });
  } catch (error) {
    console.error("Error fetching whatsapp chat list:", error);
    return NextResponse.json(
      { error: "Failed to fetch whatsapp chat list", success: false },
      { status: 500 },
    );
  }
}
