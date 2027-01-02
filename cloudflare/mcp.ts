import {createClient} from '@supabase/supabase-js';
import {current,isLinked} from './gtow.ts';
import {authorizeMcp} from './mcp_auth.ts';

type Binding={fetch(url:string,init:RequestInit):Promise<Response>};
type Env=Parameters<typeof authorizeMcp>[1] & {
  APW_HAND_KEY:string;
  HANDS:Binding;
  NODES?:Binding;
  SUPABASE_URL?:string;
  SUPABASE_SERVICE_ROLE_KEY?:string;
};
type ArticleFilters={
  tags:{anyOf:({items:{enum:string[]},minItems:number,maxItems:number}|{type:'null'})[]};
  source:{anyOf:{enum?:string[]}[]};
};
type Catalog={
  instructions:string;
  inPlay?:string;
  serverInfo:object;
  protocolVersions:string[];
  tools:{name:string}[];
  resources:{uri:string,mimeType?:string}[];
  contents:Record<string,string>;
  guide:Record<string,object>;
  strategy?:{tool:{name:string,inputSchema:{properties:ArticleFilters}},video:{name:string}};
  nodeTools?:string[];
};
type Id=number|string;
const limit=32768;
const toolUnavailable='Tool unavailable. Retry later and do not infer a result.';
const localTools=new Set([
  'evaluate_hand','validate_hand','resolve_icm_spot','search_strategy_videos',
  'list_online_sessions','list_online_hands','get_online_hand',
]);
const headers={'Cache-Control':'no-store'};

function object(value:unknown):value is Record<string,unknown> {
  return value!==null && typeof value==='object' && !Array.isArray(value);
}

function success(id:Id,result:object) {
  return Response.json({jsonrpc:'2.0',id,result},{headers});
}

function failure(id:Id|null,code:number,message:string,status=200) {
  return Response.json({jsonrpc:'2.0',id,error:{code,message}},{status,headers});
}

function toolOutput(value:object|string) {
  const content=[{type:'text',text:typeof value==='string'?value:JSON.stringify(value)}];
  return typeof value==='string'?{content,isError:true}:
    {content,structuredContent:value,isError:false};
}

async function boundedBody(request:Request) {
  if (Number(request.headers.get('Content-Length'))>limit) return null;
  const reader=request.body?.getReader();
  if (!reader) return '';
  const bytes=new Uint8Array(limit);
  let count=0;
  while (true) {
    const {done,value}=await reader.read();
    if (done) return new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(0,count));
    if (count+value.length>limit) {
      await reader.cancel();
      return null;
    }
    bytes.set(value,count);
    count+=value.length;
  }
}

function database(env:Env) {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) return null;
  return createClient(env.SUPABASE_URL,env.SUPABASE_SERVICE_ROLE_KEY,{
    auth:{autoRefreshToken:false,persistSession:false,detectSessionInUrl:false},
  });
}

async function solverAccess(env:Env,uid:number) {
  const db=database(env);
  return db && await isLinked(db,uid)?current(db,uid):null;
}

function privateRequest(env:Env,uid:number,name:string,body:Record<string,unknown>,
                        access:Awaited<ReturnType<typeof current>>|''=''):RequestInit {
  return {
    method:'POST',redirect:'manual',
    headers:{'Content-Type':'application/json','X-APW-Hands':env.APW_HAND_KEY},
    body:JSON.stringify({uid,path:'mcp/'+name,body,access}),
  };
}

async function articleEmbedding(env:Env,uid:number,query:string) {
  try {
    const response=await env.HANDS.fetch('https://hands.internal/run',{
      ...privateRequest(env,uid,'strategy_embedding',{query}),
      signal:AbortSignal.timeout(10_000),
    });
    if (!response.ok) return null;
    const data=await response.json();
    if (!object(data) || !object(data.result)) return null;
    const {embedding}=data.result;
    return Array.isArray(embedding) && embedding.length && embedding.every(Number.isFinite)?embedding:null;
  } catch {
    return null;
  }
}

