import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {registerHooks} from 'node:module';
import {bundleSite,bundleSiteModules} from './bundle-site.mjs';

const parts=await bundleSiteModules();

// Node has no native text module loader. Model only that boundary, keeping
// every production ESM import, export, URL and module cache key unchanged.
let run=0;
async function install(t,failure){
  const root='file:///test-site-'+(++run)+'/';
  const loaded=[];
  const hook=registerHooks({
    resolve(key,ctx,next){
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
        name.endsWith('.txt')?'export default '+JSON.stringify(parts[name]):parts[name];
      return {format:'module',source,shortCircuit:true};
    },
  });
  t.after(()=>hook.deregister());
  const {default:site}=await import(root+'site.js');
  return {loaded,open:(path,method='GET',headers={})=>site.fetch(
    new Request('https://ai-poker-wizard.app'+path,{method,headers}))};
}

test('the entry can serve static pages, reader, HEAD and conditional requests without the study tables',async t=>{
  const {loaded,open}=await install(t);
  assert.deepEqual(Object.keys(parts).sort(),['site.js','study-data.txt','study-pages.js','study-program.js']);
  for(const path of ['/','/privacy/','/support','/logo.png','/study.js?reader=1']){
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

test('streams and concurrent page requests reuse the same text module without decoding it for downloads',async t=>{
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
  const program=await (await open('/study.js')).text();
  const paths=program.match(/\/study\/assets\/[\w-]+\/[0-9a-f]+\.txt/g);
  const complete=createHash('sha256');
  for(const path of new Set(paths)){
    const slice=await open(path);
    assert.equal(slice.status,200,path);
    for await(const chunk of slice.body){
      assert.ok(chunk.length>0&&chunk.length<=65536);
      complete.update(chunk);
    }
  }
  assert.equal(complete.digest('hex'),createHash('sha256').update(parts['study-data.txt']).digest('hex'));
  assert.ok(!loaded.includes('study-pages.js'));
  assert.equal(two.headers.get('etag'),'W/"'+digest.digest('hex')+'"');
  const pages=await Promise.all([open('/study'),open('/study/lesson/core-rfi.md')]);
  assert.deepEqual(pages.map(r=>r.status),[200,200]);
  assert.deepEqual(loaded.sort(),Object.keys(parts).sort());
});

test('multipart and self-contained Workers agree on public responses and UTF-8 bytes',async t=>{
  const {open}=await install(t);
  const source=await bundleSite();
  const {default:single}=await import('data:text/javascript;base64,'+source.toString('base64'));
  for(const path of ['/','/privacy','/support','/logo.png','/study','/study/lesson/core-rfi',
    '/study/spot/c30-BTN-Ad6s2h-XB.md','/study/equity/c30-BTN-Ad6s2h-XB/AA/80',
    '/study/topics.json','/study/search.json','/study.md','/llms.txt','/study/unknown',
    '/study-data.txt','/study-pages.js','/study.js','/study.js?reader=1']){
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
    const bad=await open('/study',method);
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
  assert.equal((await open('/study.js?reader=1')).status,200);
  assert.equal((await open('/study')).status,200);
});
