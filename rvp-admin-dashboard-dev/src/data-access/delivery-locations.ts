import { getDb } from "@/db";
import { cities } from "@/db/schema/location/city";
import {
  DeliveryLocation,
  deliveryLocations,
} from "@/db/schema/location/delivery-locations";
import { riders } from "@/db/schema/location/riders";
import { supplierRiderMappings } from "@/db/schema/location/supplier-rider-mappings";
import { supplierAddresses } from "@/db/schema/suppliers/supplier-addresses";
import { supplierDeliveryLocations } from "@/db/schema/suppliers/supplier-delivery-locations";
import { suppliers } from "@/db/schema/suppliers/suppliers";
import { addresses } from "@/db/schema/users/addresses";
import { and, count, eq, isNull, sql, SQL } from "drizzle-orm";
import { MySqlColumn } from "drizzle-orm/mysql-core";
import "server-only";
import { verifySession, checkPermission } from "./admin";

export async function getDeliveryLocations(status: DeliveryLocation["status"]) {
  await checkPermission("delivery-locations", "view");

  const conditions = [];
  if (status) {
    conditions.push(eq(deliveryLocations.status, status));
  }

  const db = await getDb();
  // Count query must match the same filters as getSuppliersByLocation
  // Only count active, verified suppliers (status = 1, verificationStatus = 'verified')
  // Use COUNT(DISTINCT) to avoid counting duplicate supplier-location mappings
  const supplierCountSubquery = db
    .select({
      deliveyLocationId: supplierDeliveryLocations.deliveryLocationId,
      supplierCount: sql<number>`COUNT(DISTINCT ${supplierDeliveryLocations.supplierId})`.as("supplierCount"),
    })
    .from(supplierDeliveryLocations)
    .innerJoin(
      suppliers,
      eq(supplierDeliveryLocations.supplierId, suppliers.id),
    )
    .innerJoin(
      supplierAddresses,
      eq(suppliers.id, supplierAddresses.supplierId),
    )
    .innerJoin(addresses, eq(supplierAddresses.addressId, addresses.id))
    .innerJoin(cities, eq(addresses.cityId, cities.id))
    // Apply same filters as getSuppliersByLocation: active (status = 1) and verified suppliers only
    .where(
      and(
        eq(suppliers.status, 1), // is_active = 1
        eq(suppliers.verificationStatus, "verified"), // is_verified = 1
      ),
    )
    .groupBy(supplierDeliveryLocations.deliveryLocationId)
    .as("supplierCountSubquery");

  // Always include supplierCount for all locations (both confirmed and pending_review)
  const selectFields: Record<string, MySqlColumn | SQL.Aliased<number>> = {
    id: deliveryLocations.id,
    aptName: deliveryLocations.aptName,
    city: cities.title,
    pincode: deliveryLocations.pincode,
    status: deliveryLocations.status,
    // Use COALESCE to default to 0 if no suppliers exist for a location
    supplierCount: sql<number>`COALESCE(${supplierCountSubquery.supplierCount}, 0)`.as("supplierCount"),
  };

  const results = await db
    .select(selectFields)
    .from(deliveryLocations)
    .leftJoin(cities, eq(cities.id, deliveryLocations.cityId))
    // Use leftJoin instead of innerJoin to include all locations, even those without suppliers
    .leftJoin(
      supplierCountSubquery,
      eq(supplierCountSubquery.deliveyLocationId, deliveryLocations.id),
    )
    .where(and(...conditions));

  return results;
}

