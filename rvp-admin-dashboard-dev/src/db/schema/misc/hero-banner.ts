import {
  index,
  int,
  mysqlEnum,
  mysqlTable,
  text,
  varchar,
} from "drizzle-orm/mysql-core";

export const heroBanner = mysqlTable(
  "tbl_banner",
  {
    id: int().primaryKey().autoincrement(),
    img: text("bimg").notNull(),
    status: int().notNull(),
    type: mysqlEnum([
      "marketing",
      "refer",
      "review",
      "milk_testing",
      "vacation",
      "generic",
    ]).notNull(),
    url: varchar({ length: 255 }),
  },
  (table) => [index("status_idx").on(table.status)],
);
