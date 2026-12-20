import {createRemoteJWKSet,decodeProtectedHeader,jwtVerify} from 'jose';

type McpEnv={
  APW_MCP_RESOURCE:string;
  APW_OAUTH_ISSUER:string;
  APW_OAUTH_JWKS_URL:string;
  APW_TELEGRAM_ID_CLAIM:string;
  APW_OAUTH_CLIENT_IDS:string;
  APW_ALLOWED_TELEGRAM_ID:string;
};

const metadataPath='/.well-known/oauth-protected-resource/mcp';
const scope='review:read';
let keys:{url:string,resolve:ReturnType<typeof createRemoteJWKSet>}|undefined;

function fixedUrl(value:string) {
  const url=new URL(value);
  if(url.protocol!=='https:' || url.username || url.password || url.search || url.hash)
    throw new Error('Invalid OAuth configuration');
  return url;
}

function metadata(request:Request,resource:URL,issuer:URL) {
  const headers={'X-APW-Transport':'worker','Access-Control-Allow-Origin':'*','Cache-Control':'public, max-age=3600'};
  if(request.method==='OPTIONS')
    return new Response(null,{headers:{...headers,'Access-Control-Allow-Methods':'GET, OPTIONS'}});
  if(request.method==='HEAD') return new Response(null,{headers});
  if(request.method!=='GET') return new Response('Use GET to read MCP metadata.',{status:405,headers:{Allow:'GET, HEAD, OPTIONS'}});
  return Response.json({resource:resource.href,authorization_servers:[issuer.href],
    scopes_supported:[scope],bearer_methods_supported:['header']},{headers});
}

function challenge(resource:URL) {
  const details={error:'invalid_token',error_description:'Authentication required. Reconnect MCP and sign in with Telegram.'};
  return Response.json(details,{status:401,headers:{
    'WWW-Authenticate':'Bearer error="invalid_token", error_description="'+details.error_description+'", '+
      'resource_metadata="'+resource.origin+metadataPath+'"',
    'Cache-Control':'no-store',
  }});
}

async function identity(request:Request,env:McpEnv,jwks:URL) {
  const auth=request.headers.get('Authorization');
  if(!auth || !/^Bearer /i.test(auth) || auth.length>8192+7) return null;
  const token=auth.slice(7);
  if(token.split('.').length!==3) return null;
  try {
    const {alg,typ,kid}=decodeProtectedHeader(token);
    if(alg!=='RS256' || (typ!=='at+jwt' && typ!=='application/at+jwt') ||
       typeof kid!=='string' || !kid) return null;
    if(keys?.url!==jwks.href) {
      keys={url:jwks.href,resolve:createRemoteJWKSet(jwks,{cacheMaxAge:300_000,timeoutDuration:5000})};
    }
    const {payload}=await jwtVerify(token,keys.resolve,{
      issuer:env.APW_OAUTH_ISSUER,audience:env.APW_MCP_RESOURCE,algorithms:['RS256'],
      requiredClaims:['exp','iat','sub','client_id','scope'],
    });
    const actor=payload[env.APW_TELEGRAM_ID_CLAIM];
    if(typeof actor!=='string' || !/^[1-9][0-9]{0,15}$/.test(actor) || Number(actor)>=2**52 ||
       typeof payload.sub!=='string' || !payload.sub ||
       typeof payload.iat!=='number' || payload.iat>Math.floor(Date.now()/1000) ||
       typeof payload.client_id!=='string' || !payload.client_id ||
       !env.APW_OAUTH_CLIENT_IDS.split(',').map(c=>c.trim()).includes(payload.client_id) ||
       typeof payload.scope!=='string' || !payload.scope.split(/\s+/).includes(scope)) return null;
    return Number(actor);
  } catch {
    // Never include the token, identity or provider exception in responses or logs.
    return null;
  }
}

export async function authorizeMcp(request:Request,env:McpEnv):Promise<number|Response> {
  const resource=fixedUrl(env.APW_MCP_RESOURCE);
  const issuer=fixedUrl(env.APW_OAUTH_ISSUER);
  const jwks=fixedUrl(env.APW_OAUTH_JWKS_URL);
  const url=new URL(request.url);
  if(resource.pathname!=='/mcp') throw new Error('Invalid MCP resource');
  if(url.origin!==resource.origin || (request.headers.get('Host')??url.host)!==resource.host)
    return new Response('Host mismatch. Check the configured MCP server URL.',{status:421});
  if(url.pathname===metadataPath) return metadata(request,resource,issuer);
  if(url.pathname!==resource.pathname) return new Response('Use the MCP endpoint at /mcp.',{status:404});
  const uid=await identity(request,env,jwks);
  if(!uid) return challenge(resource);
  if(request.method==='POST' && !request.headers.get('Content-Type')?.toLowerCase().startsWith('application/json'))
    return new Response('Set Content-Type to application/json.',{status:400});
  const origin=request.headers.get('Origin');
  if(origin && origin!==resource.origin) return new Response('Origin mismatch. Check the MCP client origin.',{status:403});
  return uid;
}
