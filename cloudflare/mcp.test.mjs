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
  contents:{[uri]:'<html>range</html>'}, guide:{overview:{workflows:{example:[{tool:'evaluate_hand'}]}}},
};

async function fixture(t,database,catalog=baseCatalog,actor='42',ctx) {
  const env={
    APW_MCP_RESOURCE:endpoint,APW_OAUTH_ISSUER:'https://auth.example.org/',
    APW_OAUTH_JWKS_URL:'https://auth.example.org/jwks/'+crypto.randomUUID(),APW_OAUTH_CLIENT_IDS:'web',
    APW_TELEGRAM_ID_CLAIM:'actor',APW_ALLOWED_TELEGRAM_ID:'42',APW_HAND_KEY:'test-only',
  };
  const {publicKey,privateKey}=await generateKeyPair('RS256');
  const jwk=await exportJWK(publicKey);
  const token=await new SignJWT({iss:env.APW_OAUTH_ISSUER,aud:endpoint,sub:'test|'+actor,
    scope:'review:read',actor,client_id:'web'}).setIssuedAt().setExpirationTime('2m')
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
      body:JSON.stringify({jsonrpc:'2.0',...payload})}),env,catalog,ctx);
  }
  async function rpc(method,params={}) {
    const response=await send({id:'x',method,params});
    assert.equal(response.status,200);
    const body=await response.json();
    assert.equal(body.id,'x');
    return body.result;
  }
  return {env,rpc,send,origin,hands};
}

test('authenticated MCP discovery, resource and local tools need no solver origin',async t=>{
  const catalog=baseCatalog;
  const {rpc,send,origin,hands}=await fixture(t);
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
  assert.deepEqual((await rpc('tools/call',{name:'get_coaching_guide'})).structuredContent,catalog.guide.overview);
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
  const unavailable={...payload,params:{name:'query_next_actions',arguments:{spot:{}}}};
  assert.equal((await send(unavailable)).status,503);
  assert.equal(origin.length,0);
});

const strategy={
  tool:{name:'search_strategy_articles',inputSchema:{properties:{
    tags:{anyOf:[{type:'array',items:{enum:['icm','bubble','oop']},minItems:1,maxItems:6},{type:'null'}]},
    source:{anyOf:[{type:'string',enum:['gtowizard','pokercoaching','bbz']},{type:'null'}]},
  }}},
  video:{name:'search_strategy_videos'},
};

test('guide returns a single static topic with no unrelated content or prototype access',async t=>{
  const step={tool:'search_strategy_videos',when:'video details'};
  const guide={overview:{workflows:{strategy_videos:[{tool:step.tool}]}},
    strategy_videos:{workflows:{strategy_videos:[step]}},completed_hand:{private:'other-section'}};
  const {rpc,origin,hands}=await fixture(t,undefined,{...baseCatalog,guide,strategy});
  const ask=args=>rpc('tools/call',{name:'get_coaching_guide',arguments:args});
  assert.deepEqual((await ask({})).structuredContent,guide.overview);
  assert.deepEqual((await ask({workflow:'strategy_videos'})).structuredContent,guide.strategy_videos);
  for(const workflow of ['__proto__','constructor','wrong',[],42,'']){
    const bad=await ask({workflow});
    assert.equal(bad.isError,true);
    assert.equal(bad.structuredContent,undefined);
  }
  assert.equal(origin.length+hands.length,0);
});

