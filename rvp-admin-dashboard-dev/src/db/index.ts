import "dotenv/config";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";

import { DB_DATABASE, DB_HOST, DB_PASSWORD, DB_USER } from "@/config/config";

// type DBConnection = Awaited<ReturnType<typeof mysql.createConnection>>;

// declare global {
//   var conn: DBConnection | undefined;
// }

// /**
//  * Caches the database connection in development to
//  * prevent creating a new connection on every HMR update.
//  */
// const globalForDb = globalThis;

// export const getConnection = async (): Promise<DBConnection> => {
//   if (!globalForDb.conn) {
//     globalForDb.conn = await mysql.createConnection({
//       database: DB_DATABASE,
//       host: DB_HOST,
//       user: DB_USER,
//       password: DB_PASSWORD,
//     });
//   }
//   return globalForDb.conn;
// };

// export const getDb = async () => {
//   const conn = await getConnection();
//   // return drizzle(conn, { logger: true });
//   return drizzle(conn);
// };

let dbInstance: ReturnType<typeof drizzle> | null = null;

export const getDb = async (): Promise<ReturnType<typeof drizzle>> => {
  if (!dbInstance) {
    const pool = mysql.createPool({
      host: DB_HOST!,
      user: DB_USER!,
      password: DB_PASSWORD!,
      database: DB_DATABASE!,

      waitForConnections: true,
      enableKeepAlive: true,
    });

    dbInstance = drizzle(pool) as any;
  }

  return dbInstance as ReturnType<typeof drizzle>;
};
