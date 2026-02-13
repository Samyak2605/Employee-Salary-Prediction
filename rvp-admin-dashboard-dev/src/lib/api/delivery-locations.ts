export async function fetchDeliveryLocations(
  status: "pending_review" | "confirmed",
) {
  try {
    const res = await fetch(`/api/delivery-locations?status=${status}`);
    if (!res.ok) throw new Error("Failed to fetch delivery locations");

    const result = await res.json();

    return (result.data || []).map((loc: any) => ({
      id: String(loc.id),
      name: loc.aptName,
      address: `${loc.city}, ${loc.pincode}`,
      city: loc.city,
      pincode: loc.pincode,
      verified: loc.status === "confirmed",
      assignedSuppliers: [], //  ensures no undefined
      supplierCount: loc.supplierCount ?? 0,
    }));
  } catch (err) {
    console.error(" fetchDeliveryLocations error:", err);
    return [];
  }
}

export async function fetchSuppliersByLocation(locationId: number) {
  try {
    const res = await fetch(`/api/delivery-locations/${locationId}/suppliers`);
    if (!res.ok) throw new Error("Failed to fetch suppliers for location");

    const result = await res.json();
    console.log(" Raw suppliers API response:", result);

    const assignedList =
      result?.data?.assignedSuppliers ||
      result?.assignedSuppliers ||
      result?.assigned_suppliers ||
      [];
    const availableList =
      result?.data?.availableSuppliers ||
      result?.availableSuppliers ||
      result?.available_suppliers ||
      [];

    return {
      assigned: assignedList.map((s: any) => {
        const ridersCount = Number(s.ridersCount) || 0;
        
        return {
          id: s.supplierId?.toString() ?? "",
          name: s.supplierName ?? "",
          city: s.city ?? "",
          pincode: s.pincode ?? "",
          category: s.type ?? "Brand",
          verified: true,
          address: `${s.city ?? ""}, ${s.pincode ?? ""}`,
          assignedRiders: [], // Will be populated when supplier is selected
          ridersCount: ridersCount, // Store the count for display
        };
      }),
      available: availableList.map((s: any) => {
        const ridersCount = Number(s.ridersCount) || 0;
        
        return {
          id: s.supplierId?.toString() ?? "",
          name: s.supplierName ?? "",
          city: s.city ?? "",
          pincode: s.pincode ?? "",
          category: s.type ?? "Brand",
          verified: true,
          address: `${s.city ?? ""}, ${s.pincode ?? ""}`,
          assignedRiders: [], // Will be populated when supplier is selected
          ridersCount: ridersCount, // Store the count for display
        };
      }),
    };
  } catch (err) {
    console.error(" fetchSuppliersByLocation error:", err);
    return { assigned: [], available: [] };
  }
}

export async function fetchRidersBySupplier(supplierId: number) {
  try {
    const res = await fetch(`/api/suppliers/${supplierId}/riders`);
    if (!res.ok) throw new Error("Failed to fetch riders");
    const result = await res.json();

    const assignedRiders = (result.data?.assignedRiders || []).map((r: any) => ({
      id: r.riderId?.toString() ?? "",
      name: r.riderName ?? "",
      phone: r.phone ?? "",
      city: r.city ?? "",
      pincode: r.pincode ?? "", // pincode not available in API, using empty string
      vehicleType: "Bike" as const,
      verified: true,
    }));

    const availableRiders = (result.data?.availableRiders || []).map((r: any) => ({
      id: r.riderId?.toString() ?? "",
      name: r.riderName ?? "",
      phone: r.phone ?? "",
      city: r.city ?? "",
      pincode: r.pincode ?? "", // pincode not available in API, using empty string
      vehicleType: "Bike" as const,
      verified: true,
    }));

    console.log(`🔍 Fetched riders for supplier ${supplierId}:`, {
      assigned: assignedRiders.length,
      available: availableRiders.length,
    });

    return {
      assigned: assignedRiders,
      available: availableRiders,
    };
  } catch (err) {
    console.error(" fetchRidersBySupplier error:", err);
    return { assigned: [], available: [] };
  }
}