test('owner searches article metadata without a solver account or outbound user credentials',async t=>{
  const calls=[];
  const hit={article_id:9,title:'ICM',source:'gtowizard',url:'https://blog.gtowizard.com/icm/',
    tags:['Tournaments','ICM'],formats:['mtt'],format_basis:'tags',match_type:'hybrid',
    derived_tags:['risk premium'],study_tags:['icm','bubble'],classifier:'rules',
    published_at:'2026-04-01',link_only:false,
    excerpt:'Study',author:'Emma',indexed_at:'2026-12-20T12:00:00Z'};
  async function database(request) {
    assert.equal(request.headers.get('Authorization'),'Bearer fixture');
    const path=new URL(request.url).pathname;
    const args=await request.json();
    calls.push([path,args]);
    if(args.p_query==='unavailable') return Response.json({message:'internal error'},{status:400});
    return Response.json({status:'ok',semantic_available:args.p_embedding!==null,results:[hit]});
  }
  const {env,rpc,send,origin,hands}=await fixture(t,database,{...baseCatalog,strategy});
  env.SUPABASE_URL='https://db.example.org';
  env.SUPABASE_SERVICE_ROLE_KEY='fixture';
  env.HANDS={fetch:async(url,init)=>{
    assert.equal(url,'https://hands.internal/run');
    assert.equal(init.headers['X-APW-Hands'],env.APW_HAND_KEY);
    assert.equal(new Headers(init.headers).has('Authorization'),false);
    assert.equal(init.redirect,'manual');
    const payload=JSON.parse(init.body);
    hands.push(payload);
    if(payload.body.query==='ICM') throw new DOMException('timeout','TimeoutError');
    return Response.json({result:{embedding:[0.4,-0.1]}});
  }};
  assert.deepEqual((await rpc('tools/list')).tools,[...baseCatalog.tools,strategy.tool,strategy.video]);
  const search={name:'search_strategy_articles',arguments:{
    query:'ICM bubble',game_format:'mtt',source:'gtowizard',tags:['icm','bubble'],
    access:'do not send',embedding:[89],
  }};
  assert.equal((await send({id:1,method:'tools/call',params:search},{Authorization:''})).status,401);
  const answer=await rpc('tools/call',search);
  assert.deepEqual(answer.structuredContent.results,[hit]);
  assert.equal(answer.structuredContent.semantic_available,true);
  assert.deepEqual(JSON.parse(answer.content[0].text),answer.structuredContent);
  const fallback=await rpc('tools/call',{name:search.name,arguments:{query:'ICM'}});
  assert.equal(fallback.structuredContent.semantic_available,false);
  const byTags=await rpc('tools/call',{name:search.name,arguments:{
    tags:['bubble','icm'],game_format:'mtt',source:'pokercoaching',limit:3,
  }});
  assert.equal(byTags.isError,false);
  assert.deepEqual(calls,[
    ['/rest/v1/rpc/search_strategy_articles',{
      p_query:'ICM bubble',p_limit:5,p_game_format:'mtt',p_embedding:[0.4,-0.1],
      p_tags:['icm','bubble'],p_source:'gtowizard',
    }],
    ['/rest/v1/rpc/search_strategy_articles',{
      p_query:'ICM',p_limit:5,p_game_format:null,p_embedding:null,p_tags:null,p_source:null,
    }],
    ['/rest/v1/rpc/search_strategy_articles',{
      p_query:'',p_limit:3,p_game_format:'mtt',p_embedding:null,p_tags:['bubble','icm'],p_source:'pokercoaching',
    }],
  ]);
  for(const [args,hint] of [
    [{query:' '},/query.*tags/], [{source:'gtowizard'},/query.*tags/],
    [{query:'a'.repeat(161)},/query.*160/], [{query:'ICM',limit:9},/limit.*1.*8/],
    [{query:'ICM',game_format:'invalid'},/game_format.*cash.*mtt/],
    [{query:'ICM',tags:[]},/tags.*1.*6/], [{query:'ICM',tags:['unknown']},/tags.*tools\/list/],
    [{query:'ICM',tags:Array(7).fill('icm')},/tags.*1.*6/], [{query:'ICM',source:'unknown'},/source.*tools\/list/],
  ]) {
    const answer=await rpc('tools/call',{name:search.name,arguments:args});
    assert.equal(answer.isError,true);
    assert.match(answer.content[0].text,hint);
  }
  assert.deepEqual(hands,[
    {path:'mcp/strategy_embedding',uid:42,body:{query:'ICM bubble'},access:''},
    {path:'mcp/strategy_embedding',uid:42,body:{query:'ICM'},access:''},
  ]);
  assert.equal(calls.length,3);
  const error=await send({id:2,method:'tools/call',params:{...search,arguments:{query:'unavailable'}}});
  assert.equal(error.status,503);
  assert.doesNotMatch(await error.text(),/internal error/);
  assert.equal(origin.length,0);
});

