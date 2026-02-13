"use server"

import { getDb } from "@/db";
import { supplierRiderMappings } from "@/db/schema/location/supplier-rider-mappings";
import { supplierDeliveryLocations } from "@/db/schema/suppliers/supplier-delivery-locations";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { checkPermission } from "@/data-access/admin";

export async function updateSupplierDeliveryLocation(
  locationId: number,
  supplierId: number,
  operation: "add" | "remove",
) {
  try {
    await checkPermission("delivery-locations", "edit");
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "You do not have permission to edit delivery locations",
    };
  }

  try {
    const db = await getDb();

    if (operation === "add") {
      // Insert or ignore if duplicate (upsert behavior)
      await db
        .insert(supplierDeliveryLocations)
        .values({
          supplierId,
          deliveryLocationId: locationId,
        })
        .onDuplicateKeyUpdate({
          set: { supplierId, deliveryLocationId: locationId },
        });
    } else if (operation === "remove") {
      await db
        .delete(supplierDeliveryLocations)
        .where(
          and(
            eq(supplierDeliveryLocations.supplierId, supplierId),
            eq(supplierDeliveryLocations.deliveryLocationId, locationId),
          ),
        );
    }

    revalidatePath("/delivery-locations");
    return { success: true };
  } catch (error) {
    console.error("Error updating location:", error);
    return { success: false, message: "Failed to update location" };
  }
}

export async function updateRiderDeliveryLocation(
  supplierId: number,
  riderId: number,
  operation: "add" | "remove",
) {
  try {
    await checkPermission("delivery-locations", "edit");
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "You do not have permission to edit delivery locations",
    };
  }

  try {
    const db = await getDb();

    if (operation === "add") {
      // Check if mapping already exists
      const existing = await db
        .select()
        .from(supplierRiderMappings)
        .where(
          and(
            eq(supplierRiderMappings.supplierId, supplierId),
            eq(supplierRiderMappings.riderId, riderId),
          ),
        )
        .limit(1);

      // Only insert if it doesn't exist
      if (existing.length === 0) {
        await db.insert(supplierRiderMappings).values({
          supplierId,
          riderId,
        });
      }
      // If it already exists, we consider it a success (idempotent operation)
    } else if (operation === "remove") {
      await db
        .delete(supplierRiderMappings)
        .where(
          and(
            eq(supplierRiderMappings.supplierId, supplierId),
            eq(supplierRiderMappings.riderId, riderId),
          ),
        );
    }

    revalidatePath("/delivery-locations");
    return { success: true };
  } catch (error) {
    console.error("Error assigning riders:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return { 
      success: false, 
      message: `Failed to ${operation} rider: ${errorMessage}` 
    };
  }
}
