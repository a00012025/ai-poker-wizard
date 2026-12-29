import {directoryKeys} from './study/directory.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,readdirSync} from 'node:fs';
import {registerHooks} from 'node:module';
import {gunzipSync,gzipSync} from 'node:zlib';
import {bundleSite,bundleSiteModules} from './bundle-site.mjs';
import {studyText} from './study/documents.js';
import {articleById,routeByKey} from './study/course/library.js';
import {topicData,searchData} from './study/browse.js';
import {census} from './study/coverage.js';
import {depths,openingID} from './study/opening-book.js';
import nodes from './study/data.js';
import {includeLowReach} from './study/low-reach.js';
import {sliceStudy} from './study-slices.mjs';

const parts=await bundleSiteModules();
const hash=body=>createHash('sha256').update(body).digest('hex');

// Model the Worker's text and ArrayBuffer module boundary, keeping
// every production ESM import, export, URL and module cache key unchanged.
let run=0;
async function install(t,failure,boards=parts['study-boards.bin']){
  const root='file:///test-site-'+(++run)+'/';
  const loaded=[];
  const hook=registerHooks({
    resolve(key,ctx,next){
      if(key.startsWith('node:'))return next(key,ctx);
      if(key.startsWith(root)||ctx.parentURL?.startsWith(root))
        return {url:new URL(key,ctx.parentURL).href,shortCircuit:true};
      return next(key,ctx);
    },
    load(url,ctx,next){
      if(!url.startsWith(root))return next(url,ctx);
      const name=url.slice(root.length);
      assert.ok(Object.hasOwn(parts,name),name);
      loaded.push(name);
      const source=name===failure?'throw new Error("fixture detail")':
        name.endsWith('.bin')?'export default Buffer.from("'+boards.toString('base64')+'","base64").buffer':
        name.endsWith('.txt')?'export default '+JSON.stringify(parts[name]):parts[name];
      return {format:'module',source,shortCircuit:true};
    },
  });
  t.after(()=>hook.deregister());
  const {default:site}=await import(root+'site.js');
  const reads=[];
  const env={STUDY_PUBLIC:{async fetch(url){
    const path=new URL(url).pathname;
    reads.push(path);
    if(path===failure)return new Response('private diagnostic',{status:500});
    return Object.hasOwn(parts.assets,path)?new Response(parts.assets[path]):new Response(null,{status:404});
  }}};
  return {loaded,reads,open:(path,method='GET',headers={},ctx)=>site.fetch(
    new Request('https://ai-poker-wizard.app'+path,{method,headers}),env,ctx)};
}

