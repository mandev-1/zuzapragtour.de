// Acceptance tests for the lead records and Karla's role: `npm test`.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileStore } from '../../scripts/dev-store.mjs';
import { handleApi } from './api.mjs';
import { attention, collision, turn } from './followup.mjs';
import { AGENT, getSession, handleAccounts, signIn } from './accounts.mjs';
import { verify } from './auth.mjs';
import { handleLeads } from './leads.mjs';

const admin = { user: 'admin', role: 'admin' };
const karla = { user: AGENT, role: 'lead_agent' };
const tmp = () => fileStore(path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'zpt-')), 's.json'));
const api = (store) => (session, method, body, query) => handleLeads({ session, method, body, query }, store);
const create = async (call, lead = {}, who = karla) => (await call(who, 'POST', { lead: { contactName: 'Test Host', ...lead } })).body.lead;

test('the same submission creates one lead, also in parallel and after a failed save', async () => {
  const store = tmp(); const call = api(store);
  const lead = { source: 'web', externalId: 'sub-1', contactName: 'Test' };
  const rs = await Promise.all([1, 2, 3].map(() => call(admin, 'POST', { lead })));
  assert.equal(new Set(rs.map((r) => r.body.lead.id)).size, 1);
  assert.equal(rs.filter((r) => r.body.created).length, 1);
  await store.del('lead/' + rs[0].body.lead.id);
  assert.equal((await call(admin, 'POST', { lead })).body.lead.id, rs[0].body.lead.id);
  assert.equal((await call(admin, 'GET')).body.leads.length, 1);
});

test('unknown values stay null and invalid ones are refused', async () => {
  const call = api(tmp());
  const l = await create(call, { message: 'Wir kommen Mitte Mai' });
  for (const k of ['groupTotal', 'groupAdults', 'preferredDateFrom', 'confirmedDateTime', 'quoteAmount']) assert.equal(l[k], null);
  for (const changes of [{ preferredDateFrom: '2027-02-30' }, { groupTotal: 2.5 }, { status: 'x' }, { message: 'x' }, { events: [] }, { id: 'x' }, { preferredDateTo: '2027-01-01' }]) {
    assert.equal((await call(admin, 'PATCH', { version: 1, changes }, { id: l.id })).status, 400, JSON.stringify(changes));
  }
});

test('the agent works with leads but cannot confirm, price, delete or export', async () => {
  const store = tmp(); const call = api(store);
  const l = await create(call); const q = { id: l.id };
  assert.equal((await call(karla, 'PATCH', { version: 1, changes: { status: 'contacted' } }, q)).status, 400);
  const ok = await call(karla, 'PATCH', { version: 1, changes: { status: 'contacted' }, reason: 'Telefonát Zuzany' }, q);
  assert.equal(ok.body.lead.status, 'contacted');
  const noted = await call(karla, 'POST', { note: 'Poznámka' }, q);
  assert.deepEqual(noted.body.lead.events.map((e) => [e.type, e.author]), [['created', AGENT], ['change', AGENT], ['note', AGENT]]);
  const v = noted.body.lead.version;
  for (const changes of [{ status: 'confirmed' }, { status: 'completed' }, { quoteAmount: 1, currency: 'EUR' }, { guideFee: 1 }, { guide: 'X' }, { durationMinutes: 60 }, { confirmedDateTime: '2027-05-01T10:00' }]) {
    assert.equal((await call(karla, 'PATCH', { version: v, changes, reason: 'x' }, q)).status, 403);
  }
  assert.equal((await call(karla, 'DELETE', null, q)).status, 403);
  assert.equal((await call(karla, 'GET', null, { export: 'csv' })).status, 403);
  assert.equal((await call(karla, 'POST', { dismiss: 'a' })).status, 403);
  assert.equal((await call(karla, 'POST', { lead: { contactName: 'x', status: 'confirmed' } })).status, 403);
  assert.equal((await call(null, 'GET')).status, 401);
  assert.equal((await call(admin, 'PATCH', { version: v, changes: { status: 'confirmed' } }, q)).status, 400);
  const done = await call(admin, 'PATCH', { version: v, changes: { status: 'confirmed', confirmedDateTime: '2027-05-01T10:00' } }, q);
  assert.equal(done.status, 200);
  assert.equal((await call(karla, 'PATCH', { version: v + 1, changes: { status: 'cancelled' }, reason: 'x' }, q)).status, 403);
});

