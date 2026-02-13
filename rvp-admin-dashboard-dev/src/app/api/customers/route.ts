import { NextRequest, NextResponse } from "next/server";
import { getCustomers } from "@/data-access/customers";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);

  const limit = Number(searchParams.get("limit") ?? 20);
  const page = Number(searchParams.get("page") ?? 1);

  const search = searchParams.get("search");

  const onboardFromParam = searchParams.get("onboard_from");
  const onboardToParam = searchParams.get("onboard_to");

  const onboardFrom = onboardFromParam ? new Date(onboardFromParam) : null;
  const onboardTo = onboardToParam ? new Date(onboardToParam) : null;

  const statusParam = searchParams.get("status");
  const status = statusParam !== null ? Number(statusParam) : null;

  const sortBy = searchParams.get("sort_by") as
    | "id"
    | "name"
    | "status"
    | "onboardingDate";
  const sort = searchParams.get("sort") as "asc" | "desc";

  const params = {
    limit,
    page,
    search,
    ...(sortBy && { sortBy }),
    ...(sort && { sort }),
    status,
    onboardFrom,
    onboardTo,
  };

  try {
    const categories = await getCustomers(params);
    return NextResponse.json({ data: categories, success: true });
  } catch (error) {
    console.error("Error fetching customer data:", error);
    return NextResponse.json(
      { error: "Failed to fetch customer data", success: false },
      { status: 500 },
    );
  }
}
