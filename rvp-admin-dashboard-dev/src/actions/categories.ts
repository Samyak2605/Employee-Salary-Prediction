"use server";

import { verifySession, checkPermission } from "@/data-access/admin";
import { getDb } from "@/db";
import {
  childCategories,
  NewChildCategory,
  NewSubCategory,
  NewSuperCategory,
  subCategories,
  superCategories,
} from "@/db/schema";
import {
  CategoryFormOutput,
  EditCategoryFormOutput,
} from "@/form-schemas/categories";
import { handleEditingImageUpload } from "@/lib/utils";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { uploadImage } from "./s3-image";

export async function addSuperCategory(formData: CategoryFormOutput) {
  try {
    await checkPermission("categories", "add");
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "You do not have permission to add categories",
    };
  }

  try {
    const categoryImagePromise = uploadImage(formData.img, "devTest");
    const ogImagePromise = uploadImage(formData.ogImage, "devTest");

    const [categoryImageURL, ogImageURL] = await Promise.all([
      categoryImagePromise,
      ogImagePromise,
    ]);

    const superCategory: NewSuperCategory = {
      name: formData.title,
      description: formData.description,
      img: categoryImageURL,
      status: Number(formData.status),
      order: 100,
      metaDescription: formData.metaDescription,
      slugUrl: formData.slugUrl,
      focusKeyword: formData.focusKeyword,
      structuredData: formData.structuredData,
      ogTitle: formData.ogTitle,
      ogDescription: formData.ogDescription,
      ogImage: ogImageURL,
      canonicalUrl: formData.canonicalUrl,
    };

    const db = await getDb();
    await db.insert(superCategories).values(superCategory);

    revalidatePath("/categories");

    return { success: true, message: "Super Category added successfully" };
  } catch (err) {
    console.error("Failed to add super category: ", err);
    return { success: false, message: "Failed to add super category" };
  }
}

export async function addSubCategory(
  formData: CategoryFormOutput,
  superCategoryId: number,
) {
  try {
    await checkPermission("categories", "add");
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "You do not have permission to add categories",
    };
  }

  try {
    const categoryImagePromise = uploadImage(formData.img, "devTest");
    const ogImagePromise = uploadImage(formData.ogImage, "devTest");

    const [categoryImageURL, ogImageURL] = await Promise.all([
      categoryImagePromise,
      ogImagePromise,
    ]);

    const subCategory: NewSubCategory = {
      name: formData.title,
      description: formData.description,
      superCategoryId,
      img: categoryImageURL,
      status: Number(formData.status),
      order: 100,
      metaDescription: formData.metaDescription,
      slugUrl: formData.slugUrl,
      focusKeyword: formData.focusKeyword,
      structuredData: formData.structuredData,
      ogTitle: formData.ogTitle,
      ogDescription: formData.ogDescription,
      ogImage: ogImageURL,
      canonicalUrl: formData.canonicalUrl,
    };

    const db = await getDb();
    await db.insert(subCategories).values(subCategory);

    revalidatePath("/categories");

    return { success: true, message: "Sub Category added successfully" };
  } catch (err) {
    console.error("Failed to add sub category: ", err);
    return { success: false, message: "Failed to add sub category" };
  }
}

export async function addChildCategory(
  formData: CategoryFormOutput,
  subCategoryId: number,
) {
  try {
    await checkPermission("categories", "add");
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "You do not have permission to add categories",
    };
  }

  try {
    const categoryImagePromise = uploadImage(formData.img, "devTest");
    const ogImagePromise = uploadImage(formData.ogImage, "devTest");

    const [categoryImageURL, ogImageURL] = await Promise.all([
      categoryImagePromise,
      ogImagePromise,
    ]);

    const childCategory: NewChildCategory = {
      name: formData.title,
      description: formData.description,
      subCategoryId,
      img: categoryImageURL,
      status: Number(formData.status),
      order: 100,
      metaDescription: formData.metaDescription,
      slugUrl: formData.slugUrl,
      focusKeyword: formData.focusKeyword,
      structuredData: formData.structuredData,
      ogTitle: formData.ogTitle,
      ogDescription: formData.ogDescription,
      ogImage: ogImageURL,
      canonicalUrl: formData.canonicalUrl,
    };

    const db = await getDb();
    await db.insert(childCategories).values(childCategory);

    revalidatePath("/categories");

    return { success: true, message: "Child Category added successfully" };
  } catch (err) {
    console.error("Failed to add child category: ", err);
    return { success: false, message: "Failed to add child category" };
  }
}

export async function editSuperCategory(
  formData: EditCategoryFormOutput,
  superCategoryId: number,
) {
  if (!superCategoryId) {
    return { success: false, message: "Failed to edit super category" };
  }

  try {
    await checkPermission("categories", "edit");
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "You do not have permission to edit categories",
    };
  }

  try {
    const categoryImagePromise = handleEditingImageUpload(formData.img);
    const ogImagePromise = handleEditingImageUpload(formData.ogImage);

    const [categoryImageURL, ogImageURL] = await Promise.all([
      categoryImagePromise,
      ogImagePromise,
    ]);

    const superCategory: Partial<NewSuperCategory> = {
      name: formData.title,
      description: formData.description,
      img: categoryImageURL,
      status: Number(formData.status),
      metaDescription: formData.metaDescription,
      slugUrl: formData.slugUrl,
      focusKeyword: formData.focusKeyword,
      structuredData: formData.structuredData,
      ogTitle: formData.ogTitle,
      ogDescription: formData.ogDescription,
      ogImage: ogImageURL,
      canonicalUrl: formData.canonicalUrl,
    };

    const db = await getDb();
    await db
      .update(superCategories)
      .set(superCategory)
      .where(eq(superCategories.id, superCategoryId));

    revalidatePath("/categories");

    return { success: true, message: "Super Category edited successfully" };
  } catch (err) {
    console.error("Failed to edit super category: ", err);
    return { success: false, message: "Failed to edit super category" };
  }
}