test('verified Telegram users can discover and search articles without solver access',async t=>{
  const calls=[];
  const hit={article_id:12,title:'ICM',source:'gtowizard',url:'https://blog.gtowizard.com/icm/',
    tags:['Tournaments','ICM'],formats:['mtt'],format_basis:'tags',match_type:'hybrid',
    derived_tags:['risk premium'],study_tags:['icm'],classifier:'rules',
    published_at:'2026-04-01',link_only:false,
    excerpt:'Study',author:'Emma',indexed_at:'2026-12-20T12:00:00Z'};
  async function database(request) {
    assert.equal(request.headers.get('Authorization'),'Bearer fixture');
    calls.push([new URL(request.url).pathname,await request.json()]);
    return Response.json({status:'ok',semantic_available:true,results:[hit]});
  }
  const {env,rpc,origin,hands}=await fixture(t,database,{...baseCatalog,strategy},'53');
  env.SUPABASE_URL='https://db.example.org';
  env.SUPABASE_SERVICE_ROLE_KEY='fixture';
  env.HANDS={fetch:async(url,init)=>{
    assert.equal(url,'https://hands.internal/run');
    assert.equal(init.headers['X-APW-Hands'],env.APW_HAND_KEY);
    assert.equal(new Headers(init.headers).has('Authorization'),false);
    hands.push(JSON.parse(init.body));
    return Response.json({result:{embedding:[0.2,-0.3]}});
  }};
  assert.deepEqual((await rpc('tools/list')).tools,[...baseCatalog.tools,strategy.tool,strategy.video]);
  const result=await rpc('tools/call',{name:'search_strategy_articles',arguments:{query:'ICM',game_format:'mtt'}});
  assert.equal(result.isError,false);
  assert.deepEqual(result.structuredContent.results,[hit]);
  assert.deepEqual(hands,[{path:'mcp/strategy_embedding',uid:53,body:{query:'ICM'},access:''}]);
  assert.deepEqual(calls,[[
    '/rest/v1/rpc/search_strategy_articles',
    {p_query:'ICM',p_limit:5,p_game_format:'mtt',p_embedding:[0.2,-0.3],p_tags:null,p_source:null},
  ]]);
  assert.equal(origin.length,0);
});

test('node dispatch binds every tree to verified access and never forwards bearer tokens',async t=>{
  const db=[],nodes=[];
  const names=['query_next_actions','normalize_preflop_node','compare_solver_spots',
    'parse_hand_text','query_range_chart','analyze_structured_hand'];
  const catalog={...baseCatalog,tools:names.map(name=>({name})),nodeTools:names};
  let linked=true, user=53, expiration='2099-01-01';
  function database(req) {
    const url=new URL(req.url);
    assert.equal(url.pathname,'/rest/v1/users');
    assert.equal(url.searchParams.get('user_id'),'eq.53');
    db.push(req);
    if(url.searchParams.has('gto_refresh_token')) return Response.json(linked?[{user_id:53}]:[]);
    return Response.json([{user_id:user,gto_access_token:'test-access',gto_client_id:'client',
      gto_access_token_exp:expiration}]);
  }
  const {env,rpc,send,origin,hands}=await fixture(t,database,catalog,'53');
  env.SUPABASE_URL='https://db.example.org';
  env.SUPABASE_SERVICE_ROLE_KEY='test-key';
  const chart={content:[{type:'text',text:'grid'},{type:'image',mimeType:'image/png',data:'AA=='}]};
  env.NODES={fetch:async(url,init)=>{
    assert.equal(url,'https://nodes.internal/run');
    assert.equal(init.headers['X-APW-Hands'],env.APW_HAND_KEY);
    assert.equal(new Headers(init.headers).has('Authorization'),false);
    assert.equal(init.redirect,'manual');
    const event=JSON.parse(init.body);
    nodes.push(event);
    return Response.json({result:event.path==='mcp/query_range_chart'?chart:{status:'ok'}});
  }};
  const spot={effective_bb:20,mode_id:null,icm_requested_percent:null};
  const query={name:'query_next_actions',arguments:{spot}};
  assert.equal((await send({id:1,method:'tools/call',params:query},{Authorization:''})).status,401);
  assert.equal(db.length,0);
  assert.equal(nodes.length,0);
  for(const state of ['unlinked','mismatch','expired']) {
    linked=state!=='unlinked';
    user=state==='mismatch'?42:53;
    expiration=state==='expired'?'2020-01-01':'2099-01-01';
    const result=await rpc('tools/call',query);
    assert.equal(result.isError,true);
    assert.match(result.content[0].text,/GTO Wizard.*Extension/);
  }
  assert.equal(nodes.length,0);
  assert.equal(origin.length,0);
  const reads=db.length;
  for(const name of ['normalize_preflop_node','parse_hand_text']) {
    const result=await rpc('tools/call',{name,arguments:{text:'hand'}});
    assert.equal(result.structuredContent.status,'ok');
    assert.equal(nodes.at(-1).access,'');
  }
  assert.equal(db.length,reads);
  expiration='2099-01-01';
  const long={preflop_actions:'R2-R6-R12',flop_actions:'R3'};
  const queries=[spot,{mode_id:5},{solver_mode:'ICM'},{icm_requested_percent:12},
    {gametype:'MTTGeneral_ICM8m1000PTFT'},{gametype:'Cash6mGeneral_6mNL100R2'}]
    .map(spot=>({name:query.name,arguments:{spot}}));
  queries.push({name:'compare_solver_spots',arguments:{spots:[long,long,long,long]}},
    {name:'analyze_structured_hand',arguments:{hand:{},solution_size:'single'}});
  for(const params of queries) {
    const answer=await rpc('tools/call',params);
    assert.equal(answer.structuredContent.status,'ok');
    assert.deepEqual(nodes.at(-1),{uid:53,path:'mcp/'+params.name,body:params.arguments,
      access:{token:'test-access',client:'client',expiry:Date.parse(expiration)}});
  }
  assert.deepEqual(await rpc('tools/call',{name:'query_range_chart',arguments:{spot}}),chart);
  assert.equal(hands.length,0);
  assert.equal(origin.length,0);
});

