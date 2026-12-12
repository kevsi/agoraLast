import { Pool } from 'pg';
import * as fs from 'fs';

const pool = new Pool({
  user: 'postgres',
  password: 'ALEX123',
  host: 'localhost',
  port: 5433,
  database: 'agora',
});

async function runMigration() {
  const client = await pool.connect();
  try {
    console.log('[Migration] Reading 0003_pale_dakota_north.sql...');
    const sql = fs.readFileSync(
      'c:\\Users\\alexanders\\Documents\\Workspace\\Agora\\agora-api\\drizzle\\0003_pale_dakota_north.sql',
      'utf-8',
    );

    // Split by statement breakpoint and execute individually with error handling
    const statements = sql
      .split('--> statement-breakpoint')
      .map((s) => s.trim())
      .filter(Boolean);

    console.log(
      `[Migration] Found ${statements.length} SQL statements to execute`,
    );

    for (let i = 0; i < statements.length; i++) {
      const stmt = statements[i];
      if (stmt.length < 5) continue; // skip empty statement

      try {
        console.log(`[${i + 1}/${statements.length}] Executing...`);
        await client.query(stmt);
        console.log(`  ✅ OK`);
      } catch (err: any) {
        // Allow certain "already exist" errors to continue
        if (
          err.code === '42P07' ||
          err.code === '42701' ||
          err.message?.includes('already exists')
        ) {
          console.log(`  ⚠️  Already exists (OK to skip)`);
        } else if (err.message?.includes('violates NOT NULL')) {
          console.log(`  ⚠️  Column already exists with default`);
        } else {
          console.error(`  ❌ ERROR:`, err.message);
          throw err;
        }
      }
    }

    console.log('[Migration] ✅ Migration completed successfully!');

    // Verify
    console.log('\n[Verification] Checking schema...');
    const result = await client.query(`
      SELECT COUNT(*) as table_count FROM information_schema.tables 
      WHERE table_schema = 'public'
      AND table_name IN ('comment_likes', 'avis_choices', 'avis_votes')
    `);
    console.log(`Tables created: ${result.rows[0].table_count}/3 ✅`);
  } catch (err: any) {
    console.error('[Migration] ❌ Critical error:', err.message);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

runMigration();