test('dynamic study pages and scripts reuse caches.default without importing heavy modules on a hit',async t=>{
  const store=new Map();
  const puts=[];
  const waitUntil=[];
  const cache={
    async match(req){
      const key=typeof req==='string'?req:req.url;
      return store.get(key)?.clone();
    },
    async put(req,res){
      const key=typeof req==='string'?req:req.url;
      puts.push(key);
      store.set(key,new Response(await res.arrayBuffer(),{status:res.status,headers:res.headers}));
    },
  };
  const prevCaches=globalThis.caches;
  globalThis.caches={default:cache};
  t.after(()=>{
    if(prevCaches===undefined)delete globalThis.caches;
    else globalThis.caches=prevCaches;
  });
  const ctx={waitUntil:p=>waitUntil.push(p)};

  const first=await install(t);
  const path='/study/spot/c30-BTN-Ad6s2h-XB.md';
  const miss=await first.open(path+'?bust=1','GET',{},ctx);
  assert.equal(miss.status,200);
  assert.equal(miss.headers.get('x-cache'),'MISS');
  assert.match(miss.headers.get('cache-control')??'',/s-maxage=/);
  const missBody=await miss.text();
  assert.ok(first.loaded.includes('study-pages.js'));
  await Promise.all(waitUntil.splice(0));
  assert.equal(puts.length,1);

  // Fresh Worker instance simulates another isolate at the same colo.
  const second=await install(t);
  const hit=await second.open(path+'?bust=2','GET',{},ctx);
  assert.equal(hit.status,200);
  assert.equal(hit.headers.get('x-cache'),'HIT');
  assert.equal(await hit.text(),missBody);
  assert.deepEqual(second.loaded,['site.js']);

  const headHit=await second.open(path+'?bust=3','HEAD',{},ctx);
  assert.equal(headHit.status,200);
  assert.equal(headHit.headers.get('x-cache'),'HIT');
  assert.equal(headHit.body,null);
  assert.deepEqual(second.loaded,['site.js']);

  // /study.js caches cleanly by ETag and skips study-program.js on a hit.
  const scriptMiss=await first.open('/study.js','GET',{},ctx);
  assert.equal(scriptMiss.status,200);
  assert.equal(scriptMiss.headers.get('x-cache'),'MISS');
  assert.match(scriptMiss.headers.get('cache-control')??'',/s-maxage=/);
  const scriptBody=await scriptMiss.text();
  await Promise.all(waitUntil.splice(0));
  assert.equal(puts.length,2);

  const third=await install(t);
  const scriptHit=await third.open('/study.js','GET',{},ctx);
  assert.equal(scriptHit.status,200);
  assert.equal(scriptHit.headers.get('x-cache'),'HIT');
  assert.equal(await scriptHit.text(),scriptBody);
  assert.deepEqual(third.loaded,['site.js']);

  // Errors (503/404) must never be written to caches.default.
  const broken=await install(t,'study-pages.js');
  const err=await broken.open('/study/spot/uncached-error','GET',{},ctx);
  assert.equal(err.status,503);
  await Promise.all(waitUntil.splice(0));
  assert.equal(puts.length,2);
  const missing=await third.open('/study/spot/does-not-exist','GET',{},ctx);
  assert.equal(missing.status,404);
  await Promise.all(waitUntil.splice(0));
  assert.equal(puts.length,2);
});

test('the entry can serve static pages, reader, HEAD and conditional requests without the study tables',async t=>{
  const {loaded,open}=await install(t);
  assert.deepEqual(Object.keys(parts).sort(),['assets','site.js','study-boards.bin','study-data.txt','study-pages.js','study-program.js']);
  for(const path of ['/study-boards.bin','/study/assets/study-boards.bin']){
    assert.equal((await open(path)).status,404,path);
  }
  for(const path of ['/','/privacy','/support','/logo.png','/favicon-48.png','/robots.txt','/sitemap.xml','/study.js?reader=1']){
    assert.equal((await open(path)).status,200,path);
  }
  const head=await open('/study.js','HEAD');
  assert.equal(head.body,null);
  const tag=head.headers.get('etag');
  assert.ok(tag);
  for(const method of ['GET','HEAD']){
    const response=await open('/study.js',method,{'If-None-Match':'"previous", '+tag.slice(2)});
    assert.equal(response.status,304);
    assert.equal(response.body,null);
    assert.equal(response.headers.get('etag'),tag);
  }
  assert.equal((await open('/study.js','POST')).status,405);
  assert.deepEqual(loaded,['site.js']);
});

test('the course map, directories and LLM index open without the solver and match a live render',async t=>{
  const {loaded,open,reads}=await install(t);
  const paths=['/study','/study.md','/study/search.json','/study/topics.json','/study/llms.txt','/llms.txt'];
  const entries=new Map();
  for(const path of paths){
    const head=await open(path,'HEAD');
    assert.equal(head.status,200);
    assert.equal(head.body,null);
    const tag=head.headers.get('etag');
    assert.ok(tag);
    assert.equal((await open(path,'GET',{'If-None-Match':tag})).status,304);
  }
  assert.deepEqual(loaded,['site.js']);
  assert.deepEqual(reads,[]);
  for(const path of paths){
    const page=await open(path);
    const body=await page.text();
    assert.equal(page.headers.get('etag'),'W/"'+createHash('sha256').update(body).digest('hex')+'"');
    entries.set(path,{type:page.headers.get('content-type').split(';')[0],body});
  }
  assert.deepEqual(loaded,['site.js']);
  const doc=studyText('/study');
  for(const path of ['/study.md','/study/llms.txt','/llms.txt']){
    assert.equal(entries.get(path).type,path.endsWith('.md')?'text/markdown':'text/plain');
    assert.ok(entries.get(path).body===doc,path);
  }
  assert.ok(entries.get('/study/search.json').body===JSON.stringify(searchData()));
  assert.ok(entries.get('/study/topics.json').body===JSON.stringify(topicData(census(Object.values(nodes)))));
  assert.ok(entries.get('/study').body.includes('id="reader-data"'));
  assert.equal((await open('/study-index.js')).status,404);
});

