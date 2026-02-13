import "server-only";

import { getDb } from "@/db";
import { blogs } from "@/db/schema/blogs/blog";
import { verifySession, checkPermission } from "./admin";
import { and, count, eq, gte, like, lte, or, sql } from "drizzle-orm";
import { SortingOrder } from "@/types/order";
import { BlogSortOptions } from "@/types/blog";
import { orderWithNullsLast } from "./drizzle-utils";

interface GetBlogsParams {
  search?: string | null;
  limit?: number;
  page?: number;
  sortBy?: BlogSortOptions | null;
  sort?: SortingOrder;
  publishedFrom?: string | null;
  publishedTo?: string | null;
  modifiedFrom?: string | null;
  modifiedTo?: string | null;
}

export async function getBlogs(params: GetBlogsParams = {}) {
  await checkPermission("blogs", "view");

  const search = params?.search;
  const limit = params?.limit ?? 10;
  const page = params?.page ?? 1;
  const offset = (page - 1) * limit;
  const sortBy = params.sortBy ?? "id";
  const sort = params.sort ?? "desc";
  const publishedFrom = params.publishedFrom;
  const publishedTo = params.publishedTo;
  const modifiedFrom = params.modifiedFrom;
  const modifiedTo = params.modifiedTo;

  const conditions = [];

  // Search: exact id match or partial title match (case-insensitive)
  if (search) {
    const searchNum = Number(search);
    const searchConditions = [];
    
    // Try exact ID match if search is a number
    if (!isNaN(searchNum) && searchNum > 0) {
      searchConditions.push(eq(blogs.id, searchNum));
    }
    
    // Always try partial title match (case-insensitive)
    searchConditions.push(like(blogs.titleTag, `%${search}%`));
    
    // Use OR to match either ID or title (if multiple conditions)
    if (searchConditions.length > 1) {
      conditions.push(or(...searchConditions));
    } else {
      conditions.push(searchConditions[0]);
    }
  }

  // Published date range filter
  if (publishedFrom) {
    conditions.push(gte(blogs.createdAt, new Date(publishedFrom)));
  }
  if (publishedTo) {
    // Add one day to include the entire day
    const toDate = new Date(publishedTo);
    toDate.setHours(23, 59, 59, 999);
    conditions.push(lte(blogs.createdAt, toDate));
  }

  // Modified date range filter
  if (modifiedFrom) {
    conditions.push(gte(blogs.updatedAt, new Date(modifiedFrom)));
  }
  if (modifiedTo) {
    // Add one day to include the entire day
    const toDate = new Date(modifiedTo);
    toDate.setHours(23, 59, 59, 999);
    conditions.push(lte(blogs.updatedAt, toDate));
  }

  const orderBy = {
    id: blogs.id,
    title: blogs.titleTag,
    publishedAt: blogs.createdAt,
    modifiedAt: blogs.updatedAt,
  };

  const db = await getDb();

  const result = await db
    .select({
      id: blogs.id,
      titleTag: blogs.titleTag,
      urlSlug: blogs.urlSlug,
      focusKeywords: blogs.focusKeywords,
      metaDescription: blogs.metaDescription,
      structuredDataMarkup: blogs.structuredDataMarkup,
      ogTitle: blogs.ogTitle,
      ogDescription: blogs.ogDescription,
      ogType: blogs.ogType,
      ogSiteName: blogs.ogSiteName,
      ogImage: blogs.ogImage,
      ogUrl: blogs.ogUrl,
      canonicalUrl: blogs.canonicalUrl,
      xTitle: blogs.xTitle,
      xDescription: blogs.xDescription,
      shortDescription: blogs.shortDescription,
      markdownContent: blogs.markdownContent,
      createdAt: blogs.createdAt,
      updatedAt: blogs.updatedAt,
    })
    .from(blogs)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .limit(limit)
    .offset(offset)
    .orderBy(orderWithNullsLast(orderBy[sortBy], sort));

  const [{ count: itemCount }] = await db
    .select({ count: count(blogs.id) })
    .from(blogs)
    .where(conditions.length > 0 ? and(...conditions) : undefined);

  const totalPages = Math.ceil(itemCount / limit);

  return {
    blogs: result,
    pagination: {
      total: itemCount,
      page,
      limit,
      totalPages,
    },
  };
}