test('a parallel edit is refused with the current version', async () => {
  const call = api(tmp()); const l = await create(call); const q = { id: l.id };
  const rs = await Promise.all(['A', 'B'].map((nextAction) => call(admin, 'PATCH', { version: 1, changes: { nextAction } }, q)));
  assert.deepEqual(rs.map((r) => r.status).sort(), [200, 409]);
  const lost = rs.find((r) => r.status === 409);
  assert.equal(lost.body.lead.version, 2);
  await Promise.all([call(admin, 'POST', { note: '1' }, q), call(karla, 'POST', { note: '2' }, q)]);
  assert.equal((await call(admin, 'GET', null, q)).body.lead.events.filter((e) => e.type === 'note').length, 2);
});

test('delete removes the data, blocks re-import and leaves an audit entry without values', async () => {
  const store = tmp(); const call = api(store);
  const lead = { source: 'web', externalId: 's/1', contactName: 'Tajný Host' };
  const l = await create(call, lead, admin);
  await call(admin, 'DELETE', null, { id: l.id });
  assert.equal((await call(admin, 'POST', { lead })).status, 410);
  assert.deepEqual((await call(admin, 'GET')).body.handled, ['s/1']);
  const log = await Promise.all((await store.list('audit/')).map(async (k) => (await store.get(k)).data));
  assert.deepEqual(log.map((x) => [x.action, x.author, x.leadId]), [['lead.create', 'admin', l.id], ['lead.delete', 'admin', l.id]]);
  assert.ok(!JSON.stringify(log).includes('Tajný'));
});

test('account: long password, own role, immediate switch-off', async () => {
  const store = tmp(); const secret = 's'; const adminPassword = 'admin-password';
  const manage = (session, body) => handleAccounts({ method: 'POST', body, session }, store);
  const password = 'x'.repeat(24);
  assert.equal((await manage(admin, { password: 'x'.repeat(23) })).status, 400);
  assert.equal((await manage(karla, { password })).status, 403);
  const made = await manage(admin, { password });
  assert.deepEqual(Object.keys(made.body.account).sort(), ['active', 'createdAt', 'role', 'token', 'updatedAt', 'username']);
  const opts = { secret, adminPassword, store };
  assert.equal(await signIn({ username: AGENT, password: adminPassword }, opts), null);
  assert.equal(await signIn({ username: '', password }, opts), null);
  const s = await signIn({ username: AGENT, password }, opts);
  const cookie = 'zpt_admin=' + s.token;
  assert.deepEqual(await getSession(cookie, secret, store), karla);
  assert.equal(verify(cookie, secret), false, 'admin endpoints refuse the agent');
  assert.equal(await getSession(cookie.replace(AGENT, 'admin'), secret, store), null);
  await manage(admin, { active: false });
  assert.equal(await getSession(cookie, secret, store), null);
  assert.equal(await signIn({ username: AGENT, password }, opts), null);
  await manage(admin, { active: true });
  assert.equal(await getSession(cookie, secret, store), null, 'old session stays closed');
  const a = await signIn({ username: 'admin', password: adminPassword }, opts);
  assert.deepEqual(await getSession('zpt_admin=' + a.token, secret, store), admin);
  assert.ok(!JSON.stringify(await store.get('account/' + AGENT)).includes(password));
});

test('records saved before the new fields existed keep working', async () => {
  const store = tmp(); const call = api(store); const l = await create(call); const q = { id: l.id };
  const { waitingOn, guide, guideFee, durationMinutes, ...old } = l;
  await store.put('lead/' + l.id, old);
  assert.equal((await call(admin, 'GET', null, q)).body.lead.waitingOn, null);
  const r = await call(admin, 'PATCH', { version: 1, changes: { guide: null, nextAction: 'x' } }, q);
  assert.deepEqual(Object.keys(r.body.lead.events.at(-1).fields), ['nextAction']);
});

test('whose turn it is: explicit choice wins, a new status resets it', async () => {
  const call = api(tmp()); const l = await create(call); const q = { id: l.id };
  assert.equal(turn(l), 'us');
  let r = await call(karla, 'PATCH', { version: 1, changes: { status: 'contacted', waitingOn: 'client' }, reason: 'x' }, q);
  assert.equal(turn(r.body.lead), 'client');
  r = await call(karla, 'PATCH', { version: 2, changes: { status: 'in_review' }, reason: 'x' }, q);
  assert.equal(r.body.lead.waitingOn, null);
  assert.equal(turn(r.body.lead), 'us');
});