async function searchArticles(id:Id,args:Record<string,unknown>,env:Env,uid:number,filters:ArticleFilters) {
  const {query='',limit=5,game_format=null,tags=null,source=null}=args;
  if (typeof query!=='string' || [...query].length>160)
    return toolOutput('Use a text query of at most 160 characters.');
  if (!query.trim() && tags===null)
    return toolOutput('Provide a nonempty query or at least one entry in tags.');
  if (typeof limit!=='number' || !Number.isInteger(limit) || limit<1 || limit>8)
    return toolOutput('Set limit to an integer from 1 to 8.');
  if (game_format!==null && game_format!=='cash' && game_format!=='mtt')
    return toolOutput('Set game_format to cash or mtt, or omit it.');
  // Validate against the same vocabulary that FastMCP publishes to clients.
  const spec=filters.tags.anyOf.find(s=>'items' in s);
  if (!spec) return failure(id,-32603,'Article filters unavailable. Retry later.',503);
  if (tags!==null && (!Array.isArray(tags) || tags.length<spec.minItems || tags.length>spec.maxItems ||
      !tags.every(tag=>spec.items.enum.includes(tag))))
    return toolOutput('Choose tags from tools/list ('+spec.minItems+' to '+spec.maxItems+' entries).');
  if (source!==null && (typeof source!=='string' || !filters.source.anyOf.some(s=>s.enum?.includes(source))))
    return toolOutput('Choose source from the enum in tools/list or omit the filter.');
  const db=database(env);
  if (!db) return failure(id,-32603,'Article index unavailable. Retry later before citing any results.',503);
  const term=query.trim();
  const embedding=term?await articleEmbedding(env,uid,term):null;
  if (term && !embedding) console.warn('Using keyword-only article search');
  const {data,error}=await db.rpc('search_strategy_articles',{
    p_query:term,p_limit:limit,p_game_format:game_format,p_embedding:embedding,p_tags:tags,p_source:source,
  });
  if (error || !object(data)) return failure(id,-32603,'Article index unavailable. Retry later before citing any results.',503);
  return toolOutput(data);
}

type Context={waitUntil(work:Promise<void>):void};

function queryTopics(name:string,args:Record<string,unknown>,catalog:Catalog) {
  const topics=new Set<string>();
  if (name===catalog.strategy?.tool.name) {
    const tags=catalog.strategy.tool.inputSchema.properties.tags.anyOf.find(s=>'items' in s);
    const words=typeof args.query==='string'?args.query.toLowerCase().split(/[^a-z0-9]+/).join(' '):'';
    for (const tag of tags?.items.enum??[]) {
      if ((Array.isArray(args.tags) && args.tags.includes(tag)) ||
          (' '+words+' ').includes(' '+tag.replaceAll('-',' ')+' ')) topics.add(tag);
      if (topics.size===6) break;
    }
    if (args.game_format==='cash' || args.game_format==='mtt') topics.add(args.game_format);
  }
  const query=name==='search_solver_solutions' && object(args.query)?args.query:null;
  if (query && (query.format==='icm' || query.format==='pko' || query.format==='chipev'))
    topics.add(query.format==='chipev'?'chip-ev':query.format);
  const spot=object(args.spot)?args.spot:null;
  const depth=(spot??query)?.effective_bb;
  if (typeof depth==='number' && depth>0 && depth<=10000)
    topics.add(depth<=20?'≤20bb':depth<=40?'(20,40]bb':depth<=80?'(40,80]bb':'>80bb');
  if (spot) {
    const board=spot.board??'';
    if (typeof board==='string' && /^(?:[2-9TJQKA][cdhs]){0,5}$/.test(board)) {
      const street=name==='query_aggregate_report'?(board?'turn':'flop'):
        ['preflop','','','flop','turn','river'][board.length/2];
      if (street) topics.add(street);
    }
    if (typeof spot.first_in_position==='string' && /^(UTG(\+1)?|LJ|HJ|CO|BTN|SB)$/.test(spot.first_in_position))
      topics.add(spot.first_in_position+' RFI');
  }
  if (args.street==='preflop' || args.street==='flop' || args.street==='turn' || args.street==='river')
    topics.add(args.street);
  return [...topics].sort();
}

