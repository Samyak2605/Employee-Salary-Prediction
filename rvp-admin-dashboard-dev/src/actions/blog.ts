"use server";

import { getDb } from "@/db";
import { blogs, NewBlog } from "@/db/schema/blogs/blog";
import type {
  AddBlogFormOutput,
  EditBlogFormOutput,
} from "@/form-schemas/blog";
import { eq } from "drizzle-orm";
import { checkPermission } from "@/data-access/admin";
import { uploadImage } from "./s3-image";

export async function addBlog(data: AddBlogFormOutput) {
  try {
    await checkPermission("blogs", "add");
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "You do not have permission to add blogs",
    };
  }

  try {
    let primaryImageURL = "";
    let ogImageURL = "";
    
    // Upload primary image if provided
    if (data.primaryImage instanceof File) {
      primaryImageURL = await uploadImage(data.primaryImage, "devTest");
    } else if (typeof data.primaryImage === "string" && data.primaryImage) {
      primaryImageURL = data.primaryImage;
    }
    
    // Upload OG image if provided
    if (data.ogImage instanceof File) {
      ogImageURL = await uploadImage(data.ogImage, "devTest");
    } else if (typeof data.ogImage === "string" && data.ogImage) {
      ogImageURL = data.ogImage;
    }

    // Parse structured data if it's a string
    let structuredData = null;
    if (data.structuredDataMarkup) {
      try {
        structuredData = JSON.parse(data.structuredDataMarkup);
      } catch (e) {
        console.error("Failed to parse structured data:", e);
        return { success: false, message: "Invalid JSON in structured data" };
      }
    }

    const blog: NewBlog = {
      focusKeywords: data.focusKeywords,
      metaDescription: data.metaDescription,
      titleTag: data.titleTag,
      urlSlug: data.urlSlug,
      structuredDataMarkup: structuredData,
      ogTitle: data.ogTitle,
      ogDescription: data.ogDescription,
      ogType: data.ogType,
      ogSiteName: data.ogSiteName,
      primaryImage: primaryImageURL || null,
      ogImage: ogImageURL || null,
      ogUrl: data.ogUrl,
      canonicalUrl: data.canonicalUrl || null,
      xTitle: data.xTitle,
      xDescription: data.xDescription,
      shortDescription: data.shortDescription,
      markdownContent: data.markdownContent,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const db = await getDb();
    await db.insert(blogs).values(blog);

    return { success: true, message: "Blog added successfully" };
  } catch (error) {
    console.error("Error adding blog:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Failed to add blog",
    };
  }
}

export async function updateBlog(
  blogId: number,
  data: EditBlogFormOutput,
) {
  try {
    await checkPermission("blogs", "edit");
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "You do not have permission to edit blogs",
    };
  }

  try {
    let primaryImageURL: string | null = null;
    let ogImageURL: string | null = null;
    
    // Upload primary image if it's a new file
    if (data.primaryImage instanceof File) {
      primaryImageURL = await uploadImage(data.primaryImage, "devTest");
    } else if (typeof data.primaryImage === "string" && data.primaryImage) {
      primaryImageURL = data.primaryImage;
    }
    
    // Upload OG image if it's a new file
    if (data.ogImage instanceof File) {
      ogImageURL = await uploadImage(data.ogImage, "devTest");
    } else if (typeof data.ogImage === "string" && data.ogImage) {
      ogImageURL = data.ogImage;
    }

    // Parse structured data if it's a string
    let structuredData = null;
    if (data.structuredDataMarkup) {
      try {
        structuredData = JSON.parse(data.structuredDataMarkup);
      } catch (e) {
        console.error("Failed to parse structured data:", e);
        return { success: false, message: "Invalid JSON in structured data" };
      }
    }

    // Build update object - only include fields that are provided
    const updateData: Partial<NewBlog> = {
      updatedAt: new Date(),
    };

    if (data.focusKeywords !== undefined)
      updateData.focusKeywords = data.focusKeywords;
    if (data.metaDescription !== undefined)
      updateData.metaDescription = data.metaDescription;
    if (data.titleTag !== undefined) updateData.titleTag = data.titleTag;
    if (data.urlSlug !== undefined) updateData.urlSlug = data.urlSlug;
    if (structuredData !== null)
      updateData.structuredDataMarkup = structuredData;
    if (data.ogTitle !== undefined) updateData.ogTitle = data.ogTitle;
    if (data.ogDescription !== undefined)
      updateData.ogDescription = data.ogDescription;
    if (data.ogType !== undefined) updateData.ogType = data.ogType;
    if (data.ogSiteName !== undefined) updateData.ogSiteName = data.ogSiteName;
    if (primaryImageURL !== null) updateData.primaryImage = primaryImageURL;
    if (ogImageURL !== null) updateData.ogImage = ogImageURL;
    if (data.ogUrl !== undefined) updateData.ogUrl = data.ogUrl;
    if (data.canonicalUrl !== undefined) updateData.canonicalUrl = data.canonicalUrl || null;
    if (data.xTitle !== undefined) updateData.xTitle = data.xTitle;
    if (data.xDescription !== undefined) updateData.xDescription = data.xDescription;
    if (data.shortDescription !== undefined) updateData.shortDescription = data.shortDescription;
    if (data.markdownContent !== undefined) updateData.markdownContent = data.markdownContent;

    const db = await getDb();
    await db.update(blogs).set(updateData).where(eq(blogs.id, blogId));

    return { success: true, message: "Blog updated successfully" };
  } catch (error) {
    console.error("Error updating blog:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Failed to update blog",
    };
  }
}

export async function deleteBlog(blogId: number) {
  try {
    await checkPermission("blogs", "delete");
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "You do not have permission to delete blogs",
    };
  }

  try {
    const db = await getDb();

    // Check if blog exists first using select
    const existingBlogs = await db
      .select()
      .from(blogs)
      .where(eq(blogs.id, blogId))
      .limit(1);

    if (!existingBlogs || existingBlogs.length === 0) {
      return { success: false, message: "Blog not found" };
    }

    // Delete the blog
    await db.delete(blogs).where(eq(blogs.id, blogId));

    return { success: true, message: "Blog deleted successfully" };
  } catch (error) {
    console.error("Error deleting blog:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Failed to delete blog",
    };
  }
}
