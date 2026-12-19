import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from 'node:crypto';
import {bundleSite} from "./bundle-site.mjs";

const bundle=await bundleSite();
const {default: site} = await import("data:text/javascript;base64," + bundle.toString("base64"));

const open = (path, method = "GET") => site.fetch(new Request("https://ai-poker-wizard.app" + path, { method }));

test('the single Worker module keeps the embedded snapshots in one-byte source text',()=>{
  assert.equal(bundle.some(b=>b>127),false);
});

test('the study script streams in bounded chunks instead of retaining a second full download',async()=>{
  const res=await open('/study.js');
  const digest=createHash('sha256');
  for await(const chunk of res.body){
    assert.ok(chunk.byteLength<=64*1024,chunk.byteLength+' byte chunk');
    digest.update(chunk);
  }
  assert.equal(res.headers.get('etag'),'W/"'+digest.digest('hex')+'"');
});

test("install page leads to the correct release, pairing and public policies", async () => {
  const page = await open("/");
  const html = await page.text();
  assert.equal(page.status, 200);
  for (const url of [
    "https://github.com/a00012025/ai-poker-wizard/releases/tag/ext-v3.0.3",
    "https://t.me/ai_poker_wizard_bot", "/privacy", "/support"
  ]) assert.ok(html.includes(`href="${url}"`));
  assert.match(html, /\/pair/);
});

test("policy and support are distinct, publicly readable documents without tracking scripts", async () => {
  for (const [path, markers] of [
    ["/privacy", ["Auth0", "review:read", "Supabase", "OpenAI", "Cloudflare", "Telegram", "/logout", "GTOW", "自動開啟", "/schedule on", "/schedule off"]],
    ["/support/", ["ChatGPT", "https://github.com/a00012025/ai-poker-wizard/issues", "/revoke", "/pair"]],
  ]) {
    const page = await open(path + "?ignored=private-marker");
    assert.equal(page.status, 200);
    assert.match(page.headers.get("content-type"), /text\/html.*utf-8/i);
    assert.equal(page.headers.get("set-cookie"), null);
    const html = await page.text();
    assert.doesNotMatch(html, /<script|private-marker/i);
    for (const marker of markers) assert.ok(html.includes(marker), marker);
  }
});

test("unknown paths, non-reading methods and HEAD have distinct responses", async () => {
  assert.equal((await open("/token")).status, 404);
  assert.equal((await open("/constructor")).status, 404);
  assert.equal((await open("/privacy", "POST")).status, 405);
  const page = await open("/support", "HEAD");
  assert.equal(page.status, 200);
  assert.equal(await page.text(), "");
});