async function recordUsage(env:Env,uid:number,name:string,args:Record<string,unknown>,catalog:Catalog,failed:boolean) {
  try {
    const db=database(env);
    if (db) {
      const {error}=await db.rpc('record_mcp_usage',{
        p_uid:uid,p_tool:name,p_topics:queryTopics(name,args,catalog),p_failed:failed,
      }).abortSignal(AbortSignal.timeout(5000));
      if (!error) return;
    }
  } catch {
    // Never log request data or database exceptions.
  }
  console.warn('MCP usage write failed');
}

function toolList({tools,strategy}:Catalog) {
  return strategy?[...tools,strategy.tool,strategy.video]:tools;
}

async function callTool(id:Id,params:Record<string,unknown>,uid:number,env:Env,catalog:Catalog,ctx?:Context) {
  const name=params.name;
  const args=params.arguments??{};
  if (typeof name!=='string' || !object(args)) return failure(id,-32602,'tools/call requires a string name and an arguments object. Check tools/list.');
  if (!toolList(catalog).some(tool=>tool.name===name))
    return success(id,toolOutput('Unknown tool. Choose a name from tools/list.'));
  let failed=true;
  try {
    const result=await runTool(id,name,args,uid,env,catalog);
    if (result instanceof Response) return result;
    failed=result.isError===true;
    return success(id,result);
  } catch {
    return failure(id,-32603,toolUnavailable,503);
  } finally {
    ctx?.waitUntil(recordUsage(env,uid,name,args,catalog,failed));
  }
}

async function runTool(id:Id,name:string,args:Record<string,unknown>,uid:number,env:Env,catalog:Catalog) {
  const {strategy,guide}=catalog;
  const text=(name===strategy?.tool.name||name===strategy?.video.name)?args.query:
    (name==='parse_hand_text'||name==='analyze_text_hand')?args.text:undefined;
  if (catalog.inPlay && typeof text==='string' && new RegExp(catalog.inPlay,'i').test(text))
    return toolOutput('Post-session study only. Finish the hand before requesting a review.');
  if (strategy?.tool.name===name)
    return searchArticles(id,args,env,uid,strategy.tool.inputSchema.properties);
  if (name==='get_coaching_guide') {
    const key=args.workflow===undefined?'overview':args.workflow;
    if (typeof key!=='string'||!Object.hasOwn(guide,key))
      return toolOutput('Unknown workflow. Call get_coaching_guide with no arguments for available names.');
    return toolOutput(guide[key]);
  }
  let service=env.HANDS;
  let url='https://hands.internal/run';
  let access:Awaited<ReturnType<typeof current>>|''='';
  const recover=name==='get_online_hand' && args.fetch_missing===true;
  if (!localTools.has(name) || recover) {
    if (name!=='analyze_online_hand' && !recover) {
      if (!env.NODES || !catalog.nodeTools?.includes(name)) return failure(id,-32603,toolUnavailable,503);
      service=env.NODES;
      url='https://nodes.internal/run';
    }
    if (name!=='normalize_preflop_node' && name!=='parse_hand_text') {
      access=await solverAccess(env,uid);
      if (!access) return toolOutput('無法取得有效的 GTO Wizard 授權。請登入本人的 GTO Wizard，確認 Chrome Extension 已配對並完成同步後再試。');
    }
  }
  const response=await service.fetch(url,privateRequest(env,uid,name,args,access));
  const data=await response.json() as {result?:object,error?:string,code?:string};
  if (response.status===400 && typeof data.error==='string') return toolOutput(data.error);
  if (!response.ok || !object(data.result)) {
    if (response.status===503 && data.code==='timeout')
      return failure(id,-32603,'Solver timed out. Narrow the request or retry later.',503);
    if (response.status===503 && data.code==='access_denied')
      return failure(id,-32603,'Solver access denied. Check your GTO Wizard account and subscription.',503);
    return failure(id,-32603,toolUnavailable,503);
  }
  if (name==='query_range_chart') return data.result as {isError?:boolean};
  return toolOutput(data.result);
}

