import "server-only";

import { getDb } from "@/db";
import { products } from "@/db/schema";
import { normalOrderProducts } from "@/db/schema/orders/normal-order-products";
import { normalOrders } from "@/db/schema/orders/normal-orders";
import { farmAddresses } from "@/db/schema/suppliers/farm-addresses";
import { farms } from "@/db/schema/suppliers/farms";
import { media } from "@/db/schema/suppliers/media";
import { phones } from "@/db/schema/suppliers/phones";
import { supplierAttributeValues } from "@/db/schema/suppliers/supplier-attribute-values";
import { supplierAttributes } from "@/db/schema/suppliers/supplier-attributes";
import { supplierPhones } from "@/db/schema/suppliers/supplier-phones";
import { suppliers } from "@/db/schema/suppliers/suppliers";
import { addresses } from "@/db/schema/users/addresses";
import { and, between, count, eq, like, or, sql } from "drizzle-orm";
import { verifySession, checkPermission } from "./admin";
import { orderWithNullsLast } from "./drizzle-utils";
import { supplierAddresses } from "@/db/schema/suppliers/supplier-addresses";
import type {
  GetAllSuppliersParams,
  GetSupplierOrdersParams,
} from "@/types/suppliers";

export async function getAllSuppliers({
  limit = 20,
  page = 1,
  search,
  status,
  sortBy = "id",
  sort = "desc",
}: GetAllSuppliersParams) {
  await checkPermission("suppliers", "view");

  const offset = (page - 1) * limit;
  const conditions = [];

  // Search filter (search in ID or name)
  if (search) {
    const searchConditions = [
      like(suppliers.name, `%${search}%`)
    ];
    
    // If search is a number, also search by supplier ID
    const searchAsNumber = parseInt(search, 10);
    if (!isNaN(searchAsNumber)) {
      searchConditions.push(eq(suppliers.id, searchAsNumber));
    }
    
    conditions.push(or(...searchConditions));
  }
  
  if (status !== null && status !== undefined) {
    conditions.push(eq(suppliers.status, Number(status)));
  }

  const orderBy = {
    id: suppliers.id,
    name: suppliers.name,
    createdAt: suppliers.createdAt,
  };

  const db = await getDb();
  const result = await db
    .select({
      id: suppliers.id,
      name: suppliers.name,
      image: suppliers.image,
      createdAt: suppliers.createdAt,
      status: suppliers.status,
    })
    .from(suppliers)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(orderWithNullsLast(orderBy[sortBy], sort))
    .offset(offset)
    .limit(limit);

  const [{ count: itemCount }] = await db
    .select({ count: count(suppliers.id) })
    .from(suppliers)
    .where(conditions.length > 0 ? and(...conditions) : undefined);

  const totalPages = Math.ceil(itemCount / limit);
  const pagination = {
    totalPages,
    currentPage: page,
    totalItems: itemCount,
    hasMore: page < totalPages,
  };

  return { suppliers: result, pagination };
}

