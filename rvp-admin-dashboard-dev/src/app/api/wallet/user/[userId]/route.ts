import { getUserWalletDetails } from "@/data-access/wallet";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  const { userId } = await params;
  const userIdNum = Number(userId);

  if (isNaN(userIdNum) || userIdNum <= 0) {
    return NextResponse.json(
      { error: "Invalid user ID", success: false },
      { status: 400 }
    );
  }

  const { searchParams } = new URL(req.url);
  const limit = Number(searchParams.get("limit") ?? 10);
  const page = Number(searchParams.get("page") ?? 1);

  try {
    const result = await getUserWalletDetails({
      userId: userIdNum,
      limit,
      page,
    });

    return NextResponse.json({ data: result, success: true });
  } catch (error) {
    console.error("Error fetching user wallet details:", error);
    const errorMessage =
      error instanceof Error ? error.message : "Failed to fetch user wallet details";

    if (errorMessage.includes("permission")) {
      return NextResponse.json(
        { error: errorMessage, success: false },
        { status: 403 }
      );
    }

    if (errorMessage.includes("not found")) {
      return NextResponse.json(
        { error: errorMessage, success: false },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { error: errorMessage, success: false },
      { status: 500 }
    );
  }
}

