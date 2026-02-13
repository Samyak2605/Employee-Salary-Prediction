import "server-only";

import { getDb } from "@/db";
import {
  childCategories,
  products,
  subCategories,
  superCategories,
} from "@/db/schema/index";
import { cities } from "@/db/schema/location/city";
import { productAttributeValues } from "@/db/schema/products/product-attribute-value";
import { productMembershipPricing } from "@/db/schema/products/product-membership-pricing";
import { productsRating } from "@/db/schema/products/products-ratings";
import { productVariations } from "@/db/schema/products/products-variations";
import { suppliers } from "@/db/schema/suppliers/suppliers";
import { SortingOrder } from "@/types/order";
import { ProductSortOptions } from "@/types/product";
import { and, count, eq, gte, like, lte, or, sql } from "drizzle-orm";
import { verifySession, checkPermission } from "./admin";
import { orderWithNullsLast } from "./drizzle-utils";

interface getProductsParams {
  supplierId?: number | null;
  subCategory?: string | null;
  childCategory?: string | null;
  status?: 0 | 1 | null;
  outOfStock?: boolean;
  onSale?: boolean | null;
  limit?: number;
  page?: number;
  search?: string | null;
  minPrice?: number | null;
  maxPrice?: number | null;
  sortBy?: ProductSortOptions | null;
  sort?: SortingOrder;
}

