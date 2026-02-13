import {
  getActiveVacationsToday,
  getFarmVisits,
  getMilkTestRequests,
  getTodaysDeliveries,
  getTotalSummary,
  getVacationHistory,
} from "@/data-access/dashboard";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const action = searchParams.get("action");

  try {
    switch (action) {
      case "deliveries": {
        const from = searchParams.get("from");
        const to = searchParams.get("to");

        const params = {
          ...(from && { from: new Date(from) }),
          ...(to && { to: new Date(to) }),
        };
        const data = await getTodaysDeliveries(params);
        return NextResponse.json({ data });
      }

      case "summary": {
        const from = searchParams.get("from");
        const to = searchParams.get("to");
        
        const params = {
          ...(from && { from: new Date(`${from}T00:00:00.000Z`) }),
          ...(to && { to: new Date(`${to}T23:59:59.999Z`) }),
        };
        
        const data = await getTotalSummary(params);
        return NextResponse.json({ data });
      }

      case "farm_visit": {
        const data = await getFarmVisits();
        return NextResponse.json({ data });
      }

      case "milk_test": {
        const data = await getMilkTestRequests();
        return NextResponse.json({ data });
      }

      case "vacation_history": {
        const data = await getVacationHistory();
        return NextResponse.json({ data });
      }

      case "active_vacations": {
        const data = await getActiveVacationsToday();
        return NextResponse.json({ data });
      }

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
  } catch (error) {
    console.error("Error fetching dashboard statistics:", error);
    return NextResponse.json(
      { error: "Failed to fetch dashboard statistics", success: false },
      { status: 500 },
    );
  }
}