async function assetDirectories(open){
  const paths=body=>body.match(/\/study\/assets\/[\w-]+\/[0-9a-f]+\.txt/g)??[];
  const root=paths(await (await open('/study.js')).text());
  async function directory(key){
    const path=root.find(path=>path.startsWith('/study/assets/'+key+'/'));
    assert.ok(path,key);
    return paths(await (await open(path)).text());
  }
  return {root,pre:await directory('meta'),boards:await directory('meta-boards'),spreads:await directory('matchups')};
}

test('streams and concurrent requests reuse one copy of the original snapshot across both stores',async t=>{
  const {loaded,open}=await install(t);
  const [one,two]=await Promise.all([open('/study.js'),open('/study.js?retry=1')]);
  assert.ok(!loaded.includes('study-pages.js'));
  const reader=one.body.getReader();
  assert.ok((await reader.read()).value.length>0);
  await reader.cancel();
  const digest=createHash('sha256');
  let bytes=0;
  for await(const chunk of two.body){
    assert.ok(chunk.length>0&&chunk.length<=65536);
    digest.update(chunk);
    bytes+=chunk.length;
  }
  assert.ok(bytes<Buffer.byteLength(parts['study-data.txt'])/10);
  // Every byte of the original snapshot still has to survive the public
  // transfer, including offsets following multibyte labels and suits.
  const {root,pre,boards:boardPaths,spreads}=await assetDirectories(open);
  assert.ok(spreads.length>0&&spreads.every(path=>path.startsWith('/study/assets/spread-')));
  const dir=new URL('./study/',import.meta.url);
  const files=readdirSync(dir).filter(f=>f.endsWith('.json')).sort((a,b)=>a.localeCompare(b));
  const tables=Object.fromEntries(files.map(f=>[f,JSON.parse(readFileSync(new URL(f,dir),'utf8'))]));
  const excerpts=JSON.parse(readFileSync(new URL('content/preflop/rare-responses.json',dir),'utf8'));
  tables['lesson-actions.json']=includeLowReach(tables['lesson-actions.json'],excerpts);
  const {data,index}=sliceStudy(tables);
  const complete=createHash('sha256'),decisions=createHash('sha256'),text=createHash('sha256');
  let boardBytes=0;
  for(const [key,bounds] of Object.entries(index)){
    const raw=data.slice(...bounds),version=hash(raw);
    const path='/study/assets/'+key+'/'+version.slice(0,24)+'.txt';
    const paths=key.startsWith('b-')?boardPaths:key.startsWith('p-')?pre:key.startsWith('spread-')?spreads:root;
    assert.equal(paths.shift(),path);
    if(paths!==root){
      decisions.update(raw);
      if(paths===boardPaths)boardBytes+=Buffer.byteLength(raw);
    }else text.update(raw);
    const tag='W/"'+version+'"';
    const head=await open(path,'HEAD');
    assert.equal(head.status,200,path);
    assert.equal(head.headers.get('etag'),tag,path);
    assert.equal(head.body,null,path);
    const unchanged=await open(path,'GET',{'If-None-Match':tag});
    assert.equal(unchanged.status,304,path);
    assert.equal(unchanged.body,null,path);
    const slice=await open(path);
    assert.equal(slice.status,200,path);
    assert.equal(slice.headers.get('etag'),tag,path);
    const body=createHash('sha256');
    let sent=0;
    for await(const chunk of slice.body){
      assert.ok(chunk.length>0&&chunk.length<=65536);
      complete.update(chunk);
      body.update(chunk);
      sent+=chunk.length;
    }
    assert.equal(sent,Buffer.byteLength(raw),path);
    assert.equal(body.digest('hex'),version,path);
  }
  assert.deepEqual([root.length,pre.length,boardPaths.length,spreads.length],[0,0,0,0]);
  assert.equal(complete.digest('hex'),hash(data));
  assert.equal(hash(parts['study-data.txt']),text.digest('hex'));
  const packed=parts['study-boards.bin'];
  assert.ok(Buffer.isBuffer(packed)&&packed.length<boardBytes);
  assert.equal(hash(gunzipSync(packed)),decisions.digest('hex'));
  assert.ok(!loaded.includes('study-pages.js'));
  assert.equal(two.headers.get('etag'),'W/"'+digest.digest('hex')+'"');
  const pages=await Promise.all([open('/study'),open('/study/lesson/core-rfi.md')]);
  assert.deepEqual(pages.map(r=>r.status),[200,200]);
  assert.deepEqual(loaded.sort(),['site.js','study-boards.bin','study-data.txt','study-program.js']);
});