export async function editSubCategory(
  formData: EditCategoryFormOutput,
  subCategoryId: number,
) {
  if (!subCategoryId) {
    return { success: false, message: "Failed to edit sub category" };
  }

  try {
    await checkPermission("categories", "edit");
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "You do not have permission to edit categories",
    };
  }

  try {
    const categoryImagePromise = handleEditingImageUpload(formData.img);
    const ogImagePromise = handleEditingImageUpload(formData.ogImage);

    const [categoryImageURL, ogImageURL] = await Promise.all([
      categoryImagePromise,
      ogImagePromise,
    ]);

    const subCategory: Partial<NewSubCategory> = {
      name: formData.title,
      description: formData.description,
      img: categoryImageURL,
      status: Number(formData.status),
      metaDescription: formData.metaDescription,
      slugUrl: formData.slugUrl,
      focusKeyword: formData.focusKeyword,
      structuredData: formData.structuredData,
      ogTitle: formData.ogTitle,
      ogDescription: formData.ogDescription,
      ogImage: ogImageURL,
      canonicalUrl: formData.canonicalUrl,
    };

    const db = await getDb();
    await db
      .update(subCategories)
      .set(subCategory)
      .where(eq(subCategories.id, subCategoryId));

    revalidatePath("/categories");

    return { success: true, message: "Sub Category edited successfully" };
  } catch (err) {
    console.error("Failed to edit sub category: ", err);
    return { success: false, message: "Failed to edit sub category" };
  }
}

export async function editChildCategory(
  formData: EditCategoryFormOutput,
  childCategoryId: number,
) {
  if (!childCategoryId) {
    return { success: false, message: "Failed to edit child category" };
  }

  try {
    await checkPermission("categories", "edit");
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "You do not have permission to edit categories",
    };
  }

  try {
    const categoryImagePromise = handleEditingImageUpload(formData.img);
    const ogImagePromise = handleEditingImageUpload(formData.ogImage);

    const [categoryImageURL, ogImageURL] = await Promise.all([
      categoryImagePromise,
      ogImagePromise,
    ]);

    const childCategory: Partial<NewChildCategory> = {
      name: formData.title,
      description: formData.description,
      img: categoryImageURL,
      status: Number(formData.status),
      metaDescription: formData.metaDescription,
      slugUrl: formData.slugUrl,
      focusKeyword: formData.focusKeyword,
      structuredData: formData.structuredData,
      ogTitle: formData.ogTitle,
      ogDescription: formData.ogDescription,
      ogImage: ogImageURL,
      canonicalUrl: formData.canonicalUrl,
    };

    const db = await getDb();
    await db
      .update(childCategories)
      .set(childCategory)
      .where(eq(childCategories.id, childCategoryId));

    revalidatePath("/categories");

    return { success: true, message: "Child Category edited successfully" };
  } catch (err) {
    console.error("Failed to edit child category: ", err);
    return { success: false, message: "Failed to edit child category" };
  }
}

export async function deleteSuperCategory(superCatId: number) {
  try {
    await checkPermission("categories", "delete");
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "You do not have permission to delete categories",
    };
  }

  try {
    const db = await getDb();
    await db.delete(superCategories).where(eq(superCategories.id, superCatId));

    revalidatePath("/categories");

    return {
      success: true,
      message: "Super category deleted successfully.",
    };
  } catch (err) {
    console.error("Failed to delete super category: ", err);
    return {
      success: false,
      message: "Failed to delete super category.",
    };
  }
}

export async function deleteSubCategory(subCatId: number) {
  try {
    await checkPermission("categories", "delete");
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "You do not have permission to delete categories",
    };
  }

  try {
    const db = await getDb();
    await db.delete(subCategories).where(eq(subCategories.id, subCatId));

    revalidatePath("/categories");

    return {
      success: true,
      message: "Sub category deleted successfully.",
    };
  } catch (err) {
    console.error("Failed to delete sub category: ", err);
    return {
      success: false,
      message: "Failed to delete sub category.",
    };
  }
}

export async function deleteChildCategory(childCatId: number) {
  try {
    await checkPermission("categories", "delete");
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "You do not have permission to delete categories",
    };
  }

  try {
    const db = await getDb();
    await db.delete(childCategories).where(eq(childCategories.id, childCatId));

    revalidatePath("/categories");

    return {
      success: true,
      message: "Child category deleted successfully.",
    };
  } catch (err) {
    console.error("Failed to delete child category: ", err);
    return {
      success: false,
      message: "Failed to delete child category.",
    };
  }
}
