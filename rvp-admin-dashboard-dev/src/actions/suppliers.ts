"use server";

import { verifySession, checkPermission } from "@/data-access/admin";
import { getDb } from "@/db";
import { farmAddresses } from "@/db/schema/suppliers/farm-addresses";
import { farms, NewFarm } from "@/db/schema/suppliers/farms";
import { media } from "@/db/schema/suppliers/media";
import { NewPhone, phones } from "@/db/schema/suppliers/phones";
import { supplierAttributeValues } from "@/db/schema/suppliers/supplier-attribute-values";
import { supplierPhones } from "@/db/schema/suppliers/supplier-phones";
import { NewSupplier, suppliers } from "@/db/schema/suppliers/suppliers";
import { addresses, NewAddress } from "@/db/schema/users/addresses";
import {
  EditFarmFormData,
  EditSupplierFormOutput,
  FarmFormData,
  SupplierAttributesFormType,
  SupplierFormOutput,
} from "@/form-schemas/supplier";
import { handleEditingImageUpload } from "@/lib/utils";
import { and, eq, ne, or } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { uploadImage } from "./s3-image";
import { supplierAddresses } from "@/db/schema/suppliers/supplier-addresses";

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
        number: "Phone Number",
        phone: "Phone Number",
      };
      const friendlyName = fieldNameMap[fieldName] || fieldName.replace(/_/g, " ");
      return `${friendlyName} must be unique. This value already exists.`;
    }
    return "This value already exists. Please use a unique value.";
  }

  return null;
}

export async function addSupplier(formData: SupplierFormOutput) {
  try {
    await checkPermission("suppliers", "add");
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "You do not have permission to add suppliers",
    };
  }

  const imageURLPromise = formData.images.map((img) =>
    uploadImage(img, "devTest"),
  );
  const documentProofPromise = formData.documentProof
    ? uploadImage(formData.documentProof, "devTest")
    : Promise.resolve(null);
  const ogImagePromise = formData.ogImage
    ? uploadImage(formData.ogImage, "devTest")
    : Promise.resolve(null);

  const [imagesURL, documentProofURL, ogImageURL] = await Promise.all([
    Promise.all(imageURLPromise),
    documentProofPromise,
    ogImagePromise,
  ]);

  const supplier: NewSupplier = {
    name: formData.name,
    status: Number(formData.status),
    image: imagesURL[0],
    moreImages: imagesURL.slice(1),
    supplierType: formData.supplierType,
    businessType: formData.businessType,
    description: formData.description,
    averageRating: formData.rating?.toString(),
    documentType: formData.documentType,
    documentProof: documentProofURL,
    verificationStatus: formData.verificationStatus,
    verificationComments: formData.verificationComments,
    otherDetails: formData.otherDetails,
    // SEO Fields
    slugUrl: formData.slugUrl,
    canonicalUrl: formData.canonicalUrl,
    focusKeywords: formData.focusKeyword,
    metaDescription: formData.metaDescription,
    ogDescription: formData.ogDescription,
    ogTitle: formData.ogTitle,
    altName: formData.altName,
    structuredData: formData.structuredData,
    ogImage: ogImageURL,
  };

  const address: NewAddress = {
    type: formData.addressType,
    formatted: formData.address,
    houseNumber: formData.houseNumber,
    floor: formData.floor,
    building: formData.building,
    landmark: formData.landmark,
    regionId: Number(formData.regionId),
    city: formData.city,
    pincode: Number(formData.pincode),
  };

  try {
    const db = await getDb();

    // Check for duplicate slugUrl before inserting (if provided)
    if (formData.slugUrl) {
      const existingSupplierBySlug = await db
        .select({ id: suppliers.id })
        .from(suppliers)
        .where(eq(suppliers.slugUrl, formData.slugUrl))
        .limit(1);

      if (existingSupplierBySlug.length > 0) {
        return {
          success: false,
          message: "Slug URL must be unique. This slug URL already exists.",
        };
      }
    }

    // Check for duplicate phone number before inserting
    const existingPhone = await db
      .select({ id: phones.id })
      .from(phones)
      .innerJoin(supplierPhones, eq(phones.id, supplierPhones.phoneId))
      .where(eq(phones.number, formData.phone.toString()))
      .limit(1);

    if (existingPhone.length > 0) {
      return {
        success: false,
        message: "Phone Number must be unique. This phone number already exists.",
      };
    }

    const [supplierResult] = await db.insert(suppliers).values(supplier);
    const supplierId = supplierResult.insertId;

    const [supplierAddressResult] = await db.insert(addresses).values(address);
    const addressId = supplierAddressResult.insertId;

    await db.insert(supplierAddresses).values({
      supplierId,
      addressId,
    });

    const [phoneResult] = await db.insert(phones).values({
      code: "91",
      supplierId,
      number: formData.phone.toString(),
    } as NewPhone);
    const phoneId = phoneResult.insertId;

    await db.insert(supplierPhones).values({
      supplierId,
      phoneId,
    });

    revalidatePath("/suppliers");
    revalidatePath("/api/suppliers");

    return { success: true, message: "Supplier added successfully" };
  } catch (error) {
    console.error("Error adding supplier:", error);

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
          image_url: "Image",
          number: "Phone Number",
        };
        const friendlyName = fieldNameMap[fieldName] || fieldName.replace(/_/g, " ");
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
        : "Failed to add supplier. Please ensure all required fields are filled correctly.";
    return { success: false, message: errorMessage };
  }
}

