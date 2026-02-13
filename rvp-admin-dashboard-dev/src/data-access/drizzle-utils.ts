import { SQL, sql } from "drizzle-orm";
import { MySqlColumn } from "drizzle-orm/mysql-core";

export function orderWithNullsLast(
  column: MySqlColumn | SQL,
  sort: "asc" | "desc",
): SQL {
  const nullHandling = sql`ISNULL(${column})`;

  if (sort === "asc") {
    return sql`${nullHandling}, ${column} ASC`;
  } else {
    return sql`${nullHandling}, ${column} DESC`;
  }
}
