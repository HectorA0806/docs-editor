import express from 'express';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const USERS = ['ana', 'bruno', 'carla'];
const fail = (status, message) => Object.assign(new Error(message), { status });

export function createApp(db) {
  const app = express();
  app.use(express.json({ limit: '2mb' }));
  app.use(express.static(fileURLToPath(new URL('./public', import.meta.url))));

  const route = (fn) => async (req, res, next) => {
    try { res.json(await fn(req)); } catch (e) { next(e); }
  };
  // Autenticação SIMULADA: o cliente informa quem é. Não usar com dados reais.
  app.use('/api', (req, res, next) => {
    req.user = req.get('x-user');
    USERS.includes(req.user) ? next() : next(fail(401, 'Choose a valid user.'));
  });

  async function access(req, ownerOnly = false) {
    const [doc] = await db(`SELECT * FROM docs WHERE id=$1 AND (owner=$2 OR EXISTS
      (SELECT 1 FROM shares WHERE doc_id=$1 AND username=$2))`, [req.params.id, req.user]);
    if (!doc) throw fail(404, 'Document not found or no access.');
    if (ownerOnly && doc.owner !== req.user) throw fail(403, 'Only the owner can do that.');
    return doc;
  }
  const clean = ({ title, content }) => {
    if (title !== undefined && (typeof title !== 'string' || !title.trim() || title.length > 120))
      throw fail(400, 'Title must be 1 to 120 characters.');
    if (content !== undefined && !Array.isArray(content?.ops)) throw fail(400, 'Invalid content.');
    return [title?.trim() ?? null, content ? JSON.stringify(content) : null];
  };

  app.get('/api/docs', route((req) => db(`SELECT id, title, owner FROM docs WHERE owner=$1
    OR id IN (SELECT doc_id FROM shares WHERE username=$1) ORDER BY updated DESC`, [req.user])));
  app.post('/api/docs', route(async (req) => {
    const [title, content] = clean({ title: 'Untitled', content: { ops: [] }, ...req.body });
    const id = randomUUID();
    await db('INSERT INTO docs (id, owner, title, content) VALUES ($1,$2,$3,$4)', [id, req.user, title, content]);
    return { id };
  }));
  app.get('/api/docs/:id', route(async (req) => {
    const doc = await access(req);
    const shares = await db('SELECT username FROM shares WHERE doc_id=$1', [doc.id]);
    return { ...doc, content: JSON.parse(doc.content), shares: shares.map((s) => s.username) };
  }));
  app.put('/api/docs/:id', route(async (req) => {
    await access(req);
    await db(`UPDATE docs SET title=COALESCE($2,title), content=COALESCE($3,content), updated=now()
      WHERE id=$1`, [req.params.id, ...clean(req.body ?? {})]);
    return { ok: true };
  }));
  app.post('/api/docs/:id/share', route(async (req) => {
    const doc = await access(req, true);
    const { username } = req.body ?? {};
    if (!USERS.includes(username) || username === doc.owner) throw fail(400, 'Choose another user.');
    await db('INSERT INTO shares VALUES ($1,$2) ON CONFLICT DO NOTHING', [doc.id, username]);
    return { ok: true };
  }));

  app.use((err, req, res, next) => {
    const status = err.status ?? 500;
    if (status === 500) console.error(err);
    res.status(status).json({ error: status === 500 ? 'Server error.' : err.message });
  });
  return app;
}
