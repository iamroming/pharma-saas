const { Pool } = require('pg');
const pool = new Pool({ host: 'db.bkleibpjjealriekswik.supabase.co', port: 5432, database: 'postgres', user: 'postgres', password: '@123Mubeen@123', ssl: { rejectUnauthorized: false } });

async function run() {
  const client = await pool.connect();
  try {
    const r = await client.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'ds_user_auth' ORDER BY ordinal_position");
    console.log('ds_user_auth columns:');
    r.rows.forEach(row => console.log('  ' + row.column_name + ' (' + row.data_type + ')'));
  } finally {
    client.release();
    pool.end();
  }
}
run().catch(e => { console.error('ERROR:', e.message); process.exit(1); });