export async function getSupplier(id: number) {
  await verifySession();

  const db = await getDb();
  const result = await db
    .select({
      id: suppliers.id,
      name: suppliers.name,
      description: suppliers.description,
      phone: phones.number,
      image: suppliers.image,
      countryCode: phones.code,
      moreImages: suppliers.moreImages,
      supplierType: suppliers.supplierType,
      businessType: suppliers.businessType,
      contactPersonName: suppliers.contactPersonName,
      isFarmVisitSupported: suppliers.isFarmVisitSupported,
      isFarmVisitActive: suppliers.isFarmVisitActive,
      documentType: suppliers.documentType,
      documentProof: suppliers.documentProof,
      addressType: addresses.type,
      address: addresses.formatted,
      houseNumber: addresses.houseNumber,
      floor: addresses.floor,
      building: addresses.building,
      landmark: addresses.landmark,
      regionId: addresses.regionId,
      city: addresses.city,
      pincode: addresses.pincode,
      farmVisitHours: suppliers.farmVisitHours,
      yearsInBusiness: suppliers.yearsInBusiness,
      totalCattleCount: suppliers.totalCattleCount,
      milkProductionCapacity: suppliers.milkProductionCapacity,
      milkQualityCertification: suppliers.milkQualityCertification,
      cattleBreeds: suppliers.cattleBreeds,
      numberOfFarms: suppliers.numberOfFarms,
      isMorningDeliverySupported: suppliers.isMorningDeliverySupported,
      morningDeliveryHours: suppliers.morningDeliveryHours,
      isEveningDeliverySupported: suppliers.isEveningDeliverySupported,
      eveningDeliveryHours: suppliers.eveningDeliveryHours,
      averageRating: suppliers.averageRating,
      verificationStatus: suppliers.verificationStatus,
      verificationComments: suppliers.verificationComments,
      otherDetails: suppliers.otherDetails,
      status: suppliers.status,
      createdAt: suppliers.createdAt,
      modifiedAt: suppliers.modifiedAt,
      // SEO Fields
      slugUrl: suppliers.slugUrl,
      canonicalUrl: suppliers.canonicalUrl,
      focusKeywords: suppliers.focusKeywords,
      metaDescription: suppliers.metaDescription,
      ogDescription: suppliers.ogDescription,
      ogTitle: suppliers.ogTitle,
      altName: suppliers.altName,
      structureData: sql<JSON>`${suppliers.structuredData}`,
      ogImage: suppliers.ogImage,
    })
    .from(suppliers)
    .where(eq(suppliers.id, id))
    .leftJoin(supplierAddresses, eq(supplierAddresses.supplierId, id))
    .leftJoin(addresses, eq(addresses.id, supplierAddresses.addressId))
    .leftJoin(supplierPhones, eq(supplierPhones.supplierId, id))
    .leftJoin(phones, eq(phones.id, supplierPhones.phoneId));

  if (result.length === 0) {
    throw new Error("Supplier not found");
  }

  return result[0];
}

export async function getSupplierAttributes(id: number) {
  await checkPermission("suppliers", "view");

  const db = await getDb();
  const result = await db
    .select({
      attributeId: supplierAttributes.attributeId,
      attributeName: supplierAttributes.attributeName,
      attributeValue: supplierAttributeValues.attributeValue,
    })
    .from(supplierAttributeValues)
    .where(eq(supplierAttributeValues.supplierId, id))
    .innerJoin(
      supplierAttributes,
      eq(supplierAttributes.attributeId, supplierAttributeValues.attributeId),
    );

  return result;
}

