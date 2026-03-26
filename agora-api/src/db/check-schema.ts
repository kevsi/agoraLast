import { Pool } from 'pg';

const pool = new Pool({
  user: 'postgres',
  password: 'ALEX123',
  host: 'localhost',
  port: 5433,
  database: 'agora',
});

async function checkSchema() {
  const client = await pool.connect();
  try {
    // Check if comment_likes table exists
    const result = await client.query(`
      SELECT EXISTS(
        SELECT 1 FROM information_schema.tables 
        WHERE table_name = 'comment_likes'
      )
    `);

    const comment_likes_exists = result.rows[0].exists;
    console.log(
      'comment_likes table exists:',
      comment_likes_exists ? '✅' : '❌',
    );

    // Check if avis_choices table exists
    const result2 = await client.query(`
      SELECT EXISTS(
        SELECT 1 FROM information_schema.tables 
        WHERE table_name = 'avis_choices'
      )
    `);

    const avis_choices_exists = result2.rows[0].exists;
    console.log(
      'avis_choices table exists:',
      avis_choices_exists ? '✅' : '❌',
    );

    // Check comments columns
    const result3 = await client.query(`
      SELECT column_name FROM information_schema.columns 
      WHERE table_name = 'comments'
      AND column_name IN ('depth', 'likes_count', 'target_id', 'target_type', 'deleted_at')
    `);

    const cols = result3.rows.map((r) => r.column_name);
    console.log('Comments table new columns found:', cols.length, 'columns');
    cols.forEach((col) => console.log('  -', col));
  } catch (err) {
    console.error('Error:', err);
  } finally {
    client.release();
    await pool.end();
  }
}

checkSchema();
