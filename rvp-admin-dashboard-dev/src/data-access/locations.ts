import { getDb } from "@/db";
import { cities } from "@/db/schema/location/city";

export async function getCities() {
  const db = await getDb();
  const result = await db.select({ id: cities.id, name: cities.title }).from(cities);
  return result;
}