export async function editSupplier(
  supplierId: number,
  formData: EditSupplierFormOutput,
) {
  try {
    await checkPermission("suppliers", "edit");
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "You do not have permission to edit suppliers",
    };
  }

  const imageURLPromise = formData.images.map((img) =>
    handleEditingImageUpload(img),
  );
  const documentProofPromise = formData.documentProof
    ? handleEditingImageUpload(formData.documentProof)
    : Promise.resolve(null);
  const ogImagePromise = formData.ogImage
    ? handleEditingImageUpload(formData.ogImage)
    : Promise.resolve(null);

  const [imagesURL, documentProofURL, ogImageURL] = await Promise.all([
    Promise.all(imageURLPromise),
    documentProofPromise,
    ogImagePromise,
  ]);

  const supplier: NewSupplier = {
    name: formData.name,
    status: Number(formData.status),
    image: imagesURL[0],
    moreImages: imagesURL.slice(1),
    documentType: formData.documentType,
    documentProof: documentProofURL,
    supplierType: formData.supplierType,
    businessType: formData.businessType,
    description: formData.description,
    averageRating: formData.rating?.toString(),
    verificationStatus: formData.verificationStatus,
    verificationComments: formData.verificationComments,
    otherDetails: formData.otherDetails,
    // SEO Fields
    slugUrl: formData.slugUrl,
    canonicalUrl: formData.canonicalUrl,
    focusKeywords: formData.focusKeyword,
    metaDescription: formData.metaDescription,
    ogDescription: formData.ogDescription,
    ogTitle: formData.ogTitle,
    altName: formData.altName,
    structuredData: formData.structuredData,
    ogImage: ogImageURL,
  };

  const address: NewAddress = {
    type: formData.addressType,
    formatted: formData.address,
    houseNumber: formData.houseNumber,
    floor: formData.floor,
    building: formData.building,
    landmark: formData.landmark,
    regionId: Number(formData.regionId),
    city: formData.city,
    pincode: Number(formData.pincode),
  };

  try {
    const db = await getDb();

    // Check for duplicate slugUrl before updating (if provided, exclude current supplier)
    if (formData.slugUrl) {
      const existingSupplierBySlug = await db
        .select({ id: suppliers.id })
        .from(suppliers)
        .where(
          and(
            eq(suppliers.slugUrl, formData.slugUrl),
            ne(suppliers.id, supplierId), // Exclude current supplier
          ),
        )
        .limit(1);

      if (existingSupplierBySlug.length > 0) {
        return {
          success: false,
          message: "Slug URL must be unique. This slug URL already exists.",
        };
      }
    }

    // Check for duplicate phone number before updating (exclude current supplier's phone)
    const existingPhone = await db
      .select({ id: phones.id })
      .from(phones)
      .innerJoin(supplierPhones, eq(phones.id, supplierPhones.phoneId))
      .where(
        and(
          eq(phones.number, formData.phone.toString()),
          ne(supplierPhones.supplierId, supplierId), // Exclude current supplier
        ),
      )
      .limit(1);

    if (existingPhone.length > 0) {
      return {
        success: false,
        message: "Phone Number must be unique. This phone number already exists.",
      };
    }

    await db
      .update(suppliers)
      .set(supplier)
      .where(eq(suppliers.id, supplierId));

    const [{ addressId }] = await db
      .select({ addressId: addresses.id })
      .from(addresses)
      .innerJoin(
        supplierAddresses,
        eq(supplierAddresses.addressId, addresses.id),
      )
      .where(eq(supplierAddresses.supplierId, supplierId));

    await db.update(addresses).set(address).where(eq(addresses.id, addressId));

    const [{ phoneId }] = await db
      .select({ phoneId: phones.id })
      .from(phones)
      .innerJoin(supplierPhones, eq(phones.id, supplierPhones.phoneId))
      .where(eq(supplierPhones.supplierId, supplierId));

    await db
      .update(phones)
      .set({ number: formData.phone.toString() })
      .where(eq(phones.id, phoneId));

    revalidatePath("/suppliers");
    revalidatePath("/api/suppliers");

    return { success: true, message: "Supplier edited successfully" };
  } catch (error) {
    console.error("Error editing supplier:", error);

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
          image_url: "Image",
          number: "Phone Number",
        };
        const friendlyName = fieldNameMap[fieldName] || fieldName.replace(/_/g, " ");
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
        : "Failed to update supplier. Please ensure all required fields are filled correctly.";
    return { success: false, message: errorMessage };
  }
}

