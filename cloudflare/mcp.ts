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
type Catalog={
  instructions:string;
  serverInfo:object;
  protocolVersions:string[];
  tools:{name:string}[];
  resources:{uri:string,mimeType?:string}[];
  contents:Record<string,string>;
  guide:object;
  nodeTools?:string[];
  chipEvTrees?:string[];
};
type Id=number|string;
const limit=32768;
const handTools=new Set(['evaluate_hand','validate_hand','resolve_icm_spot']);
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

function toolOutput(id:Id,value:object|string) {
  const content=[{type:'text',text:typeof value==='string'?value:JSON.stringify(value)}];
  return success(id,typeof value==='string'?{content,isError:true}:
    {content,structuredContent:value,isError:false});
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

// A zone route sends a same-zone subrequest to the existing tunnel origin.
// Only forward authenticated solver calls, never follow redirects carrying Bearer.
async function forward(request:Request,env:Env,raw:string) {
  const outgoing=new Headers();
  for (const name of ['Authorization','Content-Type','Accept','MCP-Protocol-Version','Origin']) {
    const value=request.headers.get(name);
    if (value) outgoing.set(name,value);
  }
  const response=await fetch(env.APW_MCP_RESOURCE,{
    method:'POST',headers:outgoing,body:raw,redirect:'manual',
  });
  if (response.status>=300 && response.status<400) {
    await response.body?.cancel();
    return new Response(null,{status:502});
  }
  return response;
}

function supportsNode(name:string,args:Record<string,unknown>,catalog:Catalog) {
  if (!catalog.nodeTools?.includes(name)) return false;
  if (name==='normalize_preflop_node') return true;
  const spots=name==='compare_solver_spots'?args.spots:[args.spot];
  if (name==="compare_solver_spots" && Array.isArray(spots)) {
    // Each raise needs next-actions, plus one solution per spot. Allow three
    // provider attempts each and reserve five subrequests for auth and dispatch.
    let reads=spots.length;
    for (const spot of spots) {
      if (!object(spot)) return false;
      for (const field of ["preflop_actions","flop_actions","turn_actions","river_actions"]) {
        const line=spot[field];
        if (typeof line==="string") reads+=line.match(/R/g)?.length??0;
      }
    }
    if (reads*3+5>50) return false;
  }
  return Array.isArray(spots) && spots.length>0 && spots.every(spot=>
    object(spot) && spot.mode_id==null && spot.solver_mode==null &&
    spot.icm_requested_percent==null && (spot.gametype===undefined ||
      (typeof spot.gametype==='string' && catalog.chipEvTrees?.includes(spot.gametype))));
}

async function solverAccess(env:Env,uid:number) {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) return null;
  const db=createClient(env.SUPABASE_URL,env.SUPABASE_SERVICE_ROLE_KEY,{
    auth:{autoRefreshToken:false,persistSession:false,detectSessionInUrl:false},
  });
  return await isLinked(db,uid)?current(db,uid):null;
}

async function callTool(id:Id,params:Record<string,unknown>,uid:number,env:Env,
                        catalog:Catalog,request:Request,raw:string) {
  const name=params.name;
  const args=params.arguments??{};
  if (typeof name!=='string' || !object(args)) return failure(id,-32602,'Invalid arguments');
  if (!catalog.tools.some(tool=>tool.name===name)) return toolOutput(id,'Unknown tool');
  if (name==='get_coaching_guide') return toolOutput(id,catalog.guide);
  let service=env.HANDS;
  let url='https://hands.internal/run';
  let access:Awaited<ReturnType<typeof current>>|''='';
  if (!handTools.has(name)) {
    if (!env.NODES || !supportsNode(name,args,catalog)) return forward(request,env,raw);
    if (name!=='normalize_preflop_node') {
      access=await solverAccess(env,uid);
      if (!access) return forward(request,env,raw);
    }
    service=env.NODES;
    url='https://nodes.internal/run';
  }
  const response=await service.fetch(url,{
    method:'POST',redirect:'manual',
    headers:{'Content-Type':'application/json','X-APW-Hands':env.APW_HAND_KEY},
    body:JSON.stringify({uid,path:'mcp/'+name,body:args,access}),
  });
  const data=await response.json() as {result?:object,error?:string};
  if (response.status===400 && typeof data.error==='string') return toolOutput(id,data.error);
  if (!response.ok || !object(data.result)) return failure(id,-32603,'Tool unavailable',503);
  return toolOutput(id,data.result);
}

