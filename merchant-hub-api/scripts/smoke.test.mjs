import test from 'node:test';
import assert from 'node:assert/strict';
const base = process.env.API_URL ?? 'http://localhost:4000/api';
async function call(path, { method = 'GET', body, cookie } = {}) {
  const response = await fetch(`${base}${path}`, { method, headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(cookie ? { Cookie: cookie } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
  return { status: response.status, body: await response.json(), cookie: response.headers.get('set-cookie')?.split(';')[0] };
}
test('merchant authentication, validation, isolation, update, logout', async () => {
  assert.equal((await call('/merchants/me')).status, 401);
  assert.equal((await call('/auth/login', { method: 'POST', body: { email: 'invalid', password: '' } })).status, 400);
  assert.equal((await call('/auth/login', { method: 'POST', body: { email: 'hello@oakandco.example', password: 'wrong' } })).body.code, 'INVALID_CREDENTIALS');
  const a = await call('/auth/login', { method: 'POST', body: { email: 'hello@oakandco.example', password: 'OakDemo2026!' } });
  const b = await call('/auth/login', { method: 'POST', body: { email: 'hello@maplestudio.example', password: 'MapleDemo2026!' } });
  assert.equal(a.status, 200); assert.equal(b.status, 200);
  assert.ok(a.cookie); assert.ok(b.cookie);
  const original = a.body.data;
  try {
    assert.equal(original.id, 'M-1001');
    assert.equal(b.body.data.id, 'M-1002');
    assert.equal((await call('/auth/session', { cookie: a.cookie })).status, 200);
    assert.equal((await call('/merchants/M-1002', { cookie: a.cookie })).status, 403);
    assert.equal((await call('/merchants/M-1002', { method: 'PATCH', cookie: a.cookie, body: { businessName: 'Forbidden', contactEmail: 'test@example.com' } })).status, 403);
    assert.equal((await call('/merchants/me', { method: 'PATCH', cookie: a.cookie, body: { businessName: '', contactEmail: 'invalid' } })).status, 400);
    const update = await call('/merchants/me', { method: 'PATCH', cookie: a.cookie, body: { businessName: 'Oak & Co. Market', contactEmail: 'contact@oakandco.example' } });
    assert.equal(update.status, 200); assert.equal(update.body.data.businessName, 'Oak & Co. Market');
    assert.equal((await call('/merchants/me', { cookie: b.cookie })).body.data.businessName, b.body.data.businessName);
  } finally {
    await call('/merchants/me', { method: 'PATCH', cookie: a.cookie, body: { businessName: original.businessName, contactEmail: original.contactEmail } });
    await call('/auth/logout', { method: 'POST', cookie: a.cookie });
    await call('/auth/logout', { method: 'POST', cookie: b.cookie });
  }
  assert.equal((await call('/auth/session', { cookie: a.cookie })).status, 401);
});
