export type PaymentMethod = {
  id: number;
  title: string;
  img?: string | null;
  attributes?: string | null;
  status?: number | null;
  subtitle?: string | null;
  p_show?: number | null;
};

export async function fetchPaymentMethods(): Promise<PaymentMethod[]> {
  try {
    const res = await fetch("/api/payment-methods", {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      console.error("Failed to fetch payment methods:", errorData);
      // Return empty array instead of throwing to prevent UI crashes
      return [];
    }

    const result = await res.json();
    
    if (!result.success || !result.data) {
      return [];
    }

    return result.data;
  } catch (error) {
    console.error("Error fetching payment methods:", error);
    // Return empty array instead of throwing to prevent UI crashes
    return [];
  }
}

