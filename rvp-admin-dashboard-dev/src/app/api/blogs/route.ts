import { getBlogs } from "@/data-access/blog";
import { SortingOrder } from "@/types/order";
import { BlogSortOptions } from "@/types/blog";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);

  const limit = Number(searchParams.get("limit")) || 10;
  const page = Number(searchParams.get("page")) || 1;

  const search = searchParams.get("search");

  const sortBy = (searchParams.get("sortBy") ?? "id") as BlogSortOptions;
  const sort = (searchParams.get("sort") ?? "desc") as SortingOrder;

  const publishedFrom = searchParams.get("publishedFrom");
  const publishedTo = searchParams.get("publishedTo");
  const modifiedFrom = searchParams.get("modifiedFrom");
  const modifiedTo = searchParams.get("modifiedTo");

  try {
    const result = await getBlogs({
      limit,
      page,
      search: search || null,
      sortBy,
      sort,
      publishedFrom: publishedFrom || null,
      publishedTo: publishedTo || null,
      modifiedFrom: modifiedFrom || null,
      modifiedTo: modifiedTo || null,
    });

    return NextResponse.json({ data: result, success: true });
  } catch (error) {
    console.error("Error fetching blogs:", error);
    return NextResponse.json(
      { error: "Failed to fetch blogs", success: false },
      { status: 500 },
    );
  }
}