test('MCP counts verified tool attempts with safe topics, even when telemetry fails',async t=>{
  const pending=[],rows=[];
  const ctx={waitUntil:p=>pending.push(p)};
  const {env,rpc,send}=await fixture(t,async req=>{
    if(req.url.endsWith('/rpc/search_strategy_articles')) return Response.json({results:[]});
    rows.push([new URL(req.url).pathname,await req.json()]);
    return Response.json({message:'offline'},{status:503});
  },{...baseCatalog,strategy},'71',ctx);
  env.SUPABASE_URL='https://db.example.org';
  env.SUPABASE_SERVICE_ROLE_KEY='fixture';
  const params={name:'search_strategy_articles',arguments:{
    query:'ICM private notes',tags:['bubble'],game_format:'mtt',access:'secret',
  }};
  await send({id:1,method:'tools/call',params},{Authorization:''});
  await rpc('tools/list');
  await rpc('tools/call',{name:'private unknown'});
  assert.equal((await rpc('tools/call',params)).isError,false);
  assert.equal((await rpc('tools/call',{name:'validate_hand',arguments:{hand:'AhKs',invalid:true}})).isError,true);
  const spot={board:'AhKs2c',effective_bb:20.5,first_in_position:'secret'};
  assert.equal((await send({id:2,method:'tools/call',params:{name:'query_next_actions',arguments:{spot}}})).status,503);
  await Promise.all(pending);
  assert.deepEqual(rows,[
    ['search_strategy_articles',['bubble','icm','mtt'],false],
    ['validate_hand',[],true],
    ['query_next_actions',['(20,40]bb','flop'],true],
  ].map(([p_tool,p_topics,p_failed])=>['/rest/v1/rpc/record_mcp_usage',{p_uid:71,p_tool,p_topics,p_failed}]));
});

test('protocol errors point to the correct discovery method or request field',async t=>{
  const {send,rpc}=await fixture(t);
  for(const [method,params,headers,code,hint] of [
    ['initialize',{}, {},-32602,/protocolVersion.*clientInfo.*capabilities/],
    ['ping',{}, {'MCP-Protocol-Version':'invalid'},-32600,/initialize/],
    ['resources/read',{uri:'private-input'}, {},-32002,/resources\/list/],
    ['tools/call',{name:'evaluate_hand',arguments:[]}, {},-32602,/arguments.*object/],
    ['private-input',{}, {},-32601,/tools\/call/],
  ]) {
    const body=await (await send({id:7,method,params},headers)).json();
    assert.equal(body.error.code,code);
    assert.match(body.error.message,hint);
    assert.doesNotMatch(body.error.message,/private-input/);
  }
  const unknown=await rpc('tools/call',{name:'private-input'});
  assert.equal(unknown.isError,true);
  assert.match(unknown.content[0].text,/tools\/list/);
});

test('tool failures keep the request id and hide private service details',async t=>{
  const {env,send}=await fixture(t);
  for(const fail of [()=>Response.json({error:'private detail'},{status:503}),
    ()=>{throw new Error('private detail')}]) {
    env.HANDS={fetch:fail};
    const response=await send({id:8,method:'tools/call',params:{name:'evaluate_hand'}});
    assert.equal(response.status,503);
    const body=await response.json();
    assert.equal(body.id,8);
    assert.match(body.error.message,/retry/i);
    assert.doesNotMatch(body.error.message,/private detail/);
  }
});

