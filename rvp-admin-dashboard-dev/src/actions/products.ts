"use server";

import { verifySession, checkPermission } from "@/data-access/admin";
import { getDb } from "@/db";
import { products } from "@/db/schema";
import {
  NewProductAttributeValues,
  productAttributeValues,
} from "@/db/schema/products/product-attribute-value";
import {
  NewProductMembershipPricing,
  productMembershipPricing,
} from "@/db/schema/products/product-membership-pricing";
import { NewProduct } from "@/db/schema/products/products";
import {
  NewProductVariant,
  productVariations,
} from "@/db/schema/products/products-variations";
import {
  AddProductFormOutput,
  EditProductFormOutput,
} from "@/form-schemas/product";
import { handleEditingImageUpload } from "@/lib/utils";
import { and, eq, inArray, ne } from "drizzle-orm";
import { sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { uploadImage } from "./s3-image";

// Helper function to parse MySQL unique constraint errors
function parseUniqueConstraintError(error: unknown): string | null {
  if (!error || typeof error !== "object") return null;

  const errorObj = error as any;
  const errorMessage = errorObj.message || errorObj.sqlMessage || String(error);
  const errorCode = errorObj.code || errorObj.errno;

  // MySQL error code 1062 is for duplicate entry
  if (errorCode === 1062 || errorMessage.includes("Duplicate entry")) {
    // Extract field name from error message
    // Format: "Duplicate entry 'value' for key 'table.field_name'"
    const fieldMatch = errorMessage.match(/for key ['"](?:[^.]+\.)?([^'"]+)['"]/i);
    if (fieldMatch) {
      const fieldName = fieldMatch[1];
      // Map database field names to user-friendly names
      const fieldNameMap: Record<string, string> = {
        slug_url: "Slug URL",
        slugUrl: "Slug URL",
      };
      const friendlyName = fieldNameMap[fieldName] || fieldName.replace(/_/g, " ");
      return `${friendlyName} must be unique. This value already exists.`;
    }
    return "This value already exists. Please use a unique value.";
  }

  return null;
}

export async function addProduct(formData: AddProductFormOutput) {
  try {
    await checkPermission("products", "add");
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "You do not have permission to add products",
    };
  }

  try {
    // Validate that variants exist before proceeding
    if (!formData.variants || formData.variants.length === 0) {
      return {
        success: false,
        message: "At least one variant is required to add a product",
      };
    }

    const moreImagesUrls = await Promise.all(
      formData.moreImages?.map((file) => uploadImage(file, "devTest")) || [],
    );
    const primaryImageUrl = await uploadImage(formData.primaryImage, "devTest");
    const ogImageUrl = await uploadImage(formData.ogImage, "devTest");

    const productData: NewProduct = {
      title: formData.name,
      supplierId: Number(formData.supplier),
      status: Number(formData.status ?? 0),
      superCatId: Number(formData.superCatId),
      subCatId: Number(formData.subCatId),
      childCatId:
        formData.childCatId === "null" ? null : Number(formData.childCatId),
      shelfLife: formData.shelfLife,
      img: primaryImageUrl,
      moreImages: moreImagesUrls,
      slugUrl: formData.slugUrl,
      canonicalUrl: formData.canonicalUrl,
      description: formData.description,
      focusKeywords: formData.focusKeyword,
      metaDescription: formData.metaDescription,
      ogDescription: formData.ogDescription,
      ogTitle: formData.ogTitle,
      ogImage: ogImageUrl,
      altName: formData.altName,
      structureData: formData.structuredData,
      cityId: Number(formData.variants[0].cityId), // db already using city with products that's why adding it
      canBeSubscribed: formData.canBeSubscribed,
    };

    const db = await getDb();

    // Check for duplicate slugUrl before inserting
    const existingProduct = await db
      .select({ id: products.id })
      .from(products)
      .where(eq(products.slugUrl, formData.slugUrl))
      .limit(1);

    if (existingProduct.length > 0) {
      return {
        success: false,
        message: "Slug URL must be unique. This slug URL already exists.",
      };
    }

    const [result] = await db.insert(products).values(productData);
    const productId = result.insertId;

    const productAttributesId: Record<string, number> = {
      fatContent: 1,
      solidsNonFat: 4,
      water: 5,
    };

    await Promise.all(
      Object.entries(formData.attributes ?? []).map(([key, value]) => {
        return db.insert(productAttributeValues).values({
          productId,
          attributeId: productAttributesId[key],
          attributeValue: `${value}%`,
        } as NewProductAttributeValues);
      }),
    );

    try {
      for (const [index, variant] of formData.variants.entries()) {
        // Upload variant image if provided, otherwise use product's primary image
        const variantImageUrl = variant.image
          ? await uploadImage(variant.image, "devTest")
          : primaryImageUrl; // Use product's primary image as fallback

        const variantData: NewProductVariant = {
          productId: productId,
          variantName: variant.name,
          quantity: variant.quantity.toString(),
          unit: variant.unit,
          packOf: variant.packOf,
          cityId: Number(variant.cityId),
          inventoryWithFarmlokal: variant.inventoryWithFarmlokal,
          inventoryWithRider: variant.inventoryWithRider,
          inventoryWithBrand: variant.inventoryWithBrand,
          expiryDate: variant.expiry,
          skuCode: variant.skuCode,
          shippingWeight: variant.shippingWeight?.toString(),
          tax: variant.tax?.toString(),
          price: variant.price.toString(),
          costPrice: variant.costPrice.toString(),
          subscriptionPrice: variant.subscriptionPrice.toString(),
          subscriptionCostPrice: variant.subscriptionCostPrice.toString(),
          discount: variant.discount.toString(),
          image: variantImageUrl,
          // Sale settings
          saleEnabled: variant.sale?.enabled ? 1 : 0,
          saleType: variant.sale?.enabled ? variant.sale.type : undefined,
          salePercent:
            variant.sale?.enabled && variant.sale.type === "PERCENT"
              ? variant.sale.percent?.toString()
              : undefined,
          salePrice:
            variant.sale?.enabled && variant.sale.salePrice
              ? variant.sale.salePrice.toString()
              : undefined,
          saleSubscriptionPrice:
            variant.sale?.enabled && variant.sale.saleSubscriptionPrice
              ? variant.sale.saleSubscriptionPrice.toString()
              : undefined,
          saleStartDate: variant.sale?.enabled ? variant.sale.startDate : undefined,
          saleEndDate: variant.sale?.enabled ? variant.sale.endDate : undefined,
        };

        const [productVariantResult] = await db
          .insert(productVariations)
          .values(variantData);
        const variantId = productVariantResult.insertId;

        const membershipData: NewProductMembershipPricing = {
          productId: productId,
          variantId: variantId,
          membershipId: 1,
          discountedPrice: variant.membersPrice.toString(),
          discountedSubscriptionPrice:
            variant.membersSubscriptionPrice.toString(),
        };

        await db.insert(productMembershipPricing).values(membershipData);

        if (index == 0) {
          await db
            .update(products)
            .set({ defaultVariantId: variantId })
            .where(eq(products.id, productId));
        }
      }
    } catch (variantError) {
      // If variant insertion fails, delete the product to maintain data integrity
      await db.delete(products).where(eq(products.id, productId));
      throw variantError; // Re-throw to be caught by outer catch
    }

    revalidatePath("/products");
    revalidatePath("/api/products");

    return { success: true, message: "Product added successfully" };
  } catch (error) {
    console.error("Error adding product:", error);

    // Check for unique constraint errors
    const uniqueError = parseUniqueConstraintError(error);
    if (uniqueError) {
      return { success: false, message: uniqueError };
    }

    // Check for other common database errors
    const errorObj = error as any;
    if (errorObj.code === "ER_BAD_NULL_ERROR") {
      const fieldMatch = errorObj.sqlMessage?.match(/Column '([^']+)' cannot be null/i);
      if (fieldMatch) {
        const fieldName = fieldMatch[1];
        const fieldNameMap: Record<string, string> = {
          img: "Image",
        };
        const friendlyName = fieldNameMap[fieldName] || fieldName;
        return {
          success: false,
          message: `${friendlyName} is required. Please provide a value.`,
        };
      }
      return {
        success: false,
        message: "A required field is missing. Please check all required fields.",
      };
    }

    const errorMessage =
      error instanceof Error
        ? error.message
        : "Failed to add product. Please ensure all required fields are filled correctly.";
    return { success: false, message: errorMessage };
  }
}

