import { sql } from "drizzle-orm";
import { datetime, mysqlTable, text, varchar } from "drizzle-orm/mysql-core";

export const ribbonBanerTextSchema = mysqlTable("tbl_ribbon_text", {
  id: varchar("id", { length: 45 }).primaryKey(),
  text: text("text"),
  createdAt: datetime("createdAt").default(sql`CURRENT_TIMESTAMP`),
});

// CREATE TABLE tbl_ribbon_text (
//     id CHAR(36) PRIMARY KEY,
//     createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
//     text VARCHAR(255)
// );

// insert into tbl_ribbon_text(id,text) values
// (1,'This is first text'),
// (2,'This is second text'),
// (3,'This is third text');