export async function getProducts(params: getProductsParams = {}) {
  await checkPermission("products", "view");

  const search = params?.search;
  const subCategory = params?.subCategory;
  const childCategory = params?.childCategory;
  const supplierId = params?.supplierId;
  const minPrice = params.minPrice;
  const maxPrice = params.maxPrice;
  const status = params.status;
  const outOfStock = params.outOfStock;
  const onSale = params.onSale;
  const limit = params?.limit ?? 20;
  const page = params?.page ?? 1;
  const offset = (page - 1) * limit;
  const sortBy = params.sortBy ?? "id";
  const sort = params.sort ?? "desc";

  const conditions = [];
  if (search) {
    const searchNum = Number(search);
    const isNumericSearch = !isNaN(searchNum) && search.trim() !== "";

    // Build OR condition for search - search by ID, product title, supplier name, or city name
    const searchConditions = [
      like(products.title, `%${search}%`), // Search by product name
    ];

    // Add ID search if numeric
    if (isNumericSearch) {
      searchConditions.push(eq(products.id, searchNum));
    }

    // Add supplier name search (already joined in the query)
    searchConditions.push(like(suppliers.name, `%${search}%`));

    // Add city name search (already joined in the query)
    searchConditions.push(like(cities.title, `%${search}%`));

    // Use OR to combine all search conditions
    conditions.push(or(...searchConditions));
  }
  if (subCategory) {
    conditions.push(eq(subCategories.name, subCategory));
  }
  if (childCategory) {
    conditions.push(eq(childCategories.name, childCategory));
  }
  if (supplierId) {
    conditions.push(eq(products.supplierId, supplierId));
  }
  if (minPrice) {
    conditions.push(gte(products.price, minPrice));
  }
  if (maxPrice) {
    conditions.push(lte(products.price, maxPrice));
  }
  if (status !== null && status !== undefined) {
    conditions.push(eq(products.status, status));
  }
  if (outOfStock) {
    // Filter for products that are out of stock (all variants have 0 inventory)
    conditions.push(
      sql`${products.id} IN (
        SELECT ${productVariations.productId}
        FROM ${productVariations}
        GROUP BY ${productVariations.productId}
        HAVING COUNT(*) > 0 
          AND MAX(COALESCE(${productVariations.inventoryWithFarmlokal}, 0)) = 0 
          AND MAX(COALESCE(${productVariations.inventoryWithRider}, 0)) = 0 
          AND MAX(COALESCE(${productVariations.inventoryWithBrand}, 0)) = 0
      )`
    );
  }
  if (onSale !== null && onSale !== undefined) {
    // Filter for products on sale or not on sale
    if (onSale === true) {
      // Only products with active sale
      conditions.push(
        sql`${products.id} IN (
          SELECT ${productVariations.productId}
          FROM ${productVariations}
          WHERE ${productVariations.saleEnabled} = 1 
            AND ${productVariations.saleStartDate} IS NOT NULL 
            AND ${productVariations.saleEndDate} IS NOT NULL
            AND ${productVariations.saleStartDate} <= CURDATE()
            AND ${productVariations.saleEndDate} >= CURDATE()
            AND (
              (${productVariations.saleType} = 'PRICE' AND ${productVariations.salePrice} IS NOT NULL)
              OR (${productVariations.saleType} = 'PERCENT' AND ${productVariations.salePercent} IS NOT NULL)
            )
          GROUP BY ${productVariations.productId}
        )`
      );
    } else {
      // Only products NOT on sale
      conditions.push(
        sql`${products.id} NOT IN (
          SELECT ${productVariations.productId}
          FROM ${productVariations}
          WHERE ${productVariations.saleEnabled} = 1 
            AND ${productVariations.saleStartDate} IS NOT NULL 
            AND ${productVariations.saleEndDate} IS NOT NULL
            AND ${productVariations.saleStartDate} <= CURDATE()
            AND ${productVariations.saleEndDate} >= CURDATE()
            AND (
              (${productVariations.saleType} = 'PRICE' AND ${productVariations.salePrice} IS NOT NULL)
              OR (${productVariations.saleType} = 'PERCENT' AND ${productVariations.salePercent} IS NOT NULL)
            )
          GROUP BY ${productVariations.productId}
        )`
      );
    }
  }

  const orderBy = {
    id: products.id,
    supplier: suppliers.name,
    title: products.title,
  };

  const db = await getDb();
  const ratingSubquery = db
    .select({
      productId: productsRating.productId,
      rate: sql<number>`CAST(COALESCE(AVG(${productsRating.rating}), 0) AS DOUBLE)`.as(
        "rate",
      ),
      count: sql<number>`COUNT(${productsRating.rating})`.as("count"),
    })
    .from(productsRating)
    .groupBy(productsRating.productId)
    .as("ratingSubquery");

  // Subquery to check if all variants have 0 inventory
  // A product is out of stock if it has variants AND all variants have all three inventory values as 0
  // Using MAX to check if any variant has non-zero inventory (if MAX is 0, all are 0)
  const inventoryCheckSubquery = db
    .select({
      productId: productVariations.productId,
      isOutOfStock: sql<number>`CASE 
        WHEN COUNT(*) = 0 THEN 0
        WHEN MAX(COALESCE(${productVariations.inventoryWithFarmlokal}, 0)) = 0 
         AND MAX(COALESCE(${productVariations.inventoryWithRider}, 0)) = 0 
         AND MAX(COALESCE(${productVariations.inventoryWithBrand}, 0)) = 0 
        THEN 1 
        ELSE 0 
      END`.as("isOutOfStock"),
    })
    .from(productVariations)
    .groupBy(productVariations.productId)
    .as("inventoryCheckSubquery");

  // Subquery to check if product has active sale
  // A product is on sale if any variant has sale enabled, dates are valid, and has sale price/percent
  const saleCheckSubquery = db
    .select({
      productId: productVariations.productId,
      saleType: sql<string>`MAX(
        CASE 
          WHEN ${productVariations.saleEnabled} = 1 
            AND ${productVariations.saleStartDate} IS NOT NULL 
            AND ${productVariations.saleEndDate} IS NOT NULL
            AND ${productVariations.saleStartDate} <= CURDATE()
            AND ${productVariations.saleEndDate} >= CURDATE()
            AND (
              (${productVariations.saleType} = 'PRICE' AND ${productVariations.salePrice} IS NOT NULL)
              OR (${productVariations.saleType} = 'PERCENT' AND ${productVariations.salePercent} IS NOT NULL)
            )
          THEN ${productVariations.saleType}
          ELSE NULL
        END
      )`.as("saleType"),
      hasActiveSale: sql<number>`MAX(
        CASE 
          WHEN ${productVariations.saleEnabled} = 1 
            AND ${productVariations.saleStartDate} IS NOT NULL 
            AND ${productVariations.saleEndDate} IS NOT NULL
            AND ${productVariations.saleStartDate} <= CURDATE()
            AND ${productVariations.saleEndDate} >= CURDATE()
            AND (
              (${productVariations.saleType} = 'PRICE' AND ${productVariations.salePrice} IS NOT NULL)
              OR (${productVariations.saleType} = 'PERCENT' AND ${productVariations.salePercent} IS NOT NULL)
            )
          THEN 1
          ELSE 0
        END
      )`.as("hasActiveSale"),
      saleVariantsCount: sql<number>`COUNT(
        CASE 
          WHEN ${productVariations.saleEnabled} = 1 
            AND ${productVariations.saleStartDate} IS NOT NULL 
            AND ${productVariations.saleEndDate} IS NOT NULL
            AND ${productVariations.saleStartDate} <= CURDATE()
            AND ${productVariations.saleEndDate} >= CURDATE()
            AND (
              (${productVariations.saleType} = 'PRICE' AND ${productVariations.salePrice} IS NOT NULL)
              OR (${productVariations.saleType} = 'PERCENT' AND ${productVariations.salePercent} IS NOT NULL)
            )
          THEN 1
          ELSE NULL
        END
      )`.as("saleVariantsCount"),
    })
    .from(productVariations)
    .groupBy(productVariations.productId)
    .as("saleCheckSubquery");

  const result = await db
    .select({
      id: products.id,
      superCategory: superCategories.name,
      subCategory: subCategories.name,
      childCategory: childCategories.name,
      img: products.img,
      title: products.title,
      price: products.price,
      status: products.status,
      city: cities.title,
      supplier: suppliers.name,
      isOutOfStock: sql<number>`COALESCE(${inventoryCheckSubquery.isOutOfStock}, 0)`,
      saleType: sql<string | null>`${saleCheckSubquery.saleType}`,
      hasActiveSale: sql<number>`COALESCE(${saleCheckSubquery.hasActiveSale}, 0)`,
      saleVariantsCount: sql<number>`COALESCE(${saleCheckSubquery.saleVariantsCount}, 0)`,
      rating: {
        rate: sql<number>`COALESCE(${ratingSubquery.rate}, 0)`,
        count: sql<number>`COALESCE(${ratingSubquery.count}, 0)`,
      },
    })
    .from(products)
    .leftJoin(subCategories, eq(products.subCatId, subCategories.id))
    .leftJoin(childCategories, eq(products.childCatId, childCategories.id))
    .leftJoin(superCategories, eq(products.superCatId, superCategories.id))
    .leftJoin(ratingSubquery, eq(products.id, ratingSubquery.productId))
    .leftJoin(inventoryCheckSubquery, eq(products.id, inventoryCheckSubquery.productId))
    .leftJoin(saleCheckSubquery, eq(products.id, saleCheckSubquery.productId))
    .leftJoin(cities, eq(products.cityId, cities.id))
    .leftJoin(suppliers, eq(products.supplierId, suppliers.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .limit(limit)
    .offset(offset)
    .orderBy(orderWithNullsLast(orderBy[sortBy], sort));

  // Count query needs the same joins for search conditions to work
  const [{ count: itemCount }] = await db
    .select({ count: count(products.id) })
    .from(products)
    .leftJoin(suppliers, eq(products.supplierId, suppliers.id))
    .leftJoin(cities, eq(products.cityId, cities.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined);

  const totalPages = Math.ceil(itemCount / limit);
  const pagination = {
    totalPages,
    currentPage: page,
    totalItems: itemCount,
    hasMore: page < totalPages,
  };

  return {
    products: result,
    pagination,
  };
}

export async function getSingleProduct(productId: number) {
  await checkPermission("products", "view");

  const db = await getDb();

  const [product] = await db
    .select({
      name: products.title,
      supplierId: products.supplierId,
      status: products.status,
      superCatId: products.superCatId,
      subCatId: products.subCatId,
      childCatId: products.childCatId,
      shelfLife: products.shelfLife,
      img: products.img,
      moreImages: sql<string[]>`${products.moreImages}`,
      slugUrl: products.slugUrl,
      canonicalUrl: products.canonicalUrl,
      description: products.description,
      focusKeywords: products.focusKeywords,
      metaDescription: products.metaDescription,
      ogDescription: products.ogDescription,
      ogTitle: products.ogTitle,
      ogImage: products.ogImage,
      altName: products.altName,
      structureData: sql<JSON>`${products.structureData}`,
      canBeSubscribed: products.canBeSubscribed,
    })
    .from(products)
    .where(eq(products.id, productId))
    .limit(1);

  if (!product) throw new Error("Product not found");

  const variants = await db
    .select({
      variantId: productVariations.id,
      variantName: productVariations.variantName,
      quantity: productVariations.quantity,
      unit: productVariations.unit,
      packOf: productVariations.packOf,
      cityId: productVariations.cityId,
      inventoryWithFarmlokal: productVariations.inventoryWithFarmlokal,
      inventoryWithRider: productVariations.inventoryWithRider,
      inventoryWithBrand: productVariations.inventoryWithBrand,
      expiryDate: productVariations.expiryDate,
      skuCode: productVariations.skuCode,
      shippingWeight: productVariations.shippingWeight,
      tax: productVariations.tax,
      price: productVariations.price,
      costPrice: productVariations.costPrice,
      subscriptionPrice: productVariations.subscriptionPrice,
      subscriptionCostPrice: productVariations.subscriptionCostPrice,
      membershipId: productMembershipPricing.membershipId,
      membersPrice: productMembershipPricing.discountedPrice,
      membersSubscriptionPrice:
        productMembershipPricing.discountedSubscriptionPrice,
      discount: productVariations.discount,
      image: productVariations.image,
      // Sale settings
      saleEnabled: productVariations.saleEnabled,
      saleType: productVariations.saleType,
      salePercent: productVariations.salePercent,
      salePrice: productVariations.salePrice,
      saleSubscriptionPrice: productVariations.saleSubscriptionPrice,
      saleStartDate: productVariations.saleStartDate,
      saleEndDate: productVariations.saleEndDate,
    })
    .from(productVariations)
    .where(eq(productVariations.productId, productId))
    .leftJoin(
      productMembershipPricing,
      eq(productVariations.id, productMembershipPricing.variantId),
    );

  const attributes = await db
    .select({
      attributeId: productAttributeValues.attributeId,
      attributeValue: productAttributeValues.attributeValue,
    })
    .from(productAttributeValues)
    .where(eq(productAttributeValues.productId, productId));

  const attributesNames: Record<number, string> = {
    1: "fatContent",
    4: "solidsNonFat",
    5: "water",
  };

  const attributesWithName: Record<string, number> = {};

  attributes.map((attribute) => {
    const attributeName = attributesNames[attribute.attributeId];
    attributesWithName[attributeName] = Number(
      attribute.attributeValue.split("%")[0],
    );
  });

  return {
    ...product,
    variants,
    attributes: attributesWithName || [],
  };
}

interface getInventoryProductsParams {
  limit?: number;
  page?: number;
  search?: string | null;
  supplierId?: number | null;
  stockStatus?: "out_of_stock" | "low_stock" | "in_stock";
  sortBy?: "id" | "productName" | "stockQuantity";
  sort?: SortingOrder;
}

export async function getInventoryProducts(
  params: getInventoryProductsParams = {},
) {
  await checkPermission("products", "view");

  const search = params?.search;
  const supplierId = params?.supplierId;
  const stockStatus = params?.stockStatus;
  const limit = params?.limit ?? 20;
  const page = params?.page ?? 1;
  const offset = (page - 1) * limit;
  const sortBy = params.sortBy ?? "id";
  const sort = params.sort ?? "desc";

  const db = await getDb();

  // Build search conditions for ID, product name, and variant name
  let searchCondition = undefined;
  if (search) {
    const searchNum = Number(search);
    const isNumericSearch = !isNaN(searchNum) && search.trim() !== "";

    // Get product IDs that have matching variant names
    const matchingVariantProductIds = await db
      .selectDistinct({ productId: productVariations.productId })
      .from(productVariations)
      .where(like(productVariations.variantName, `%${search}%`));

    const variantProductIds = matchingVariantProductIds.map((v) => v.productId);

    // Build OR condition for search
    const searchConditions = [
      like(products.title, `%${search}%`), // Search by product name
    ];

    // Add ID search if numeric
    if (isNumericSearch) {
      searchConditions.push(eq(products.id, searchNum));
    }

    // Add variant product IDs condition if any matches found
    if (variantProductIds.length > 0) {
      searchConditions.push(
        sql`${products.id} IN (${sql.join(variantProductIds, sql`, `)})`,
      );
    }

    searchCondition = or(...searchConditions);
  }

  // Build final conditions
  const conditions = [];
  if (searchCondition) {
    conditions.push(searchCondition);
  }
  if (supplierId) {
    conditions.push(eq(products.supplierId, supplierId));
  }

  // Helper function to check variant stock status
  const getVariantStockStatus = (stock: number) => {
    if (stock === 0) return "out_of_stock";
    if (stock > 0 && stock < 10) return "low_stock";
    return "in_stock";
  };

  // Get ALL products matching search conditions (without pagination for now)
  const allProductsList = await db
    .select({
      id: products.id,
      productName: products.title,
      productImage: products.img,
      supplier: suppliers.name,
    })
    .from(products)
    .leftJoin(suppliers, eq(products.supplierId, suppliers.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(
      sortBy === "id"
        ? orderWithNullsLast(products.id, sort)
        : sortBy === "productName"
          ? orderWithNullsLast(products.title, sort)
          : orderWithNullsLast(products.id, sort),
    );

  // Get variants for all products
  const allProductIds = allProductsList.map((p) => p.id);

  const allVariants =
    allProductIds.length > 0
      ? await db
          .select({
            productId: productVariations.productId,
            variantId: productVariations.id,
            variantName: productVariations.variantName,
            quantity: productVariations.quantity,
            unit: productVariations.unit,
            inventoryWithFarmlokal: productVariations.inventoryWithFarmlokal,
          })
          .from(productVariations)
          .where(sql`${productVariations.productId} IN (${sql.join(allProductIds, sql`, `)})`)
      : [];

  // Group variants by product
  const variantsByProduct = allVariants.reduce(
    (acc, variant) => {
      if (!acc[variant.productId]) {
        acc[variant.productId] = [];
      }
      acc[variant.productId].push({
        variantId: variant.variantId,
        variantName: variant.variantName,
        quantity: variant.quantity,
        unit: variant.unit,
        stock: variant.inventoryWithFarmlokal ?? 0,
      });
      return acc;
    },
    {} as Record<
      number,
      {
        variantId: number;
        variantName: string;
        quantity: string;
        unit: string;
        stock: number;
      }[]
    >,
  );

  // Combine products with their variants
  let inventoryItems = allProductsList.map((product) => ({
    id: product.id,
    productName: product.productName,
    productImage: product.productImage,
    supplier: product.supplier ?? "Unknown Supplier",
    variants: variantsByProduct[product.id] || [],
  }));

  // Filter by stock status at variant level if specified
  if (stockStatus) {
    inventoryItems = inventoryItems
      .map((item) => ({
        ...item,
        // Filter variants to only include those matching the stock status
        variants: item.variants.filter(
          (v) => getVariantStockStatus(v.stock) === stockStatus,
        ),
      }))
      // Only keep products that have at least one matching variant
      .filter((item) => item.variants.length > 0);
  }

  // Sort by stock if needed
  if (sortBy === "stockQuantity") {
    inventoryItems.sort((a, b) => {
      const totalA = a.variants.reduce((sum, v) => sum + v.stock, 0);
      const totalB = b.variants.reduce((sum, v) => sum + v.stock, 0);
      return sort === "asc" ? totalA - totalB : totalB - totalA;
    });
  }

  // Calculate pagination AFTER filtering
  const totalFilteredItems = inventoryItems.length;
  const totalPages = Math.ceil(totalFilteredItems / limit) || 1;

  // Apply pagination (slice the array)
  const paginatedItems = inventoryItems.slice(offset, offset + limit);

  const pagination = {
    totalPages,
    currentPage: page,
    totalItems: totalFilteredItems,
    hasMore: page < totalPages,
  };

  return {
    items: paginatedItems,
    pagination,
  };
}