export async function editProduct(
  productId: number,
  formData: EditProductFormOutput,
) {
  try {
    await checkPermission("products", "edit");
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "You do not have permission to edit products",
    };
  }

  try {
    const moreImagesUrlsPromise =
      formData.moreImages?.map((file) => handleEditingImageUpload(file)) ?? [];

    const primaryImageUrlPromise = handleEditingImageUpload(
      formData.primaryImage,
    );

    const ogImageUrlPromise = handleEditingImageUpload(formData.ogImage);

    const [primaryImageUrl, ogImageUrl, ...moreImagesUrls] = await Promise.all([
      primaryImageUrlPromise,
      ogImageUrlPromise,
      ...moreImagesUrlsPromise,
    ]);

    const productData: NewProduct = {
      title: formData.name,
      supplierId: Number(formData.supplier),
      status: Number(formData.status ?? 0),
      superCatId: Number(formData.superCatId),
      subCatId: Number(formData.subCatId),
      childCatId:
        formData.childCatId === "null" ? null : Number(formData.childCatId),
      shelfLife: formData.shelfLife,
      img: primaryImageUrl,
      moreImages: moreImagesUrls,
      slugUrl: formData.slugUrl,
      canonicalUrl: formData.canonicalUrl,
      description: formData.description,
      focusKeywords: formData.focusKeyword,
      metaDescription: formData.metaDescription,
      ogDescription: formData.ogDescription,
      ogTitle: formData.ogTitle,
      ogImage: ogImageUrl,
      altName: formData.altName,
      structureData: formData.structuredData,
      cityId: Number(formData.variants[0].cityId), // db already using city with products that's why adding it
      canBeSubscribed: formData.canBeSubscribed,
    };

    const db = await getDb();

    // Check for duplicate slugUrl before updating (exclude current product)
    const existingProduct = await db
      .select({ id: products.id })
      .from(products)
      .where(
        and(
          eq(products.slugUrl, formData.slugUrl),
          ne(products.id, productId), // Exclude current product
        ),
      )
      .limit(1);

    if (existingProduct.length > 0) {
      return {
        success: false,
        message: "Slug URL must be unique. This slug URL already exists.",
      };
    }

    await db
      .update(products)
      .set(productData)
      .where(eq(products.id, productId));

    const productAttributesId: Record<string, number> = {
      fatContent: 1,
      solidsNonFat: 4,
      water: 5,
    };

    await Promise.all(
      Object.entries(formData.attributes ?? []).map(([key, value]) => {
        return db
          .update(productAttributeValues)
          .set({
            productId: productId,
            attributeId: productAttributesId[key],
            attributeValue: `${value}%`,
          } as NewProductAttributeValues)
          .where(
            and(
              eq(productAttributeValues.productId, productId),
              eq(productAttributeValues.attributeId, productAttributesId[key]),
            ),
          );
      }),
    );

    const variantUpdatePromises = formData.variants.map(async (variant) => {
      // Handle variant image upload (can be File or existing URL string)
      let variantImageUrl: string | null = null;
      if (variant.image) {
        if (typeof variant.image === "string") {
          variantImageUrl = variant.image;
        } else {
          variantImageUrl = await uploadImage(variant.image, "devTest");
        }
      }

      // Helper to safely convert to number, defaulting to 0
      const safeNumber = (value: any): number => {
        const num = Number(value);
        return isNaN(num) ? 0 : num;
      };

      const variantData: Partial<NewProductVariant> = {
        variantName: variant.name,
        quantity: variant.quantity.toString(),
        unit: variant.unit,
        packOf: variant.packOf ?? undefined,
        cityId: Number(variant.cityId),
        inventoryWithFarmlokal: safeNumber(variant.inventoryWithFarmlokal),
        inventoryWithRider: safeNumber(variant.inventoryWithRider),
        inventoryWithBrand: safeNumber(variant.inventoryWithBrand),
        expiryDate: variant.expiry ?? undefined,
        skuCode: variant.skuCode?.trim() || undefined,
        shippingWeight: variant.shippingWeight?.toString() || undefined,
        tax: variant.tax?.toString() || undefined,
        price: variant.price.toString(),
        costPrice: variant.costPrice.toString(),
        subscriptionPrice: variant.subscriptionPrice.toString(),
        subscriptionCostPrice: variant.subscriptionCostPrice.toString(),
        discount: variant.discount?.toString() || "0.00",
        image: variantImageUrl || undefined,
        // Sale settings
        saleEnabled: variant.sale?.enabled ? 1 : 0,
        saleType: variant.sale?.enabled ? variant.sale.type : undefined,
        salePercent:
          variant.sale?.enabled && variant.sale.type === "PERCENT"
            ? variant.sale.percent?.toString()
            : undefined,
        salePrice:
          variant.sale?.enabled && variant.sale.salePrice
            ? variant.sale.salePrice.toString()
            : undefined,
        saleSubscriptionPrice:
          variant.sale?.enabled && variant.sale.saleSubscriptionPrice
            ? variant.sale.saleSubscriptionPrice.toString()
            : undefined,
        saleStartDate: variant.sale?.enabled ? variant.sale.startDate : undefined,
        saleEndDate: variant.sale?.enabled ? variant.sale.endDate : undefined,
      };

      // Check if this is a new variant (no variantId) or existing variant (has variantId)
      if (variant.variantId) {
        // UPDATE existing variant
        const variantUpdatePromise = db
          .update(productVariations)
          .set(variantData)
          .where(eq(productVariations.id, variant.variantId));

        const membershipData: Partial<NewProductMembershipPricing> = {
          membershipId: 1,
          discountedPrice: variant.membersPrice.toString(),
          discountedSubscriptionPrice:
            variant.membersSubscriptionPrice.toString(),
        };

        const membershipUpdatePromise = db
          .update(productMembershipPricing)
          .set(membershipData)
          .where(
            and(
              eq(productMembershipPricing.productId, productId),
              eq(productMembershipPricing.variantId, variant.variantId),
              eq(productMembershipPricing.membershipId, variant.membershipId ?? 1),
            ),
          );

        return Promise.all([variantUpdatePromise, membershipUpdatePromise]);
      } else {
        // Helper to safely convert to number, defaulting to 0
        const safeNumber = (value: any): number => {
          const num = Number(value);
          return isNaN(num) ? 0 : num;
        };

        // INSERT new variant
        const newVariantData: NewProductVariant = {
          productId: productId,
          variantName: variant.name,
          quantity: variant.quantity.toString(),
          unit: variant.unit,
          packOf: variant.packOf ?? undefined,
          cityId: Number(variant.cityId),
          inventoryWithFarmlokal: safeNumber(variant.inventoryWithFarmlokal),
          inventoryWithRider: safeNumber(variant.inventoryWithRider),
          inventoryWithBrand: safeNumber(variant.inventoryWithBrand),
          expiryDate: variant.expiry ?? undefined,
          skuCode: variant.skuCode?.trim() || undefined,
          shippingWeight: variant.shippingWeight?.toString() || undefined,
          tax: variant.tax?.toString() || undefined,
          price: variant.price.toString(),
          costPrice: variant.costPrice.toString(),
          subscriptionPrice: variant.subscriptionPrice.toString(),
          subscriptionCostPrice: variant.subscriptionCostPrice.toString(),
          discount: variant.discount?.toString() || "0.00",
          image: variantImageUrl || undefined,
          // Sale settings
          saleEnabled: variant.sale?.enabled ? 1 : 0,
          saleType: variant.sale?.enabled ? variant.sale.type : undefined,
          salePercent:
            variant.sale?.enabled && variant.sale.type === "PERCENT"
              ? variant.sale.percent?.toString()
              : undefined,
          salePrice:
            variant.sale?.enabled && variant.sale.salePrice
              ? variant.sale.salePrice.toString()
              : undefined,
          saleSubscriptionPrice:
            variant.sale?.enabled && variant.sale.saleSubscriptionPrice
              ? variant.sale.saleSubscriptionPrice.toString()
              : undefined,
          saleStartDate: variant.sale?.enabled ? variant.sale.startDate : undefined,
          saleEndDate: variant.sale?.enabled ? variant.sale.endDate : undefined,
        };

        const [productVariantResult] = await db
          .insert(productVariations)
          .values(newVariantData);
        const newVariantId = productVariantResult.insertId;

        const membershipData: NewProductMembershipPricing = {
          productId: productId,
          variantId: newVariantId,
          membershipId: 1,
          discountedPrice: variant.membersPrice.toString(),
          discountedSubscriptionPrice:
            variant.membersSubscriptionPrice.toString(),
        };

        return db.insert(productMembershipPricing).values(membershipData);
      }
    });

    await Promise.all(variantUpdatePromises);

    revalidatePath("/products");
    revalidatePath("/api/products");
    revalidatePath(`/api/products/${productId}`);

    return { success: true, message: "Product updated successfully" };
  } catch (error) {
    console.error("Error editing product:", error);

    // Check for unique constraint errors
    const uniqueError = parseUniqueConstraintError(error);
    if (uniqueError) {
      return { success: false, message: uniqueError };
    }

    // Check for other common database errors
    const errorObj = error as any;
    if (errorObj.code === "ER_BAD_NULL_ERROR") {
      const fieldMatch = errorObj.sqlMessage?.match(/Column '([^']+)' cannot be null/i);
      if (fieldMatch) {
        const fieldName = fieldMatch[1];
        const fieldNameMap: Record<string, string> = {
          img: "Image",
        };
        const friendlyName = fieldNameMap[fieldName] || fieldName;
        return {
          success: false,
          message: `${friendlyName} is required. Please provide a value.`,
        };
      }
      return {
        success: false,
        message: "A required field is missing. Please check all required fields.",
      };
    }

    const errorMessage =
      error instanceof Error
        ? error.message
        : "Failed to update product. Please ensure all required fields are filled correctly.";
    return { 
      success: false, 
      message: errorMessage
    };
  }
}

