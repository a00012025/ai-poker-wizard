import test from 'node:test';
import assert from 'node:assert/strict';
import {generateKeyPair,exportJWK,SignJWT} from 'jose';
import {fetchMcp} from './mcp.ts';

const endpoint='https://review.example.org/mcp';
const uri='ui://solver/range.html';
const baseCatalog={
  serverInfo:{name:'Poker',version:'1'}, instructions:'get_coaching_guide',
  protocolVersions:['2025-11-25','2025-06-18'],
  tools:['get_coaching_guide','evaluate_hand','validate_hand','resolve_icm_spot','query_next_actions'].map(name=>({name})),
  resources:[{uri,mimeType:'text/html;profile=mcp-app'}],
  contents:{[uri]:'<html>range</html>'}, guide:{workflows:{example:'evaluate_hand'}},
};

async function fixture(t,database,catalog=baseCatalog) {
  const env={
    APW_MCP_RESOURCE:endpoint,APW_OAUTH_ISSUER:'https://auth.example.org/',
    APW_OAUTH_JWKS_URL:'https://auth.example.org/jwks'+(database?'/node':''),APW_OAUTH_CLIENT_IDS:'web',
    APW_TELEGRAM_ID_CLAIM:'actor',APW_ALLOWED_TELEGRAM_ID:'42',APW_HAND_KEY:'test-only',
  };
  const {publicKey,privateKey}=await generateKeyPair('RS256');
  const jwk=await exportJWK(publicKey);
  const token=await new SignJWT({iss:env.APW_OAUTH_ISSUER,aud:endpoint,sub:'test',
    scope:'review:read',actor:'42',client_id:'web'}).setIssuedAt().setExpirationTime('2m')
    .setProtectedHeader({alg:'RS256',typ:'at+jwt',kid:'one'}).sign(privateKey);
  const origin=[],hands=[];
  t.mock.method(globalThis,'fetch',async(url,init)=>{
    const req=new Request(url,init);
    if(req.url===env.APW_OAUTH_JWKS_URL) return Response.json({keys:[{...jwk,kid:'one'}]});
    if(new URL(req.url).hostname==='db.example.org') return database(req);
    origin.push(req);
    return Response.redirect('https://elsewhere.example.org/',307);
  });
  env.HANDS={fetch:async(url,init)=>{
    assert.equal(url,'https://hands.internal/run');
    const body=JSON.parse(init.body);
    assert.equal(init.headers['X-APW-Hands'],env.APW_HAND_KEY);
    hands.push(body);
    return body.body.invalid?Response.json({error:'invalid input'},{status:400}):Response.json({result:{valid:true}});
  }};
  function send(payload,headers={}) {
    return fetchMcp(new Request(endpoint,{method:'POST',headers:{Authorization:'Bearer '+token,
      Accept:'application/json','Content-Type':'application/json',...headers},
      body:JSON.stringify({jsonrpc:'2.0',...payload})}),env,catalog);
  }
  async function rpc(method,params={}) {
    const response=await send({id:'x',method,params});
    const body=await response.json();
    assert.equal(body.id,'x');
    return body.result;
  }
  return {env,rpc,send,origin,hands,token};
}

test('authenticated MCP discovery, resource and local tools need no solver origin',async t=>{
  const catalog=baseCatalog;
  const {rpc,send,origin,hands,token}=await fixture(t);
  const init={capabilities:{},clientInfo:{name:'trial',version:'1'}};
  for(const [requested,expected] of [['2025-06-18','2025-06-18'],['unknown','2025-11-25']]) {
    const result=await rpc('initialize',{...init,protocolVersion:requested});
    assert.equal(result.protocolVersion,expected);
    assert.equal(result.instructions,catalog.instructions);
  }
  assert.equal((await send({method:'notifications/initialized'})).status,202);
  assert.deepEqual(await rpc('ping'),{});
  assert.deepEqual((await rpc('tools/list')).tools,catalog.tools);
  assert.deepEqual((await rpc('resources/list')).resources,catalog.resources);
  assert.deepEqual((await rpc('resources/read',{uri})).contents[0],
    {...catalog.resources[0],text:catalog.contents[uri]});
  assert.deepEqual((await rpc('tools/call',{name:'get_coaching_guide'})).structuredContent,catalog.guide);
  const payload={method:'tools/call',id:0,params:{name:'evaluate_hand',arguments:{hand:'AhKs'}}};
  assert.equal((await send(payload,{Authorization:''})).status,401);
  assert.equal((await send(payload,{Accept:'text/event-stream'})).status,406);
  assert.equal((await send(payload,{'MCP-Protocol-Version':'unknown'})).status,400);
  assert.equal((await send({...payload,extra:'牌'.repeat(11000)})).status,413);
  assert.equal(hands.length,0);
  for(const name of ['evaluate_hand','validate_hand','resolve_icm_spot']) {
    const answer=await rpc('tools/call',{name,arguments:{hand:'AhKs'}});
    assert.deepEqual(answer.structuredContent,{valid:true});
    assert.deepEqual(JSON.parse(answer.content[0].text),answer.structuredContent);
    assert.deepEqual(hands.at(-1),{path:'mcp/'+name,uid:42,body:{hand:'AhKs'},access:''});
  }
  assert.equal((await rpc('tools/call',{name:'validate_hand',arguments:{invalid:true}})).isError,true);
  assert.ok((await send({id:1,method:'tools/call',params:{name:'unknown'}})).ok);
  assert.equal(origin.length,0);
  const forward={...payload,params:{name:'query_next_actions',arguments:{spot:{}}}};
  assert.equal((await send(forward)).status,502);
  assert.equal(origin.length,1);
  assert.equal(origin[0].url,endpoint);
  assert.equal(origin[0].redirect,'manual');
  assert.equal(origin[0].headers.get('Authorization'),'Bearer '+token);
  assert.deepEqual(await origin[0].json(),{jsonrpc:'2.0',...forward});
});