async function dispatch(request:Request,env:Env,catalog:Catalog,uid:number) {
  if (request.method!=='POST') return new Response(null,{status:405,headers:{Allow:'POST'}});
  if (!request.headers.get('Accept')?.split(',').some(s=>s.trim().startsWith('application/json')))
    return failure(null,-32600,'Not Acceptable: Client must accept application/json',406);
  if (request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()!=='application/json')
    return failure(null,-32600,'Unsupported Media Type',415);
  let raw,value:unknown;
  try {
    raw=await boundedBody(request);
    if (raw===null) return failure(null,-32600,'Request body too large',413);
    value=JSON.parse(raw);
  } catch {
    return failure(null,-32700,'Parse error',400);
  }
  if (!object(value) || value.jsonrpc!=='2.0') return failure(null,-32600,'Invalid Request',400);
  const {id,method,params={}}=value;
  const version=request.headers.get('MCP-Protocol-Version');
  if (method!=='initialize' && version && !catalog.protocolVersions.includes(version))
    return failure(null,-32600,'Unsupported protocol version',400);
  if (id===undefined && typeof method==='string') return new Response(null,{status:202});
  if (typeof id!=='string' && !(typeof id==='number' && Number.isSafeInteger(id)))
    return failure(null,-32600,'Invalid Request',400);
  if (!method && ('result' in value || 'error' in value)) return new Response(null,{status:202});
  if (typeof method!=='string') return failure(id,-32600,'Invalid Request',400);
  if (!object(params)) return failure(id,-32602,'Invalid params');
  switch (method) {
    case 'initialize': {
      const {protocolVersion,clientInfo,capabilities}=params;
      if (typeof protocolVersion!=='string' || !object(capabilities) || !object(clientInfo) ||
          typeof clientInfo.name!=='string' || typeof clientInfo.version!=='string')
        return failure(id,-32602,'Invalid initialization');
      return success(id,{
        protocolVersion:catalog.protocolVersions.includes(protocolVersion)
          ?protocolVersion:catalog.protocolVersions[0],
        serverInfo:catalog.serverInfo,instructions:catalog.instructions,
        capabilities:{tools:{listChanged:false},resources:{subscribe:false,listChanged:false},
          prompts:{listChanged:false}},
      });
    }
    case 'ping': return success(id,{});
    case 'tools/list': return success(id,{tools:catalog.tools});
    case 'prompts/list': return success(id,{prompts:[]});
    case 'resources/list': return success(id,{resources:catalog.resources});
    case 'resources/templates/list': return success(id,{resourceTemplates:[]});
    case 'resources/read': {
      const resource=catalog.resources.find(item=>item.uri===params.uri);
      if (!resource) return failure(id,-32002,'Resource not found');
      const {uri,mimeType}=resource;
      return success(id,{contents:[{uri,mimeType,text:catalog.contents[uri]}]});
    }
    case 'tools/call': return callTool(id,params,uid,env,catalog,request,raw);
    default: return failure(id,-32601,'Method not found');
  }
}

export async function fetchMcp(request:Request,env:Env,catalog:Catalog):Promise<Response> {
  try {
    const identity=await authorizeMcp(request,env);
    if (identity instanceof Response) return identity;
    return await dispatch(request,env,catalog,identity);
  } catch {
    return failure(null,-32603,'Service unavailable',503);
  }
}