test('an unreadable preflop or board gzip member affects only its slice, never a sibling or cache hit',async t=>{
  const original=await install(t);
  const {boards,pre}=await assetDirectories(original.open);
  const damaged=Buffer.from(parts['study-boards.bin']);
  for(const [path] of [boards,pre]){
    const raw=await (await original.open(path)).text();
    const offset=damaged.indexOf(gzipSync(raw));
    assert.notEqual(offset,-1,'missing independent gzip member for '+path);
    damaged[offset]^=255;
  }
  const {open}=await install(t,undefined,damaged);
  for(const paths of [boards,pre]){
    const first=paths[0],last=paths.at(-1);
    assert.notEqual(first,last);
    const head=await open(first,'HEAD');
    assert.equal(head.status,200);
    assert.equal((await open(first,'GET',{'If-None-Match':head.headers.get('etag')})).status,304);
    const failed=await open(first);
    assert.equal(failed.status,503);
    assert.equal(failed.headers.get('cache-control'),'no-store');
    const next=await open(last);
    assert.equal(next.status,200);
    assert.equal(next.headers.get('etag'),'W/"'+hash(await next.text())+'"');
  }
});

test('multipart and self-contained Workers agree on public responses and UTF-8 bytes',async t=>{
  const {open}=await install(t);
  const source=await bundleSite(parts);
  // Load the exact preview bytes once. Turning the entire textbook into a
  // base64 module URL also keeps its encoded and decoded copies in the heap.
  const preview='study-preview:bundle';
  const hook=registerHooks({load(url,ctx,next){
    return url===preview?{format:'module',source,shortCircuit:true}:next(url,ctx);
  }});
  t.after(()=>hook.deregister());
  const {default:single}=await import(preview);
  for(const path of ['/','/privacy','/support','/logo.png','/favicon-48.png','/robots.txt','/sitemap.xml','/study','/study/lesson/core-rfi',
    '/study/spot/c30-BTN-Ad6s2h-XB.md','/study/equity/c30-BTN-Ad6s2h-XB/AA/80',
    '/study/topics.json','/study/search.json','/study.md','/llms.txt','/study/unknown',
    '/study-data.txt','/study-boards.bin','/study-pages.js','/study.js','/study.js?reader=1']){
    const published=await open(path);
    const offline=await single.fetch(new Request('https://ai-poker-wizard.app'+path));
    assert.equal(published.status,offline.status,path);
    assert.deepEqual([...published.headers],[...offline.headers],path);
    const digest=async r=>{
      const hash=createHash('sha256');
      for await(const chunk of r.body)hash.update(chunk);
      return hash.digest('hex');
    };
    assert.equal(await digest(published),await digest(offline),path);
  }
});