test('node dispatch binds solver access to the verified user and falls back before unsupported work',async t=>{
  const db=[],nodes=[];
  const names=['query_next_actions','normalize_preflop_node','compare_solver_spots'];
  const catalog={...baseCatalog,tools:names.map(name=>({name})),nodeTools:names,
    chipEvTrees:['MTTGeneral','MTTMRonlyGeneral','MTTGeneral_8m']};
  let linked=true, user=42, expiration='2099-01-01';
  function database(req) {
    const url=new URL(req.url);
    assert.equal(url.pathname,'/rest/v1/users');
    assert.equal(url.searchParams.get('user_id'),'eq.42');
    db.push(req);
    if(url.searchParams.has('gto_refresh_token')) return Response.json(linked?[{user_id:42}]:[]);
    return Response.json([{user_id:user,gto_access_token:'test-access',gto_client_id:'client',
      gto_access_token_exp:expiration}]);
  }
  const {env,rpc,send,origin,hands}=await fixture(t,database,catalog);
  env.SUPABASE_URL='https://db.example.org';
  env.SUPABASE_SERVICE_ROLE_KEY='test-key';
  env.NODES={fetch:async(url,init)=>{
    assert.equal(init.headers['X-APW-Hands'],env.APW_HAND_KEY);
    assert.equal(init.redirect,'manual');
    nodes.push(JSON.parse(init.body));
    return Response.json({result:{status:'ok'}});
  }};
  const query=(spot)=>({id:1,method:'tools/call',params:{name:names[0],arguments:{spot}}});
  const spot={effective_bb:20,mode_id:null,icm_requested_percent:null};
  assert.equal((await send(query(spot),{Authorization:''})).status,401);
  for(const other of [{mode_id:5},{icm_requested_percent:12},{gametype:'MTTGeneral_ICM8m1000PTFT'},
      {gametype:'Cash6mGeneral_6mNL100R2'}])
    assert.equal((await send(query(other))).status,502);
  await send({id:1,method:'tools/call',params:{name:names[2],arguments:{spots:[spot,{mode_id:5}]}}});
  assert.equal(db.length,0);
  assert.equal(nodes.length,0);
  for (const state of ['unlinked','mismatch','expired']) {
    linked=state!=='unlinked';
    user=state==='mismatch'?99:42;
    expiration=state==='expired'?'2020-01-01':'2099-01-01';
    assert.equal((await send(query(spot))).status,502);
  }
  assert.equal(origin.length,8);
  assert.equal(nodes.length,0);
  expiration='2099-01-01';
  const answer=await rpc('tools/call',query(spot).params);
  assert.equal(answer.structuredContent.status,'ok');
  assert.deepEqual(nodes[0],{uid:42,path:'mcp/query_next_actions',body:{spot},
    access:{token:'test-access',client:'client',expiry:Date.parse(expiration)}});
  assert.equal(hands.length,0);
  assert.equal(origin.length,8);
  const reads=db.length;
  const args={effective_bb:20,players_at_table:6,acting_position:'BTN',first_in:true};
  await rpc('tools/call',{name:names[1],arguments:args});
  assert.equal(nodes[1].access,'');
  assert.equal(db.length,reads);
  const long={preflop_actions:"R2-R6-R12",flop_actions:"R3"};
  const compare=spots=>send({id:1,method:"tools/call",params:{name:names[2],arguments:{spots}}});
  assert.equal((await compare([long,long,long,long])).status,502);
  assert.equal(db.length,reads);
  assert.equal((await compare([long,long])).status,200);
});