async function dispatch(request:Request,env:Env,catalog:Catalog,uid:number,ctx?:Context) {
  if (request.method!=='POST') return new Response("Send a POST request to /mcp.",{status:405,headers:{Allow:'POST'}});
  if (!request.headers.get('Accept')?.split(',').some(s=>s.trim().startsWith('application/json')))
    return failure(null,-32600,'Not Acceptable: Client must accept application/json',406);
  if (request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()!=='application/json')
    return failure(null,-32600,'Set Content-Type to application/json.',415);
  let value:unknown;
  try {
    const raw=await boundedBody(request);
    if (raw===null) return failure(null,-32600,'Reduce the JSON body to at most '+limit+' bytes.',413);
    value=JSON.parse(raw);
  } catch {
    return failure(null,-32700,'Send a valid UTF-8 JSON object.',400);
  }
  if (!object(value) || value.jsonrpc!=='2.0') return failure(null,-32600,'Send one JSON-RPC 2.0 object with jsonrpc set to 2.0.',400);
  const {id,method,params={}}=value;
  const version=request.headers.get('MCP-Protocol-Version');
  if (method!=='initialize' && version && !catalog.protocolVersions.includes(version))
    return failure(null,-32600,'Use the MCP-Protocol-Version returned by initialize.',400);
  if (id===undefined && typeof method==='string') return new Response(null,{status:202});
  if (typeof id!=='string' && !(typeof id==='number' && Number.isSafeInteger(id)))
    return failure(null,-32600,'Use a string or safe integer for the request id.',400);
  if (!method && ('result' in value || 'error' in value)) return new Response(null,{status:202});
  if (typeof method!=='string') return failure(id,-32600,'Provide a string method.',400);
  if (!object(params)) return failure(id,-32602,'Supply params as a JSON object.');
  switch (method) {
    case 'initialize': {
      const {protocolVersion,clientInfo,capabilities}=params;
      if (typeof protocolVersion!=='string' || !object(capabilities) || !object(clientInfo) ||
          typeof clientInfo.name!=='string' || typeof clientInfo.version!=='string')
        return failure(id,-32602,'Provide protocolVersion, clientInfo with name and version, and a capabilities object.');
      return success(id,{
        protocolVersion:catalog.protocolVersions.includes(protocolVersion)
          ?protocolVersion:catalog.protocolVersions[0],
        serverInfo:catalog.serverInfo,instructions:catalog.instructions,
        capabilities:{tools:{listChanged:false},resources:{subscribe:false,listChanged:false},
          prompts:{listChanged:false}},
      });
    }
    case 'ping': return success(id,{});
    case 'tools/list': return success(id,{tools:toolList(catalog)});
    case 'prompts/list': return success(id,{prompts:[]});
    case 'resources/list': return success(id,{resources:catalog.resources});
    case 'resources/templates/list': return success(id,{resourceTemplates:[]});
    case 'resources/read': {
      const resource=catalog.resources.find(item=>item.uri===params.uri);
      if (!resource) return failure(id,-32002,'Unknown resource. Copy the uri from resources/list.');
      const {uri,mimeType}=resource;
      return success(id,{contents:[{uri,mimeType,text:catalog.contents[uri]}]});
    }
    case 'tools/call': return callTool(id,params,uid,env,catalog,ctx);
    default: return failure(id,-32601,'Unknown method. Use tools/list for discovery and tools/call to invoke a tool.');
  }
}

export async function fetchMcp(request:Request,env:Env,catalog:Catalog,ctx?:Context):Promise<Response> {
  try {
    const identity=await authorizeMcp(request,env);
    if (identity instanceof Response) return identity;
    return await dispatch(request,env,catalog,identity,ctx);
  } catch {
    return failure(null,-32603,'MCP service unavailable. Retry later.',503);
  }
}
