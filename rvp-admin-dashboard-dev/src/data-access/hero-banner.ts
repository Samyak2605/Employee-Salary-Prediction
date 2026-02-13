import "server-only";

import { getDb } from "@/db";
import { heroBanner } from "@/db/schema/misc/hero-banner";
import { verifySession, checkPermission } from "./admin";

export async function getHeroBanners() {
  await checkPermission("banners", "view");

  const db = await getDb();
  const result = await db
    .select({
      id: heroBanner.id,
      type: heroBanner.type,
      status: heroBanner.status,
      img: heroBanner.img,
      url: heroBanner.url,
    })
    .from(heroBanner);

  return result;
}
