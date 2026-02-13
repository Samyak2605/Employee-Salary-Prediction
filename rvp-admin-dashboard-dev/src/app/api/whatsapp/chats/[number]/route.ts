import { getWhatsappChat } from "@/data-access/messages";
import { NextResponse } from "next/server";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ number: string }> },
) {
  const { number } = await params;
  const { searchParams } = new URL(req.url);

  const limit = Number(searchParams.get("limit") ?? 20);
  const page = Number(searchParams.get("page") ?? 1);

  try {
    const result = await getWhatsappChat(number, limit, page);
    return NextResponse.json({ data: result, success: true });
  } catch (error) {
    console.error("Error fetching whatsapp chat:", error);
    return NextResponse.json(
      { error: "Failed to fetch whatsapp chat", success: false },
      { status: 500 },
    );
  }
}
