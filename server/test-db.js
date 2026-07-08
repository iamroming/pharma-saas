import pg from "pg";
import dotenv from "dotenv";
dotenv.config();

try {
  const client = new pg.Client({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 5432,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : false,
    connectionTimeoutMillis: 10000,
  });

  await client.connect();
  console.log("CONNECTED TO POSTGRESQL");

  const result = await client.query("SELECT NOW() as now");
  console.log(result.rows);

  await client.end();
} catch (e) {
  console.error(e);
}
