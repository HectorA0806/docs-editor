import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../app.js';
import { openDb } from '../db.js';

test('acesso, compartilhamento e persistência da formatação', async () => {
  const db = await openDb('', 'memory://');
  const server = createApp(db).listen(0);
  const call = async (user, path, method = 'GET', body) => {
    const res = await fetch(`http://localhost:${server.address().port}/api/docs${path}`, {
      method, body: body && JSON.stringify(body), headers: { 'x-user': user, 'content-type': 'application/json' } });
    return [res.status, await res.json()];
  };
  const content = { ops: [{ insert: 'Oi', attributes: { bold: true } }, { insert: '\n' }] };
  const [, { id }] = await call('ana', '', 'POST', { title: 'Plano', content });

  assert.equal((await call('bruno', `/${id}`))[0], 404);
  assert.equal((await call('bruno', `/${id}`, 'PUT', { title: 'x' }))[0], 404);
  assert.equal((await call('ana', `/${id}/share`, 'POST', { username: 'bruno' }))[0], 200);
  assert.deepEqual((await call('bruno', `/${id}`))[1].content, content);
  assert.equal((await call('bruno', `/${id}/share`, 'POST', { username: 'carla' }))[0], 403);
  assert.equal((await call('ana', `/${id}`, 'PUT', { title: '  ' }))[0], 400);
  assert.equal((await call('zeca', ''))[0], 401);
  server.close(); await db.close();
});