test("login and website share a public PNG that the site's policy permits", async () => {
  const page = await open("/");
  assert.match(page.headers.get("content-security-policy"), /img-src 'self'/);
  const html = await page.text();
  assert.match(html, /<img [^>]*src="\/logo.png"/);
  assert.match(html, /rel="icon" [^>]*href="\/logo.png"/);
  const logo = await open("/logo.png");
  assert.equal(logo.status, 200);
  assert.equal(logo.headers.get("content-type"), "image/png");
  const bytes = Buffer.from(await logo.arrayBuffer());
  assert.equal(bytes.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  assert.equal(bytes.readUInt32BE(16), bytes.readUInt32BE(20));
  assert.ok(bytes.readUInt32BE(16) >= 128);
  assert.equal((await open("/logo.png", "HEAD")).status, 200);
  assert.equal((await open("/logo.png", "POST")).status, 405);
});

test("study works from the product page without exposing query data or enabling third-party scripts", async () => {
  const study = await open("/study/?private-marker");
  assert.equal(study.status, 200);
  assert.match(await (await open("/")).text(), /href="\/study"/);
  assert.match(study.headers.get("content-security-policy"), /script-src 'self';/);
  const html = await study.text();
  assert.doesNotMatch(html, /private-marker/);
  assert.match(html, /src="\/study.js"/);
  const client = await open("/study.js");
  assert.equal(client.status, 200);
  assert.match(client.headers.get("content-type"), /javascript/);
  const interrupted=(await open('/study.js')).body.getReader();
  await interrupted.read();
  await interrupted.cancel();
  const source=await client.text();
  assert.equal(client.headers.get('etag'),'W/"'+createHash('sha256').update(source).digest('hex')+'"');
  assert.doesNotMatch(source, /localStorage|sessionStorage|indexedDB|private-marker/);
  const repeated=await open('/study.js?private-marker');
  assert.ok(await repeated.text()===source,'concurrent and cancelled downloads must not alter later responses');
  assert.equal((await open("/study.js", "HEAD")).body, null);
  assert.equal((await open("/study.js", "POST")).status, 405);
  assert.equal((await open("/study/nodes.json")).status, 404);
});

test('only a matching cached study script can skip downloading the solver data',async()=>{
  const tag=(await open('/study.js','HEAD')).headers.get('etag');
  assert.ok(tag);
  const conditional=(value,path='/study.js',method='GET')=>site.fetch(new Request('https://ai-poker-wizard.app'+path,
    {method,headers:{'If-None-Match':value}}));
  const res=await conditional('"old", '+tag);
  assert.equal(res.status,304);
  assert.equal(res.body,null);
  assert.equal(res.headers.get('etag'),tag);
  assert.equal((await conditional(tag.slice(2),'/study.js','HEAD')).status,304);
  assert.equal((await conditional('*')).status,304);
  assert.equal((await conditional('"old"')).status,200);
  assert.equal((await conditional(tag,'/study')).status,200);
  assert.equal((await conditional(tag,'/study.js','POST')).status,405);
});

test("a shared article URL serves its question, chart numbers and reasoning without executing scripts",async()=>{
  const index=await (await open('/llms.txt')).text();
  assert.ok(index.includes('https://ai-poker-wizard.app/study/lesson/two-pair.md'));
  const doc=await open('/study/lesson/two-pair.md?private=secret-marker');
  assert.equal(doc.status,200);
  assert.match(doc.headers.get('content-type'),/text\/markdown/);
  const text=await doc.text();
  assert.ok(text.includes('62s')&&text.includes("0.379bb")&&text.includes('https://www.threads.com/'));
  assert.ok(!text.includes('secret-marker'));
  const html=await (await open('/study/lesson/two-pair')).text();
  assert.ok(html.includes('62s')&&html.includes("0.379bb")&&html.includes('rel="alternate"'));
  assert.ok((await (await open('/study')).text()).includes('/study/lesson/two-pair'));
  assert.equal((await open('/study/lesson/constructor')).status,404);
});
test("a selected spot can be read as markdown with fold and call equity context, ignoring unexpected parameters",async()=>{
  const doc=await open('/study/spot/d30-CO-SB-2/66.md');
  const text=await doc.text();
  assert.equal(doc.status,200);
  assert.ok(text.includes("66")&&text.includes('加到 7.5bb')&&text.includes('43.0%'));
  assert.equal((await open('/study/spot/d30-CO-SB-2/bad')).status,404);
  assert.equal((await open('/study/spot/__proto__/AKo')).status,404);
  assert.equal((await open('/study/spot/d30-CO-SB-2/66.md','HEAD')).body,null);
});

test('LLM index links to decision catalogues and selected charts with working deep links',async()=>{
  const index=await (await open('/study.md')).text();
  for(const key of ['ChipEV-30','reports','pressure','equity','postflop','PKO']){
    const path='/study/index/'+key+'.md';
    assert.ok(index.includes(path));
    const doc=await (await open(path)).text();
    const links=[...doc.matchAll(/\(https:\/\/ai-poker-wizard\.app(\/study\/[^)]+\.md)\)/g)];
    assert.ok(links.length>2);
    if(key==='ChipEV-30')assert.ok(doc.includes('/spot/d30-CO-SB-2.md'));
    for(const [,url] of [links[0],links.at(-1)])assert.equal((await open(url)).status,200,url);
  }
  assert.equal((await open('/study/index/construction.md')).status,404);
});

test('a family article includes the matching BB report and embedded equity data',async()=>{
  const res=await open('/study/lesson/family-mono.md');
  assert.equal(res.status,200);
  const doc=await res.text();
  assert.ok(doc.includes('/flop/30/BTN/ip/families/mono/bet')&&doc.includes('/equity/'));
});

test('the first paint offers the actual first lesson before the directory and any references',async()=>{
  const page=await (await open('/study')).text();
  const cta=page.match(/<a[^>]+class="[^"]*primary[^"]*"[^>]*>/);
  assert.ok(cta && cta[0].includes('/study/lesson/core-rfi'));
  assert.ok(page.indexOf('/study/lesson/core-rfi') < page.indexOf('/study/lesson/two-pair'));
  assert.equal(page.match(/data-chapter="/g).length,5);
  assert.doesNotMatch(page.slice(0,cta.index),/no limp|實戰選讀/i);
});

test('a reader can see the lesson figures, actual table, previous and next pages before the client loads',async()=>{
  const html=await (await open('/study/lesson/core-icm-squeeze')).text();
  assert.match(html,/<figure[^>]*class="chart"/);
  assert.match(html,/<[^>]*class="table-scene"/);
  assert.match(html,/class="next-read" href="\/study\/lesson\/core-icm-bvb-preflop"/);
  assert.ok(html.includes('SB')&&html.includes('BTN 跟注'));
});