test('solver exceptions distinguish timeout and authorization without reflecting service messages',async t=>{
  const {env,send}=await fixture(t,req=>Response.json([req.url.includes('gto_refresh_token')?
    {user_id:42}:{user_id:42,gto_access_token:'test',gto_client_id:'client',gto_access_token_exp:'2099-01-01'}]),
    {...baseCatalog,nodeTools:['query_next_actions']});
  env.SUPABASE_URL='https://db.example.org';
  env.SUPABASE_SERVICE_ROLE_KEY='fixture';
  for(const [code,hint] of [['timeout',/timed out/i],['access_denied',/access/i]]) {
    env.NODES={fetch:()=>Response.json({code,error:'private detail'},{status:503})};
    const response=await send({id:8,method:'tools/call',params:{name:'query_next_actions'}});
    assert.equal(response.status,503);
    const {error}=await response.json();
    assert.match(error.message,hint);
    assert.doesNotMatch(error.message,/private detail/);
  }
});

test('live text and study requests stop before requesting credentials or embeddings',async t=>{
  const nodeTools=['parse_hand_text','analyze_text_hand'];
  const tools=[...baseCatalog.tools,...nodeTools.map(name=>({name}))];
  const {rpc,hands,origin}=await fixture(t,undefined,{...baseCatalog,tools,nodeTools,strategy,inPlay:'clock is on me'});
  for (const name of [strategy.tool.name,strategy.video.name,...nodeTools]) {
    const field=nodeTools.includes(name)?'text':'query';
    const answer=await rpc('tools/call',{name,arguments:{[field]:'Clock is on me, BB vs SB'}});
    assert.equal(answer.isError,true);
    assert.match(answer.content[0].text,/post-session/i);
  }
  assert.equal(hands.length+origin.length,0);
});

test('authenticated video search reaches the private index without solver access',async t=>{
  const {rpc,hands,origin}=await fixture(t,undefined,{...baseCatalog,strategy});
  const body={query:'泡沫期 BB 防守',game_format:'mtt',limit:1};
  const answer=await rpc('tools/call',{name:strategy.video.name,arguments:body});
  assert.equal(answer.isError,false);
  assert.deepEqual(hands,[{path:'mcp/search_strategy_videos',uid:42,body,access:''}]);
  assert.equal(origin.length,0);
});

test('online history uses the verified member and requires access for provider reads',async t=>{
  const reads={list_online_sessions:{},list_online_hands:{session_id:4},get_online_hand:{hand_id:'abc'}};
  const grade={name:'analyze_online_hand',arguments:{hand_id:'abc'}};
  const tools=[...Object.keys(reads),grade.name].map(name=>({name}));
  let expiry='2020-01-01';
  const lookups=[];
  function database(req) {
    const url=new URL(req.url);
    lookups.push(url.searchParams.get('user_id'));
    return Response.json([url.searchParams.has('gto_refresh_token')?{user_id:53}:
      {user_id:53,gto_access_token:'fixture',gto_client_id:'member',gto_access_token_exp:expiry}]);
  }
  const {env,rpc,hands}=await fixture(t,database,{...baseCatalog,tools},'53');
  env.SUPABASE_URL='https://db.example.org';
  env.SUPABASE_SERVICE_ROLE_KEY='test-key';
  for(const [name,body] of Object.entries(reads)) {
    assert.equal((await rpc('tools/call',{name,arguments:body})).isError,false);
    assert.deepEqual(hands.at(-1),{uid:53,path:'mcp/'+name,body,access:''});
  }
  assert.deepEqual(lookups,[]);
  assert.equal((await rpc('tools/call',grade)).isError,true);
  assert.equal(hands.length,3);
  expiry='2099-01-01';
  assert.equal((await rpc('tools/call',grade)).isError,false);
  assert.deepEqual(hands.at(-1),{uid:53,path:'mcp/'+grade.name,body:grade.arguments,
    access:{token:'fixture',client:'member',expiry:Date.parse(expiry)}});
  const recover={name:'get_online_hand',arguments:{hand_id:'abc',fetch_missing:true}};
  assert.equal((await rpc('tools/call',recover)).isError,false);
  assert.equal(hands.at(-1).access.token,'fixture');
  assert.ok(lookups.every(filter=>filter==='eq.53'));
});
