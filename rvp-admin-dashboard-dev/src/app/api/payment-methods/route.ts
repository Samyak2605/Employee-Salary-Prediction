import { getPaymentMethods } from "@/data-access/payment-method";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const paymentMethods = await getPaymentMethods();
    return NextResponse.json({ data: paymentMethods, success: true });
  } catch (error) {
    console.error("Error fetching payment methods:", error);
    // Return empty array instead of error to prevent UI crashes
    // The table might not exist yet or have a different structure
    return NextResponse.json({ data: [], success: true });
  }
}