test('a failed page module leaves the public site and independent downloads available',async t=>{
  const {open}=await install(t,'study-pages.js');
  for(const method of ['GET','HEAD']){
    assert.equal((await open('/study',method)).status,200);
    assert.equal((await open('/study/lesson/core-rfi',method)).status,200);
    const bad=await open('/study/spot/c30-BTN',method);
    assert.equal(bad.status,503);
    assert.equal(bad.headers.get('cache-control'),'no-store');
    assert.doesNotMatch(await bad.text(),/fixture detail/);
    if(method==='HEAD')assert.equal(bad.body,null);
  }
  assert.equal((await open('/support')).status,200);
  const download=await open('/study.js');
  assert.equal(download.status,200);
  await download.body.cancel();
});

test('Worker downloads reuse a bounded buffer only once the native sink has consumed it',async t=>{
  const {open}=await install(t);
  const buffers=new Set();
  globalThis.IdentityTransformStream=class extends TransformStream{
    constructor(){
      super({transform(bytes,controller){
        buffers.add(bytes.buffer);
        controller.enqueue(bytes.slice());
      }});
    }
  };
  t.after(()=>delete globalThis.IdentityTransformStream);
  const response=await open('/study.js');
  const hash=createHash('sha256');
  for await(const chunk of response.body)hash.update(chunk);
  assert.equal(buffers.size,1);
  assert.ok([...buffers][0].byteLength<=65536);
  assert.equal(response.headers.get('etag'),'W/"'+hash.digest('hex')+'"');
});

test('program import failures do not disable rendering, reader downloads or ETag validation',async t=>{
  const {open}=await install(t,'study-program.js');
  const failed=await open('/study.js');
  assert.equal(failed.status,503);
  assert.equal(failed.headers.get('cache-control'),'no-store');
  assert.doesNotMatch(await failed.text(),/fixture detail/);
  const head=await open('/study.js','HEAD');
  assert.equal(head.status,200);
  assert.equal((await open('/study.js','GET',{'If-None-Match':head.headers.get('etag')})).status,304);
  // Old HTML can outlive a release. Every version must still get the reader,
  // while a fresh stage lesson must bypass cached scripts without its controls.
  const lesson=parts.assets['/study/lesson/approach-open-ace.html'];
  const current=lesson.match(/src="(\/study\.js\?reader=\d+)"/)?.[1];
  const legacy=['/study.js?reader=1','/study.js?reader=2','/study.js?reader=3'];
  assert.ok(current&&!legacy.includes(current),current);
  for(const path of [...legacy,current])assert.equal((await open(path)).status,200,path);
  assert.equal((await open('/study')).status,200);
});

test('per-tool imports have immutable URLs and validate exactly the bytes we serve',async t=>{
  const {loaded,open}=await install(t);
  const doc=await (await open('/study/equity/c30-BTN-7d6c5c-X/88/80')).text();
  const paths=[...doc.matchAll(/rel="modulepreload" href="(\/study\/code\/[^"]+)"/g)].map(match=>match[1]);
  assert.ok(paths.some(path=>path.includes('/equity-'))&&paths.some(path=>path.includes('/shared-')));
  assert.equal(new Set(paths).size,paths.length);
  const tags=new Map();
  for(const path of paths){
    const head=await open(path,'HEAD');
    assert.equal(head.status,200);
    assert.equal(head.body,null);
    const tag=head.headers.get('etag');
    const cached=await open(path,'GET',{'If-None-Match':tag});
    assert.equal(cached.status,304);
    assert.equal(cached.body,null);
    tags.set(path,tag);
  }
  assert.equal((await open('/study/code/missing.js')).status,404);
  assert.equal((await open(paths[0],'POST')).status,405);
  assert.ok(!loaded.includes('study-program.js'));
  for(const [path,tag] of tags){
    const module=await open(path);
    assert.equal(module.status,200);
    assert.equal(module.headers.get('etag'),tag);
    assert.match(module.headers.get('content-type'),/^text\/javascript/);
    assert.match(module.headers.get('cache-control'),/immutable/);
    assert.equal(tag,'W/"'+hash(await module.text())+'"');
  }
});