export async function deleteSupplier(supplierId: number) {
  try {
    await checkPermission("suppliers", "delete");
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "You do not have permission to delete suppliers",
    };
  }

  try {
    const db = await getDb();
    await db.delete(suppliers).where(eq(suppliers.id, supplierId));

    revalidatePath("/suppliers");
    revalidatePath("/api/suppliers");

    return { success: true, message: "Supplier deleted successfully" };
  } catch (error) {
    console.error("Failed to delete supplier:", error);
    return { success: false, message: "Failed to delete supplier" };
  }
}

export async function addSupplierAttributes(
  supplierId: number,
  formData: SupplierAttributesFormType,
) {
  try {
    await checkPermission("suppliers", "edit");
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "You do not have permission to edit suppliers",
    };
  }

  const attributeId: Record<string, number> = {
    aadharVerified: 1,
    cowQuantity: 4,
    buffaloQuantity: 5,
    chickenQuantity: 6,
    roosterQuantity: 7,
    goatQuantity: 9,
  };

  try {
    const db = await getDb();

    await Promise.all(
      Object.entries(formData).map(([attribute, attributeValue]) =>
        db.insert(supplierAttributeValues).values({
          supplierId,
          attributeId: attributeId[attribute],
          attributeValue,
        }),
      ),
    );

    revalidatePath(`/suppliers/${supplierId}`);
    revalidatePath(`/api/suppliers/${supplierId}/attributes`);

    return { success: true, message: "Supplier attributes added successfully" };
  } catch (error) {
    console.error("Failed to add supplier attributes:", error);
    return { success: false, message: "Failed to add supplier attributes" };
  }
}

export async function editSupplierAttributes(
  supplierId: number,
  formData: SupplierAttributesFormType,
) {
  try {
    await checkPermission("suppliers", "edit");
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "You do not have permission to edit suppliers",
    };
  }

  const attributeId: Record<string, number> = {
    aadharVerified: 1,
    cowQuantity: 4,
    buffaloQuantity: 5,
    chickenQuantity: 6,
    roosterQuantity: 7,
    goatQuantity: 9,
  };

  try {
    const db = await getDb();

    await Promise.all(
      Object.entries(formData).map(([attribute, attributeValue]) =>
        db
          .update(supplierAttributeValues)
          .set({
            attributeId: attributeId[attribute],
            attributeValue,
          })
          .where(
            and(
              eq(supplierAttributeValues.supplierId, supplierId),
              eq(supplierAttributeValues.attributeId, attributeId[attribute]),
            ),
          ),
      ),
    );

    revalidatePath(`/suppliers/${supplierId}`);
    revalidatePath(`/api/suppliers/${supplierId}/attributes`);

    return {
      success: true,
      message: "Supplier attributes edited successfully",
    };
  } catch (error) {
    console.error("Failed to add supplier attributes:", error);
    return { success: false, message: "Failed to add supplier attributes" };
  }
}

