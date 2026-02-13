"use server";

import { getDb } from "@/db";
import { heroBanner } from "@/db/schema/misc/hero-banner";
import { BannerFormData } from "@/form-schemas/banner";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { uploadImage } from "./s3-image";
import { checkPermission } from "@/data-access/admin";

export interface ActionResponse {
  success: boolean;
  message: string;
}


export async function addBanner(formData: BannerFormData): Promise<ActionResponse> {
  try {
    await checkPermission("banners", "add");
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "You do not have permission to add banners",
    };
  }

  try {
    const imgFile = formData.img as File;
    const key = (await uploadImage(imgFile, "devTest")) as string;

    if (!key) {
      throw Error("Failed to upload image");
    }

    const db = await getDb();

    await db.insert(heroBanner).values({
      img: key,
      url: formData.url,
      type: formData.type,
      status: Number(formData.status),
    });

    revalidatePath("/banners");
    revalidatePath("/api/banners");

    return { success: true, message: "Banner added successfully" };
  } catch (err) {
    console.error(err);
    return { success: false, message: err instanceof Error ? err.message : "Failed to add banner" };
  }
}

export async function changeBannerStatus(
  id: number,
  status: BannerFormData["status"],
): Promise<ActionResponse> {
  try {
    await checkPermission("banners", "edit");
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "You do not have permission to edit banners",
    };
  }

  try {
    const db = await getDb();
    await db
      .update(heroBanner)
      .set({ status: Number(status) })
      .where(eq(heroBanner.id, id));

    revalidatePath("/banners");
    revalidatePath("/api/banners");

    return { success: true, message: "Banner status changed successfully" };
  } catch (err) {
    console.error(err);
    return { success: false, message: err instanceof Error ? err.message : "Failed to change banner status" };
  }
}

export async function editBanner(bannerId: number, formData: BannerFormData): Promise<ActionResponse> {
  try {
    await checkPermission("banners", "edit");
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "You do not have permission to edit banners",
    };
  }

  try {
    const imgFile = formData.img as File;
    const key = (await uploadImage(imgFile, "devTest")) as string;

    if (!key) {
      throw Error("Failed to upload image");
    }

    const db = await getDb();

    await db
      .update(heroBanner)
      .set({
        img: key,
        url: formData.url,
        type: formData.type,
        status: Number(formData.status),
      })
      .where(eq(heroBanner.id, bannerId));

    revalidatePath("/banners");
    revalidatePath("/api/banners");

    return { success: true, message: "Banner updated successfully" };
  } catch (err) {
    console.error(err);
    return { success: false, message: err instanceof Error ? err.message : "Failed to update banner" };
  }
}

export async function deleteBanner(bannerId: number): Promise<ActionResponse> {
  try {
    await checkPermission("banners", "delete");
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "You do not have permission to delete banners",
    };
  }

  try {
    const db = await getDb();
    await db.delete(heroBanner).where(eq(heroBanner.id, bannerId));

    revalidatePath("/banners");
    revalidatePath("/api/banners");

    return { success: true, message: "Banner deleted successfully" };
  } catch (err) {
    console.error(err);
    return { success: false, message: err instanceof Error ? err.message : "Failed to delete banner" };
  }
}


