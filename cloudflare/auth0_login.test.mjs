import test from 'node:test';
import assert from 'node:assert/strict';
import {onExecutePostLogin} from './auth0_login.cjs';

const reviewer = '4503599627370497';
const secrets = {
  APW_CLIENTS: 'chatgpt,other', APW_CHATGPT_CLIENT: 'chatgpt', APW_ACTOR_CLAIM: 'actor',
  APW_REVIEWER_SUB: 'auth0|review', APW_REVIEWER_ID: reviewer,
};
const account = {
  user_id: 'auth0|review',
  app_metadata: {apw_role: 'chatgpt_reviewer', apw_user_id: reviewer},
};
async function login(user, client = 'chatgpt', connection = 'Username-Password-Authentication', config = secrets) {
  const result = {};
  await onExecutePostLogin({secrets: config, user, client: {client_id: client}, connection: {name: connection}}, {
    access: {deny() {result.denied = true;}},
    accessToken: {setCustomClaim(key, value) {result[key] = value;}},
  });
  return result;
}

test('only the designated database account can use the reviewer ID on ChatGPT', async () => {
  assert.deepEqual(await login(account), {actor: reviewer});
  for (const user of [
    {...account, user_id: 'auth0|other'},
    {...account, app_metadata: {...account.app_metadata, apw_user_id: '42'}},
    {...account, app_metadata: {apw_user_id: reviewer}},
    {user_id: account.user_id, user_metadata: account.app_metadata},
  ]) assert.deepEqual(await login(user), {denied:true});
  assert.deepEqual(await login(account, 'other'), {denied:true});
  assert.deepEqual(await login(account, 'unrelated'), {});
});

test('Telegram preserves each user and cannot supply a reviewer identity', async () => {
  for (const client of ['chatgpt','other']) {
    const telegram = id => login({telegram_id:id}, client, 'telegram-oidc');
    assert.deepEqual(await telegram(42), {actor:'42'});
    assert.deepEqual(await telegram('73'), {actor:'73'});
    assert.deepEqual(await telegram(reviewer), {denied:true});
    assert.deepEqual(await telegram(undefined), {denied:true});
  }
});

test('CIMD clients can only sign in through Telegram and must match exactly', async () => {
  const clients = ['https://chatgpt.com/oauth/client.json', 'https://claude.ai/oauth/mcp-oauth-client-metadata'];
  const config = {...secrets, APW_CLIENTS: `chatgpt, other, ${clients.join(', ')}, `};
  const telegram = client => login({telegram_id:'73'}, client, 'telegram-oidc', config);
  for (const client of clients) {
    assert.deepEqual(await telegram(client), {actor:'73'});
    assert.deepEqual(await login(account, client, 'Username-Password-Authentication', config), {denied:true});
    assert.deepEqual(await telegram(client + '/'), {});
  }
  for (const invalid of ['', ' ']) assert.deepEqual(await telegram(invalid), {});
});