test('a fixed lesson reads only its published asset, even with an unavailable solver renderer',async t=>{
  const {open,reads,loaded}=await install(t,'study-pages.js');
  const path='/study/lesson/branch-turn-movement-flush';
  for(const ext of ['', '.md']){
    const res=await open(path+ext+'?ver=static');
    const page=await res.text();
    assert.equal(res.status,200);
    assert.ok(page.includes('8♠️5♠️'));
    const cached=await open(path+ext,'GET',{'If-None-Match':res.headers.get('etag')});
    assert.equal(cached.status,304);
    assert.equal((await open(path+ext,'HEAD')).status,200);
  }
  for(const ext of ['.html', '.md.md','-not-found'])assert.equal((await open(path+ext)).status,404);
  assert.deepEqual(reads,[path+'.html',path+'.md']);
  assert.deepEqual(loaded,['site.js']);
});

test('static failures do not expose internal data or trigger an expensive fallback',async t=>{
  const path='/study/lesson/core-rfi';
  const {open,loaded}=await install(t,path+'.html');
  const r=await open(path);
  assert.equal(r.status,503);
  assert.equal(r.headers.get('cache-control'),'no-store');
  assert.doesNotMatch(await r.text(),/diagnostic/);
  assert.equal((await open(path+'.md')).status,200);
  assert.deepEqual(loaded,['site.js']);
});

test('each published lesson keeps one canonical HTML page and its exact source Markdown',()=>{
  // The blind lesson already carries its 30bb tree. The other stacks
  // are separate static resources, each anchored to the correct SB.
  const otherDepths=depths.filter(d=>d!==30);
  const approach='/study/index/approach';
  assert.ok(parts.assets[approach+'.md']===studyText(approach));
  assert.ok(parts.assets[approach+'.html'].includes('href="https://ai-poker-wizard.app/study/approach/'));
  for(const key of routeByKey.keys())assert.ok(Object.hasOwn(parts.assets,'/study/topic/'+key+'.html'),key);
  const sliceAssetKeys=Object.keys(parts.assets).filter(k=>k.startsWith('/study/assets/'));
  const codeAssetKeys=Object.keys(parts.assets).filter(k=>k.startsWith('/study/code/'));
  assert.ok(sliceAssetKeys.length>0&&codeAssetKeys.length>0);
  assert.equal(Object.keys(parts.assets).length,7+2*directoryKeys.length+routeByKey.size+2*articleById.size+otherDepths.length+sliceAssetKeys.length+codeAssetKeys.length);
  assert.ok(!Object.hasOwn(parts.assets,'/study/blinds/30.json'));
  for(const depth of otherDepths){
    const path='/study/blinds/'+depth+'.json';
    const decisions=JSON.parse(parts.assets[path]);
    const sb=openingID('multi',depth,'SB');
    assert.equal(decisions[sb].actor,'SB',path);
    for(const id of Object.keys(decisions))assert.equal(nodes[id].stacks[6],depth,id);
  }
  for(const id of articleById.keys()){
    const url='/study/lesson/'+id,body=parts.assets[url+'.html'],doc=parts.assets[url+'.md'];
    assert.ok(doc===studyText(url),id);
    assert.ok(body.includes('href="https://ai-poker-wizard.app'+url+'"'),id);
    assert.ok(body.includes('type="text/markdown" href="'+url+'.md"'),id);
    const state=JSON.parse(body.match(/id="reader-data">([^<]+)<\/script>/)[1]);
    assert.ok(state.doc===doc,id);
    const article=body.split('<article class="reader">')[1].split('</article>')[0];
    for(const [,path] of article.matchAll(/href="(\/study\/(?!lesson\/)[^"]+)"/g)){
      assert.ok(doc.includes(path+'.md)'),id+' '+path);
    }
    for(const [,name] of article.matchAll(/data-material="([^"]+)"/g)){
      assert.ok(state.preload.panels[name],id+' '+name);
    }
  }
});