export async function updateProductsStatus(
  productIds: number[],
  status: number,
) {
  try {
    await checkPermission("products", "edit");
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "You do not have permission to edit products",
    };
  }

  if (productIds.length === 0) {
    return { success: false, message: "No products selected" };
  }

  try {
    const db = await getDb();
    await db
      .update(products)
      .set({ status })
      .where(inArray(products.id, productIds));

    revalidatePath("/products");
    revalidatePath("/api/products");

    return {
      success: true,
      message: `Successfully updated status for ${productIds.length} product(s)`,
    };
  } catch (error) {
    console.error(error);
    return { success: false, message: "Failed to update product status" };
  }
}

export async function markProductsOutOfStock(productIds: number[]) {
  try {
    await checkPermission("products", "edit");
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "You do not have permission to edit products",
    };
  }

  if (productIds.length === 0) {
    return { success: false, message: "No products selected" };
  }

  try {
    const db = await getDb();
    
    // Set all three inventory values to 0 for all variants of selected products
    await db
      .update(productVariations)
      .set({
        inventoryWithFarmlokal: 0,
        inventoryWithRider: 0,
        inventoryWithBrand: 0,
      })
      .where(inArray(productVariations.productId, productIds));

    revalidatePath("/products");
    revalidatePath("/api/products");

    return {
      success: true,
      message: `Successfully marked ${productIds.length} product(s) as out of stock`,
    };
  } catch (error) {
    console.error(error);
    return { success: false, message: "Failed to mark products as out of stock" };
  }
}