test('forgotten and overdue enquiries, tour collisions', () => {
  const now = new Date('2027-05-10T10:00:00Z');
  const l = { status: 'contacted', duplicateOf: null, waitingOn: null, nextFollowUpAt: null, confirmedDateTime: null, updatedAt: '2027-05-07T10:00:00Z' };
  assert.deepEqual(attention(l, now), { kind: 'stale', days: 3 });
  assert.equal(attention({ ...l, waitingOn: 'client' }, now), null);
  assert.equal(attention({ ...l, nextFollowUpAt: '2027-05-11' }, now), null);
  assert.deepEqual(attention({ ...l, nextFollowUpAt: '2027-05-10' }, now), { kind: 'due', days: 0 });
  assert.equal(attention({ ...l, status: 'cancelled' }, now), null);
  assert.equal(attention({ ...l, status: 'confirmed', confirmedDateTime: '2027-05-09T10:00' }, now).kind, 'past');
  const t = (time, guide, durationMinutes) => ({ confirmedDateTime: '2027-05-01T' + time, guide, durationMinutes });
  assert.equal(collision(t('10:00', 'Zuzana', 180), t('12:00', 'zuzana', 60)), 'sure');
  assert.equal(collision(t('10:00', 'Zuzana', 120), t('12:00', 'Zuzana', 60)), null);
  assert.equal(collision(t('10:00', 'Zuzana', 180), t('12:00', 'Eva', 60)), null);
  assert.equal(collision(t('10:00', 'Zuzana', null), t('12:00', 'Zuzana', 60)), 'maybe');
  assert.equal(collision(t('10:00', null, 180), t('12:00', 'Zuzana', 60)), 'maybe');
});

test('api: token only, same limits, version check, audit, immediate switch-off', async () => {
  const accounts = tmp(); const leads = tmp();
  const manage = (body, session = admin) => handleAccounts({ method: 'POST', body, session }, accounts);
  await manage({ password: 'x'.repeat(24) });
  assert.equal((await manage({ token: 'create' }, karla)).status, 403);
  const { token } = (await manage({ token: 'create' })).body;
  assert.ok(!JSON.stringify(await accounts.get('account/' + AGENT)).includes(token));
  const call = (method, path, body, t = token, query) => handleApi({ method, path: '/api/v1' + path, body, query, authorization: t && 'Bearer ' + t }, { accounts, leads });
  for (const t of ['', 'zptk_' + 'a'.repeat(43)]) assert.equal((await call('GET', '/leads', null, t)).status, 401);
  assert.equal((await call('GET', '')).status, 200);
  const lead = { contactName: 'Host', source: 'email', externalId: 'mail-1' };
  const made = await call('POST', '/leads', { lead }); const { id } = made.body.lead;
  assert.equal((await call('POST', '/leads', { lead })).body.lead.id, id);
  assert.equal(made.body.lead.events[0].via, 'api');
  assert.equal((await call('POST', `/leads/${id}/notes`, { note: 'ahoj' })).status, 201);
  assert.equal((await call('PATCH', `/leads/${id}`, { version: 1, changes: { nextAction: 'x' } })).status, 409);
  assert.equal((await call('PATCH', `/leads/${id}`, { version: 2, changes: { quoteAmount: 5, currency: 'EUR' } })).status, 403);
  assert.equal((await call('PATCH', `/leads/${id}`, { version: 2, changes: { status: 'confirmed' }, reason: 'x' })).status, 403);
  assert.equal((await call('DELETE', `/leads/${id}`)).status, 403);
  assert.equal((await call('GET', '/leads', null, token, { export: 'csv' })).body.csv, undefined);
  assert.equal((await call('POST', '/leads', { dismiss: 'a' })).status, 400);
  assert.equal((await call('GET', '/leads', null, token, { view: 'waiting_on_us' })).body.leads.length, 1);
  assert.equal((await call('GET', '/leads', null, token, { view: 'constructor' })).status, 400);
  const log = await Promise.all((await leads.list('audit/')).map(async (k) => (await leads.get(k)).data));
  assert.ok(log.length && log.every((x) => x.via === 'api' && x.author === AGENT));
  const second = (await manage({ token: 'create' })).body.token;
  assert.equal((await call('GET', '/leads')).status, 401, 'a new token replaces the old one');
  await manage({ active: false }); await manage({ active: true });
  assert.equal((await call('GET', '/leads', null, second)).status, 401, 'switching off deletes the token');
});
