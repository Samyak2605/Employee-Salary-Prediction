import "server-only";

import { getDb } from "@/db";
import {
  childCategories,
  subCategories,
  superCategories,
} from "@/db/schema/index";
import { sql } from "drizzle-orm";
import { verifySession, checkPermission } from "./admin";

export async function getSuperCategories() {
  await checkPermission("categories", "view");

  const db = await getDb();
  const result = await db
    .select({
      id: superCategories.id,
      img: superCategories.img,
      title: superCategories.name,
      order: superCategories.order,
      status: superCategories.status,
      slugUrl: superCategories.slugUrl,
      ogTitle: superCategories.ogTitle,
      ogImage: superCategories.ogImage,
      description: superCategories.description,
      canonicalUrl: superCategories.canonicalUrl,
      focusKeyword: superCategories.focusKeyword,
      ogDescription: superCategories.ogDescription,
      structuredData: superCategories.structuredData,
      metaDescription: superCategories.metaDescription,
    })
    .from(superCategories)
    .orderBy(sql`${superCategories.order} IS NULL, ${superCategories.order}`);
  return result;
}

export async function getSubCategories() {
  await checkPermission("categories", "view");

  const db = await getDb();
  const result = await db
    .select({
      id: subCategories.id,
      img: subCategories.img,
      title: subCategories.name,
      order: subCategories.order,
      status: subCategories.status,
      slugUrl: subCategories.slugUrl,
      ogTitle: subCategories.ogTitle,
      ogImage: subCategories.ogImage,
      description: subCategories.description,
      canonicalUrl: subCategories.canonicalUrl,
      focusKeyword: subCategories.focusKeyword,
      ogDescription: subCategories.ogDescription,
      structuredData: subCategories.structuredData,
      metaDescription: subCategories.metaDescription,
      superCategoryId: subCategories.superCategoryId,
    })
    .from(subCategories)
    .orderBy(
      sql`${subCategories.superCategoryId}, ${subCategories.order} IS NULL, ${subCategories.order}`,
    );

  return result;
}

export async function getChildCategories() {
  await checkPermission("categories", "view");

  const db = await getDb();
  const result = await db
    .select({
      id: childCategories.id,
      img: childCategories.img,
      title: childCategories.name,
      order: childCategories.order,
      status: childCategories.status,
      slugUrl: childCategories.slugUrl,
      ogTitle: childCategories.ogTitle,
      ogImage: childCategories.ogImage,
      description: childCategories.description,
      canonicalUrl: childCategories.canonicalUrl,
      focusKeyword: childCategories.focusKeyword,
      ogDescription: childCategories.ogDescription,
      subCategoryId: childCategories.subCategoryId,
      structuredData: childCategories.structuredData,
      metaDescription: childCategories.metaDescription,
    })
    .from(childCategories)
    .orderBy(
      sql`${childCategories.subCategoryId}, ${childCategories.order} IS NULL, ${childCategories.order}`,
    );
  return result;
}
