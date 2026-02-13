import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { blogs } from "@/db/schema/blogs/blog";
import { eq } from "drizzle-orm";

// Make sure params is properly awaited in Next.js 15+
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    // Await params if it's a Promise (Next.js 15+)
    const params = await Promise.resolve(context.params);
    const blogId = parseInt(params.id);

    console.log("Fetching blog with ID:", blogId); // Debug log

    if (isNaN(blogId)) {
      return NextResponse.json(
        { success: false, message: "Invalid blog ID" },
        { status: 400 }
      );
    }

    const db = await getDb();
    
    // Use select instead of query
    const result = await db
      .select()
      .from(blogs)
      .where(eq(blogs.id, blogId))
      .limit(1);

    console.log("Blog query result:", result); // Debug log

    if (!result || result.length === 0) {
      return NextResponse.json(
        { success: false, message: "Blog not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: result[0],
    });
  } catch (error) {
    console.error("Error fetching blog:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch blog", error: String(error) },
      { status: 500 }
    );
  }
}