test('individual lessons share a single immutable stylesheet without a copy of every lesson id or the entire tool menu',async t=>{
  const {open,loaded}=await install(t);
  const styles=new Set();
  for(const lesson of ['core-rfi','branch-turn-movement-flush']){
    const page=await open('/study/lesson/'+lesson);
    const csp=page.headers.get('content-security-policy');
    const stylesAllowed=csp.split(';').map(p=>p.trim().split(/\s+/)).find(t=>t[0]==='style-src');
    assert.ok(stylesAllowed.includes("'self'"),'required for the shared reader stylesheet');
    assert.ok(!stylesAllowed.includes('*'));
    const html=await page.text();
    const path=html.match(/<link id="reader-style" rel="stylesheet" href="([^"]+)"/)?.[1];
    assert.ok(path,lesson);
    styles.add(path);
    const info=JSON.parse(html.match(/id="reader-data">([^<]+)<\/script>/)[1]);
    assert.ok(!Object.hasOwn(info,'aliases'));
    assert.ok(!Object.hasOwn(info.preload,'defaults'));
  }
  assert.equal(styles.size,1);
  const path=[...styles][0],r=await open(path);
  assert.equal(r.status,200);
  assert.match(r.headers.get('content-type'),/^text\/css/);
  assert.match(r.headers.get('cache-control'),/immutable/);
  const css=await r.text();
  assert.equal(path,'/study/styles/book-'+hash(css).slice(0,24)+'.css');
  assert.equal((await open(path,'GET',{'If-None-Match':r.headers.get('etag')})).status,304);
  assert.equal((await open('/study/styles/absent.css')).status,404);
  assert.deepEqual(loaded,['site.js']);
});

test('equity deep links load the browser chart without opening the solver renderer',async t=>{
  const {loaded,open}=await install(t,'study-pages.js');
  const path='/study/equity/c30-BTN-7d6c5c-X/88/80';
  for(const suffix of ['', '/joint/1/8s8c']){
    const response=await open(path+suffix);
    assert.equal(response.status,200);
    const html=await response.text();
    assert.ok(html.includes('href="'+path+suffix+'.md"'));
    assert.ok(html.includes('noindex,nofollow'));
    assert.ok(html.includes('src="/study.js"'));
    const head=await open(path+suffix,'HEAD');
    assert.equal(head.status,200);
    assert.equal(head.body,null);
  }
  for(const bad of [path+'/curve',path+'/curve/0/8s8s',path+'/joint/1/8s8c/wrong',
    path.replace('/80','/101'),path.replace('c30-BTN-7d6c5c-X','unknown')]){
    assert.equal((await open(bad)).status,404,bad);
  }
  assert.ok(!loaded.includes('study-pages.js'));
});

test('published study directories survive an unavailable solver renderer',async t=>{
  const {open,loaded}=await install(t,'study-pages.js');
  const path='/study/index/equity';
  const response=await open(path);
  assert.equal(response.status,200);
  const html=await response.text();
  assert.ok(html.includes('noindex,nofollow'));
  assert.ok(html.includes('rel="modulepreload"'));
  assert.ok(html.includes('href="https://ai-poker-wizard.app/study/equity/'));
  const raw=await open(path+'.md');
  assert.equal(raw.status,200);
  assert.ok(await raw.text()===studyText(path));
  assert.ok(!loaded.includes('study-pages.js'));
});

test('crawlers can read published lessons and indexes without following unbounded tool combinations',async t=>{
  const {open,loaded}=await install(t,'study-pages.js');
  const robots=await (await open('/robots.txt')).text();
  for(const route of ['equity','spot','report','turns','pressure']){
    assert.ok(robots.includes('Disallow: /study/'+route+'/'),route);
  }
  assert.doesNotMatch(robots,/Disallow: \/study\/(lesson|topic|index|code|assets|styles)\//);
  for(const path of ['/study/unknown/test','/study/equity/unknown/AA/80.md','/study/spot/d30-CO-SB-2/bad.md']){
    assert.equal((await open(path)).status,404,path);
  }
  assert.ok(!loaded.includes('study-pages.js'));
});
