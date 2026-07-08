import pg from 'pg'
import dotenv from 'dotenv'
dotenv.config()

const pool = new pg.Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: Number(process.env.DB_PORT) || 5432,
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
  max: 20,
})

console.log({
  DB_HOST: process.env.DB_HOST,
  DB_PORT: process.env.DB_PORT,
  DB_NAME: process.env.DB_NAME,
  DB_USER: process.env.DB_USER,
})

/**
 * Convert MySQL-style ? placeholders to PostgreSQL $1, $2, $3...
 * and auto-detect RETURNING clauses for insertId support.
 */
function convertPlaceholders(sql) {
  let idx = 0
  return sql.replace(/\?/g, () => `$${++idx}`)
}

export async function query(sql, params = []) {
  try {
    const pgSql = convertPlaceholders(sql)
    const result = await pool.query(pgSql, params)

    // Return rows array directly (so .length and [0] work as expected)
    const rows = result.rows || []
    rows.insertId = result.rows?.[0]?.id ?? null
    rows.affectedRows = result.rowCount
    return rows
  } catch (err) {
    console.error('POSTGRESQL ERROR:')
    console.error(err)
    throw err
  }
}

export default pool