export async function getSuppliersByLocation(locationId: number) {
  await checkPermission("delivery-locations", "view");

  const db = await getDb();

  const ridersCountSubquery = db
    .select({
      supplierId: supplierRiderMappings.supplierId,
      ridersCount: sql`COALESCE(${count(supplierRiderMappings.riderId)}, 0)`.as(
        "ridersCount",
      ),
    })
    .from(supplierRiderMappings)
    .groupBy(supplierRiderMappings.supplierId)
    .as("ridersCountSubquery");

  const assignedSuppliers = await db
    .selectDistinct({
      supplierId: supplierDeliveryLocations.supplierId,
      supplierName: suppliers.name,
      pincode: addresses.pincode,
      city: sql`COALESCE(${addresses.city}, ${cities.title})`,
      type: suppliers.supplierType,
      ridersCount: sql`COALESCE(${ridersCountSubquery.ridersCount}, 0)`,
    })
    .from(supplierDeliveryLocations)
    .where(
      and(
        eq(supplierDeliveryLocations.deliveryLocationId, locationId),
        // Only include active, verified suppliers (matching count query filters)
        eq(suppliers.status, 1), // is_active = 1
        eq(suppliers.verificationStatus, "verified"), // is_verified = 1
      ),
    )
    .innerJoin(
      suppliers,
      eq(supplierDeliveryLocations.supplierId, suppliers.id),
    )
    .innerJoin(
      supplierAddresses,
      eq(suppliers.id, supplierAddresses.supplierId),
    )
    .innerJoin(addresses, eq(supplierAddresses.addressId, addresses.id))
    .innerJoin(cities, eq(addresses.cityId, cities.id))
    .leftJoin(
      ridersCountSubquery,
      eq(ridersCountSubquery.supplierId, suppliers.id),
    );

  const availableSuppliers = await db
    .select({
      supplierId: suppliers.id,
      supplierName: suppliers.name,
      pincode: addresses.pincode,
      type: suppliers.supplierType,
      city: sql`COALESCE(${addresses.city}, ${cities.title})`,
      ridersCount: sql`COALESCE(${ridersCountSubquery.ridersCount}, 0)`,
    })
    .from(suppliers)
    .leftJoin(
      supplierDeliveryLocations,
      eq(suppliers.id, supplierDeliveryLocations.supplierId),
    )
    .where(
      and(
        isNull(supplierDeliveryLocations.deliveryLocationId),
        // Only include active, verified suppliers (matching count query filters)
        eq(suppliers.status, 1), // is_active = 1
        eq(suppliers.verificationStatus, "verified"), // is_verified = 1
      ),
    )
    .innerJoin(
      supplierAddresses,
      eq(suppliers.id, supplierAddresses.supplierId),
    )
    .innerJoin(addresses, eq(supplierAddresses.addressId, addresses.id))
    .innerJoin(cities, eq(addresses.cityId, cities.id))
    .leftJoin(
      ridersCountSubquery,
      eq(ridersCountSubquery.supplierId, suppliers.id),
    );

  return { assignedSuppliers, availableSuppliers };
}

export async function getAllRiders() {
  await checkPermission("delivery-locations", "view");
  
  const db = await getDb();
  const result = await db
    .select({ riderId: riders.id, riderName: riders.name })
    .from(riders);
  return result;
}

export async function getRidersBySupplier(supplierId: number) {
  await checkPermission("delivery-locations", "view");

  const db = await getDb();

  const assignedRiders = await db
    .selectDistinct({
      riderId: riders.id,
      riderName: riders.name,
      phone: riders.mobile,
      city: cities.title,
    })
    .from(supplierRiderMappings)
    .where(eq(supplierRiderMappings.supplierId, supplierId))
    .innerJoin(riders, eq(supplierRiderMappings.riderId, riders.id))
    .innerJoin(cities, eq(riders.cityId, cities.id));

  // Get all riders that are NOT assigned to this specific supplier
  // This includes riders assigned to other suppliers and unassigned riders
  // We use a left join to check if there's a mapping for this specific supplier
  const availableRiders = await db
    .select({
      riderId: riders.id,
      riderName: riders.name,
      phone: riders.mobile,
      city: cities.title,
    })
    .from(riders)
    .innerJoin(cities, eq(cities.id, riders.cityId))
    .leftJoin(
      supplierRiderMappings,
      and(
        eq(supplierRiderMappings.riderId, riders.id),
        eq(supplierRiderMappings.supplierId, supplierId)
      )
    )
    .where(isNull(supplierRiderMappings.id));

  return { assignedRiders, availableRiders };
}