export async function addSupplierFarm(
  supplierId: number,
  formData: FarmFormData,
) {
  try {
    await checkPermission("suppliers", "edit");
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "You do not have permission to edit suppliers",
    };
  }

  let imagesURL: string[] = [];

  if (formData.images) {
    imagesURL = await Promise.all(
      formData.images.map((img) => uploadImage(img, "devTest")),
    );
  }

  const farm: NewFarm = {
    supplierId,
    status: Number(formData.status),
    farmName: formData.farmName,
    totalCattleCount: Number(formData.totalCattleCount ?? 0),
    cattleBreeds: formData.cattleBreeds?.join(","),
    milkProductionCapacity: Number(formData.milkProductionCapacity ?? 0),
    farmVisitSupported: Number(formData.farmVisitSupported ?? 0),
    farmVisitActive: Number(formData.farmVisitActive ?? 0),
    farmVisitHours: `${formData.farmVisitStartHours} - ${formData.farmVisitEndHours}`,
  };

  const address: NewAddress = {
    type: formData.addressType,
    formatted: formData.address,
    houseNumber: formData.houseNumber,
    floor: formData.floor,
    building: formData.building,
    landmark: formData.landmark,
    regionId: Number(formData.regionId),
    city: formData.city,
    pincode: Number(formData.pincode),
  };

  try {
    const db = await getDb();
    const [{ id: farmId }] = await db.insert(farms).values(farm).$returningId();
    const [{ id: addressId }] = await db
      .insert(addresses)
      .values(address)
      .$returningId();
    await db.insert(farmAddresses).values({
      supplierId,
      farmId,
      addressId,
    });

    await Promise.all(
      imagesURL.map((image) =>
        db.insert(media).values({
          imagePath: image,
          linkedEntityId: farmId,
          linkedEntityType: "Supplier_Farm",
        }),
      ),
    );

    revalidatePath(`/suppliers/${supplierId}`);
    revalidatePath(`/api/suppliers/${supplierId}/farms`);

    return { success: true, message: "Supplier farm added successfully" };
  } catch (error) {
    console.error("Failed to add supplier farm:", error);
    return { success: false, message: "Failed to add supplier farm" };
  }
}

export async function editSupplierFarm(
  supplierId: number,
  farmId: number,
  formData: EditFarmFormData,
) {
  await verifySession();

  let imagesURL: string[] = [];

  if (formData.images) {
    imagesURL = await Promise.all(
      formData.images.map((img) => handleEditingImageUpload(img)),
    );
  }

  const farm: NewFarm = {
    supplierId,
    status: Number(formData.status),
    farmName: formData.farmName,
    totalCattleCount: Number(formData.totalCattleCount ?? 0),
    cattleBreeds: formData.cattleBreeds?.join(","),
    milkProductionCapacity: Number(formData.milkProductionCapacity ?? 0),
    farmVisitSupported: Number(formData.farmVisitSupported ?? 0),
    farmVisitActive: Number(formData.farmVisitActive ?? 0),
    farmVisitHours: `${formData.farmVisitStartHours} - ${formData.farmVisitEndHours}`,
  };

  const address: NewAddress = {
    type: formData.addressType,
    formatted: formData.address,
    houseNumber: formData.houseNumber,
    floor: formData.floor,
    building: formData.building,
    landmark: formData.landmark,
    regionId: Number(formData.regionId),
    city: formData.city,
    pincode: Number(formData.pincode),
  };

  try {
    const db = await getDb();

    await db.update(farms).set(farm).where(eq(farms.id, farmId));
    const [{ addressId }] = await db
      .select({ addressId: addresses.id })
      .from(addresses)
      .innerJoin(farmAddresses, eq(addresses.id, farmAddresses.addressId))
      .where(
        and(
          eq(farmAddresses.supplierId, supplierId),
          eq(farmAddresses.farmId, farmId),
        ),
      );

    await db.update(addresses).set(address).where(eq(addresses.id, addressId));

    await db
      .delete(media)
      .where(
        and(
          eq(media.linkedEntityId, farmId),
          eq(media.linkedEntityType, "Supplier_Farm"),
        ),
      );

    await Promise.all(
      imagesURL.map((image) =>
        db.insert(media).values({
          imagePath: image,
          linkedEntityId: farmId,
          linkedEntityType: "Supplier_Farm",
        }),
      ),
    );

    revalidatePath(`/suppliers/${supplierId}`);
    revalidatePath(`/api/suppliers/${supplierId}/farms`);

    return { success: true, message: "Supplier farm edited successfully" };
  } catch (error) {
    console.error("Failed to edit supplier farm:", error);
    return { success: false, message: "Failed to edit supplier farm" };
  }
}

export async function deleteSupplierFarm(supplierId: number, farmId: number) {
  try {
    await checkPermission("suppliers", "edit");
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "You do not have permission to edit suppliers",
    };
  }

  const conditions = [];
  conditions.push(eq(suppliers.id, supplierId));
  conditions.push(eq(farms.id, farmId));

  try {
    const db = await getDb();
    await db.delete(farms).where(and(...conditions));

    revalidatePath("/suppliers");
    revalidatePath("/api/suppliers");

    return { success: true, message: "Supplier farm deleted successfully" };
  } catch (error) {
    console.error("Failed to delete supplier:", error);
    return { success: false, message: "Failed to delete supplier" };
  }
}
