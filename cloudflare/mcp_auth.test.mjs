import test from 'node:test';
import assert from 'node:assert/strict';
import {exportJWK,generateKeyPair,SignJWT} from 'jose';
import {authorizeMcp} from './mcp_auth.ts';

const base='https://mcp.example.org';
const resource=base+'/mcp';
const discovery=base+'/.well-known/oauth-protected-resource/mcp';
const env={
  APW_MCP_RESOURCE:resource,
  APW_OAUTH_ISSUER:'https://issuer.example.org/',
  APW_OAUTH_JWKS_URL:'https://issuer.example.org/jwks',
  APW_TELEGRAM_ID_CLAIM:'actor',
  APW_OAUTH_CLIENT_IDS:'alpha, beta',
  APW_ALLOWED_TELEGRAM_ID:'42',
};
function post(token='',headers={}) {
  return new Request(resource,{method:'POST',headers:{
    'Content-Type':'application/json',Authorization:'Bearer '+token,...headers,
  }});
}

test('discovery and Bearer challenge point to the configured MCP resource',async t=>{
  const network=t.mock.method(globalThis,'fetch',async()=>assert.fail('unexpected network'));
  const meta=await authorizeMcp(new Request(discovery),env);
  assert.equal(meta.status,200);
  assert.deepEqual(await meta.json(),{resource,authorization_servers:[env.APW_OAUTH_ISSUER],
    scopes_supported:['review:read'],bearer_methods_supported:['header']});
  const response=await authorizeMcp(post(),env);
  assert.equal(response.status,401);
  assert.equal(response.headers.get('WWW-Authenticate'),
    'Bearer error="invalid_token", error_description="Authentication required. Reconnect MCP and sign in with Telegram.", resource_metadata="'+discovery+'"');
  assert.deepEqual(await response.json(),{error:'invalid_token',error_description:'Authentication required. Reconnect MCP and sign in with Telegram.'});
  assert.equal(network.mock.callCount(),0);
});

test('validate broker signature, review scope and Telegram binding against trusted JWKS',async t=>{
  const {publicKey,privateKey}=await generateKeyPair('RS256');
  const other=await generateKeyPair('RS256');
  const jwk=await exportJWK(publicKey);
  const network=t.mock.method(globalThis,'fetch',async(url,opts)=>{
    assert.equal(String(url),env.APW_OAUTH_JWKS_URL);
    assert.equal(opts.redirect,'manual');
    return Response.json({keys:[{...jwk,kid:'signing',use:'sig'}]});
  });
  const now=Math.floor(Date.now()/1000);
  function token(extra={},header={},key=privateKey) {
    return new SignJWT({
      sub:'idp|42',iss:env.APW_OAUTH_ISSUER,aud:resource,scope:'openid review:read',
      client_id:'alpha',actor:'42',iat:now-10,exp:now+120,...extra,
    }).setProtectedHeader({kid:'signing',typ:'at+jwt',alg:'RS256',...header}).sign(key);
  }
  const valid=await token();
  const reviewer=String(2**52);
  const configured={...env,APW_MCP_ADDITIONAL_TELEGRAM_IDS:'43, '+reviewer};
  assert.equal(await authorizeMcp(post(await token({actor:'44'})),configured),44);
  assert.equal(await authorizeMcp(post(await token({actor:String(2**52-1)})),env),2**52-1);
  assert.equal((await authorizeMcp(post(await token({actor:reviewer})),configured)).status,401);
  assert.equal(await authorizeMcp(post(valid),env),42);
  assert.equal(await authorizeMcp(post(await token({client_id:'beta'},{typ:'application/at+jwt'}),
    {Origin:base}),env),42);
  for(const claims of [{client_id:'unknown'},{scope:'review:reader'},{iss:base},{aud:base},
      {actor:reviewer},{actor:'0'},{actor:'043'},{actor:'9007199254740992'},{actor:42},{actor:undefined},
      {exp:1},{iat:now+100},{iat:undefined},
      {sub:undefined},{exp:undefined},{nbf:now+10}]) {
    assert.equal((await authorizeMcp(post(await token(claims)),env)).status,401,JSON.stringify(claims));
  }
  for(const invalid of [await token({},{},other.privateKey),await token({},{typ:'JWT'}),
      await token({},{kid:undefined}),'a'.repeat(8193)]) {
    assert.equal((await authorizeMcp(post(invalid),env)).status,401);
  }
  assert.equal((await authorizeMcp(post(valid,{Origin:'https://unrelated.example.org'}),env)).status,403);
  assert.equal((await authorizeMcp(post(valid,{Host:'other.example.org'}),env)).status,421);
  const invalidMedia=await authorizeMcp(post(valid,{'Content-Type':'text/plain'}),env);
  assert.equal(invalidMedia.status,400);
  assert.match(await invalidMedia.text(),/application\/json/);
  assert.equal(network.mock.callCount(),1);
});