export async function getSupplierOrders({
  supplierId,
  page,
  limit,
  from,
  to,
}: GetSupplierOrdersParams) {
  await checkPermission("suppliers", "view");

  const offset = (page - 1) * limit;

  const conditions = [];

  conditions.push(eq(suppliers.id, supplierId));
  conditions.push(between(normalOrders.orderDate, from, to));

  const db = await getDb();
  const result = await db
    .select({
      orderId: normalOrders.id,
      orderDate: normalOrders.orderDate,
      subTotal: normalOrders.subtotal,
      total: normalOrders.orderTotal,
      status: normalOrders.status,
      discount: normalOrders.couponAmount,
    })
    .from(normalOrders)
    .innerJoin(
      normalOrderProducts,
      eq(normalOrders.id, normalOrderProducts.orderId),
    )
    .innerJoin(products, eq(normalOrderProducts.productId, products.id))
    .innerJoin(suppliers, eq(products.supplierId, supplierId))
    .where(and(...conditions))
    .offset(offset)
    .limit(limit)
    .orderBy(normalOrders.orderDate);

  const [{ count: itemCount }] = await db
    .select({ count: count(normalOrders.id) })
    .from(normalOrders)
    .innerJoin(
      normalOrderProducts,
      eq(normalOrders.id, normalOrderProducts.orderId),
    )
    .innerJoin(products, eq(normalOrderProducts.productId, products.id))
    .innerJoin(suppliers, eq(products.supplierId, supplierId))
    .where(and(...conditions));

  // Get ALL orders for summary calculation (not paginated)
  const allOrdersForSummary = await db
    .select({
      orderId: normalOrders.id,
      subTotal: normalOrders.subtotal,
      total: normalOrders.orderTotal,
      status: normalOrders.status,
      discount: normalOrders.couponAmount,
    })
    .from(normalOrders)
    .innerJoin(
      normalOrderProducts,
      eq(normalOrders.id, normalOrderProducts.orderId),
    )
    .innerJoin(products, eq(normalOrderProducts.productId, products.id))
    .innerJoin(suppliers, eq(products.supplierId, supplierId))
    .where(and(...conditions));

  const summary = {
    all: { subTotal: 0, discount: 0, total: 0 },
    cancelled: { subTotal: 0, discount: 0, total: 0 },
    pending: { subTotal: 0, discount: 0, total: 0 },
    processing: { subTotal: 0, discount: 0, total: 0 },
    completed: { subTotal: 0, discount: 0, total: 0 },
    failed: { subTotal: 0, discount: 0, total: 0 },
    shipped: { subTotal: 0, discount: 0, total: 0 },
  };

  // Calculate summary from ALL orders, not just paginated ones
  allOrdersForSummary.forEach((order) => {
    const { status, subTotal, discount, total } = order;

    if (!summary[status]) {
      summary[status] = { subTotal: 0, discount: 0, total: 0 };
    }

    summary[status].subTotal += Number(subTotal) || 0;
    summary[status].discount += Number(discount) || 0;
    summary[status].total += Number(total) || 0;

    summary.all.subTotal += Number(subTotal) || 0;
    summary.all.discount += Number(discount) || 0;
    summary.all.total += Number(total) || 0;
  });

  const totalPages = Math.ceil(itemCount / limit);
  const pagination = {
    totalPages,
    currentPage: page,
    totalItems: itemCount,
    hasMore: page < totalPages,
  };

  return { orders: result, summary, pagination };
}

export async function getSupplierFrams(supplierId: number) {
  await checkPermission("suppliers", "view");
  
  const db = await getDb();

  const farmImagesSubquery = db
    .select({
      farmId: media.linkedEntityId,
      images: sql`COALESCE(JSON_ARRAYAGG(${media.imagePath}), JSON_ARRAY())`.as(
        "images",
      ),
    })
    .from(media)
    .where(eq(media.linkedEntityType, "Supplier_Farm"))
    .groupBy(media.linkedEntityId)
    .as("farmImagesSubquery");

  const supplierFarms = await db
    .select({
      id: farms.id,
      farmName: farms.farmName,
      totalCattleCount: farms.totalCattleCount,
      cattleBreeds: farms.cattleBreeds,
      milkProductionCapacity: farms.milkProductionCapacity,
      farmVisitSupported: farms.farmVisitSupported,
      farmVisitActive: farms.farmVisitActive,
      status: farms.status,
      city: addresses.city,
      farmVisitHours: farms.farmVisitHours,
      addressType: addresses.type,
      address: addresses.formatted,
      houseNumber: addresses.houseNumber,
      floor: addresses.floor,
      building: addresses.building,
      landmark: addresses.landmark,
      regionId: addresses.regionId,
      pincode: addresses.pincode,
      images: farmImagesSubquery.images,
    })
    .from(farms)
    .where(eq(farms.supplierId, supplierId))
    .leftJoin(farmAddresses, eq(farms.id, farmAddresses.farmId))
    .leftJoin(addresses, eq(addresses.id, farmAddresses.addressId))
    .leftJoin(farmImagesSubquery, eq(farms.id, farmImagesSubquery.farmId));

  const result = supplierFarms.map((farm) => ({
    ...farm,
    cattleBreeds: farm.cattleBreeds?.split(","),
    farmVisitStartHours: farm.farmVisitHours
      ? farm.farmVisitHours.replace(/\s/g, "").split("-").at(0)
      : "Not Provided",
    farmVisitEndHours: farm.farmVisitHours
      ? farm.farmVisitHours.replace(/\s/g, "").split("-").at(1)
      : "Not Provided",
  }));

  return result;
}
