const { Pool } = require('pg');
const pool = new Pool({ host: 'db.bkleibpjjealriekswik.supabase.co', port: 5432, database: 'postgres', user: 'postgres', password: '@123Mubeen@123', ssl: { rejectUnauthorized: false } });

async function run() {
  const client = await pool.connect();
  try {
    // ds_user_auth: drop firebase_uid, add supabase_uid
    const c1 = await client.query("SELECT column_name FROM information_schema.columns WHERE table_name = 'ds_user_auth' AND column_name = 'firebase_uid'");
    if (c1.rows.length > 0) {
      await client.query('ALTER TABLE ds_user_auth DROP COLUMN firebase_uid');
      console.log('Dropped firebase_uid from ds_user_auth');
    }

    const c2 = await client.query("SELECT column_name FROM information_schema.columns WHERE table_name = 'ds_user_auth' AND column_name = 'supabase_uid'");
    if (c2.rows.length === 0) {
      await client.query('ALTER TABLE ds_user_auth ADD COLUMN supabase_uid varchar(128) UNIQUE');
      console.log('Added supabase_uid to ds_user_auth');
    } else {
      console.log('supabase_uid already exists in ds_user_auth');
    }

    // ds_users: drop firebase_uid, add supabase_uid
    const c3 = await client.query("SELECT column_name FROM information_schema.columns WHERE table_name = 'ds_users' AND column_name = 'firebase_uid'");
    if (c3.rows.length > 0) {
      await client.query('ALTER TABLE ds_users DROP COLUMN firebase_uid');
      console.log('Dropped firebase_uid from ds_users');
    }

    const c4 = await client.query("SELECT column_name FROM information_schema.columns WHERE table_name = 'ds_users' AND column_name = 'supabase_uid'");
    if (c4.rows.length === 0) {
      await client.query('ALTER TABLE ds_users ADD COLUMN supabase_uid varchar(255)');
      console.log('Added supabase_uid to ds_users');
    } else {
      console.log('supabase_uid already exists in ds_users');
    }

    console.log('Migration complete!');
  } finally {
    client.release();
    pool.end();
  }
}
run().catch(e => { console.error('ERROR:', e.message); process.exit(1); });
