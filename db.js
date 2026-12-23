import { PGlite } from '@electric-sql/pglite';
import pg from 'pg';

// Postgres em produção (DATABASE_URL); PGlite (Postgres embutido) local e nos testes.
export async function openDb(url = process.env.DATABASE_URL, dir = './data') {
  const db = url ? new pg.Pool({ connectionString: url }) : new PGlite(dir);
  const run = async (sql, args) => (await db.query(sql, args)).rows;
  await run(`CREATE TABLE IF NOT EXISTS docs (id text PRIMARY KEY, owner text NOT NULL,
    title text NOT NULL, content text NOT NULL, updated timestamptz NOT NULL DEFAULT now())`);
  await run(`CREATE TABLE IF NOT EXISTS shares (doc_id text REFERENCES docs(id) ON DELETE CASCADE,
    username text, PRIMARY KEY (doc_id, username))`);
  run.close = () => (db.end ? db.end() : db.close());
  return run;
}
