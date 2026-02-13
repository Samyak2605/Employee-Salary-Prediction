import { auth } from "@/auth";
import { NextResponse } from "next/server";

export async function POST(_request: Request) {
  try {
    const session = await auth();

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    return NextResponse.json({
      user: {
        userId: session.user.userId,
        username: session.user.username,
        email: session.user.email,
        role: session.user.role,
        permissions: session.user.permissions,
      },
    });
  } catch (error) {
    console.error("Session verification error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

