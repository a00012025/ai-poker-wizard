import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {bundleSite} from "./bundle-site.mjs";
import {articleById,core} from './study/course/library.js';
const library=Array.from(articleById.values(),entry=>entry.lesson);
import {matching} from './study/learning.js';
import {census} from './study/coverage.js';
import {bookDepths,openingID} from './study/opening-book.js';
import {openingState} from './study/opening.js';
import {pairBooks} from './study/opening-pair-display.js';
import {classes,classSize} from './study/hand-classes.js';
import nodes from './study/data.js';
import {replay} from './study/notation.js';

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
    "https://chromewebstore.google.com/detail/ai-poker-wizard/aacckacipmcdnfnoejembkeneabeaeof",
    "https://t.me/ai_poker_wizard_bot", "/privacy", "/support"
  ]) assert.ok(html.includes(`href="${url}"`));
  assert.match(html, /\/pair/);
});

test("policy and support are distinct, publicly readable documents without tracking scripts", async () => {
  for (const [path, markers] of [
    ["/privacy", ["Auth0", "review:read", "Supabase", "OpenAI", "Cloudflare", "Telegram", "/logout", "GTOW", "自動開啟", "/schedule on", "/schedule off"]],
    ["/support", ["ChatGPT", "https://github.com/a00012025/ai-poker-wizard/issues", "/revoke", "/pair"]],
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
  assert.match(html, /rel="icon" [^>]*href="\/favicon-48\.png"/);
  assert.match(html, /rel="apple-touch-icon" [^>]*href="\/logo\.png"/);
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
  const study = await open("/study?private-marker");
  assert.equal(study.status, 200);
  assert.match(await (await open("/")).text(), /href="\/study"/);
  assert.match(study.headers.get("content-security-policy"), /script-src 'self';/);
  const html = await study.text();
  assert.doesNotMatch(html, /private-marker/);
  assert.match(html, /src="\/study\.js\?reader=/);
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

test('search index matches the public lessons and joint spot filters without downloading strategy data',async()=>{
  const response=await open('/study/search.json');
  assert.equal(response.status,200);
  assert.match(response.headers.get('content-type'),/application\/json/);
  const data=await response.json();
  const visible=library.filter(l=>articleById.get(l.id).kind!=='history');
  assert.deepEqual(data.lessons.filter(l=>l.core).map(l=>l.id),visible.filter(l=>core.includes(l)).map(l=>l.id));
  assert.deepEqual(data.positions,Object.values(nodes)[0].positions);
  assert.deepEqual(data.depths,[...new Set(Object.values(nodes).map(n=>n.depth))].sort((a,b)=>a-b));
  for(const spot of Object.values(data.nodes)){
    assert.ok(!('url' in spot||'actions' in spot||'hands' in spot||'line' in spot));
  }
  const cost=gzipSync(JSON.stringify(data.nodes)).length/Object.keys(data.nodes).length;
  assert.ok(cost<7,'gzip bytes per searchable decision '+cost);
  for(const filters of [{},{query:'7🔷6☘️5☘️'},{query:'765'},{query:'A5s',position:'BTN',depth:'30',mode:'ChipEV'},
    {query:'泡沫',mode:'PKO'},{mode:'ICM',position:'SB'},{position:'BB',depth:'50',mode:'ChipEV'},
    {query:'30bb CO vs SB'},{query:'UTG+1對BB',position:'BB',mode:'ICM'},
    {query:'BTN × BB 3b'},{query:'CO vs BTN 4bet pot'},{query:'UTG VS BB SRP'}]){
    const ids=(lessons,spots)=>lessons.filter(l=>matching(l,spots,filters)).map(l=>l.id);
    const expected=ids(visible,nodes);
    assert.ok(expected.length,JSON.stringify(filters));
    assert.deepEqual(ids(data.lessons,data.nodes),expected);
  }
});

test('the directory publishes the same unique preflop counts as the bundled decisions',async()=>{
  const {about}=await (await open('/study/topics.json')).json();
  const {total,rows}=census(Object.values(nodes));
  assert.ok(about.includes(total.toLocaleString('en-US')));
  const counts=Array.from(about.matchAll(/<td>(\d+)<\/td>/g),m=>Number(m[1]));
  assert.deepEqual(counts,Object.values(rows).flatMap(row=>Object.values(row)));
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

test('the map and articles use a small independent script with its own cache validator',async()=>{
  const script=async path=>(await (await open(path)).text()).match(/<script type="module" src="([^"]+)"/)[1];
  const reader=await script('/study');
  assert.equal(await script('/study/lesson/core-rfi'),reader);
  const tools=await script('/study/spot/d30-CO-SB-2/66');
  assert.notEqual(reader,tools);
  const etag=async url=>(await open(url,'HEAD')).headers.get('etag');
  const cached=async (url,tag)=>site.fetch(new Request('https://ai-poker-wizard.app'+url,{headers:{'If-None-Match':tag}}));
  const source=await (await cached(reader,await etag(tools))).text();
  assert.equal(await etag(reader),'W/"'+createHash('sha256').update(source).digest('hex')+'"');
  assert.equal((await cached(reader,await etag(reader))).status,304);
  assert.equal((await cached(tools,await etag(reader))).status,200);
  assert.ok(Buffer.byteLength(source)<128*1024,'the reader must not include the library or solver snapshots');
});

function checkPair(spec,model){
  const {actor,depth}=nodes[spec.multi];
  const {seat,hand}=model;
  assert.deepEqual([seat,model.depth,hand],[actor,depth,spec.hand]);
  const decoded=pairBooks(model);
  assert.equal(decoded.length,2);
  for(const [i,id] of [spec.multi,spec.single].entries()){
    const {actions,hands}=nodes[id],book=decoded[i];
    assert.equal(model.books[i].hands,undefined,id);
    assert.deepEqual(book.actions.map(a=>a.code),actions.map(a=>a.code),id);
    assert.deepEqual(Object.keys(book.hands).sort(),[...classes].sort(),id);
    assert.deepEqual(book.hands[hand].freq,hands[hand].freq,id);
    assert.equal(book.reach[hand]??classSize(hand),hands[hand].reach,id);
    const fold=actions.findIndex(a=>a.code==='F');
    const ev=hands[hand].ev;
    const deltas=ev.flatMap((v,k)=>k===fold?[]:[+(v-ev[fold]).toFixed(5)]);
    const start=classes.indexOf(hand)*deltas.length;
    assert.deepEqual(book.ev.slice(start,start+deltas.length),deltas,id);
  }
}

test('each shipped replay omits hand EVs and carries the right opening ladder or pair of trees',async()=>{
  for(const l of library){
    if(!l.nodeIds?.length)continue;
    const page=await (await open('/study/lesson/'+l.id)).text();
    const payload=page.match(/<script type="application\/json" id="reader-data">([^<]+)<\/script>/);
    assert.ok(payload,l.id);
    const {rows,opening,openingPairs,stageRange,preload,lesson:{nodeIds}}=JSON.parse(payload[1]);
    const [first,...rest]=nodeIds;
    assert.equal(first,l.replayFrom??l.nodeIds[0],l.id);
    const remaining=l.nodeIds.slice();
    assert.ok(remaining.includes(first),l.id);
    remaining.splice(remaining.indexOf(first),1);
    assert.deepEqual(rest,remaining,l.id);
    if(l.stageRange){
      // The reference list may collapse. All the teaching material and grids must stay visible.
      assert.doesNotMatch(page,/<details\b(?! class="case-index">)/,l.id);
      assert.equal(rows,undefined,l.id);
      assert.deepEqual(preload.panels,{},l.id);
      const {seat,index,books}=stageRange;
      assert.equal(l.stageRange.lines[seat][index],first,l.id);
      for(const book of Object.values(books).flat()){
        assert.equal(book.frequencies.length,169,l.id);
        assert.equal(book.hands,undefined,l.id);
        assert.equal(book.ev,undefined,l.id);
      }
      continue;
    }
    if(l.hideReplay){
      assert.equal(rows,undefined,l.id);
      assert.equal(articleById.get(l.id).kind,'history');
    }else{
      assert.deepEqual(rows.map(replay),nodeIds.map(id=>replay(nodes[id])),l.id);
      assert.ok(rows.every(n=>!n.hands),l.id);
    }
    const pairs=l.sections.flatMap(s=>s.openingPair?[s.openingPair]:[]);
    assert.equal(openingPairs?.length??0,pairs.length,l.id);
    pairs.forEach((p,i)=>checkPair(p,openingPairs[i]));
    if(!l.openingStudy&&(l.sourceId??l.id)!=='core-rfi'){
      assert.equal(opening,undefined,l.id);
      continue;
    }
    assert.ok(opening,l.id);
    const positions=l.openingStudy?[l.openingStudy.seat]:nodes['c30-UTG'].positions.slice(0,-1);
    const replayNodes=openingState(l,opening).nodes;
    for(const book of ['multi','single'])for(const d of bookDepths(book))for(const p of positions){
      const id=openingID(book,d,p);
      const sample=opening.nodes[id],original=nodes[id];
      assert.ok(sample,id);
      assert.deepEqual(sample.actions,original.actions,id);
      assert.equal(sample.pot,original.pot,id);
      const keys=l.openingStudy?[l.openingStudy.hand]:Object.keys(original.hands);
      assert.ok(!sample.hands,'avoid repeating all 169 hand names inside every seat and depth');
      assert.deepEqual(new Set(opening.keys),new Set(keys));
      assert.equal(sample.frequencies.length,keys.length);
      const hands=replayNodes[id].hands;
      assert.deepEqual(new Set(Object.keys(hands)),new Set(keys));
      for(const key of opening.keys)assert.deepEqual(hands[key].freq,original.hands[key].freq,id+' '+key);
    }
  }
});

test("a shared review URL serves the original hand, chart numbers and reasoning without executing scripts",async()=>{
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
  const map=await (await open('/study')).text();
  const state=JSON.parse(map.match(/id="reader-data">([^<]+)<\/script>/)[1]);
  assert.ok(map.match(/<noscript><nav aria-label="完整主課目錄">([\s\S]+?)<\/nav><\/noscript>/)[1].includes('href="https://ai-poker-wizard.app/study/lesson/two-pair"'));
  assert.ok(!Object.hasOwn(state,'doc'),'the full index must not travel a second time inside the reader state');
  assert.equal((await open('/study/lesson/constructor')).status,404);
});
test('script-free lesson pages link to the full article, course index and related lessons',async()=>{
  const destinations=[
    ['core-turn-bc','core-turn-xrc'],
    ['case-branch-turn-seven-king','branch-turn-seven-king#part-4'],
    ['two-pair','donk']
  ];
  for(const [id,related] of destinations){
    const path='/study/lesson/'+id;
    const html=await (await open(path)).text();
    const navigation=[...html.matchAll(/<noscript>([\s\S]*?)<\/noscript>/g)].map(match=>match[1]).join('');
    const hrefs=[...navigation.matchAll(/<a\b[^>]* href="([^"]+)"/g)].map(match=>match[1]);
    for(const target of [path+'.md','/study','/study.md'])assert.ok(hrefs.includes(target),id+' → '+target);
    assert.ok(html.includes('href="/study/lesson/'+related+'"'),id+' → '+related);
    assert.match((await open(path+'.md')).headers.get('content-type'),/text\/markdown/);
  }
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
  for(const key of ['ChipEV-30','reports','flops','pressure','equity','postflop','PKO','approach']){
    const path='/study/index/'+key+'.md';
    assert.ok(index.includes(path));
    const doc=await (await open(path)).text();
    if(key==='approach'){
      const interactive=path.slice(0,-3);
      const page=await (await open(interactive)).text();
      const sample=doc.match(/\((https:\/\/[^)]+\/BB-vs-UTG-2-4\.5-15-jam\/180\/[^)]+)\.md\)/);
      assert.ok(sample);
      assert.ok(page.includes('href="'+sample[1]+'"'));
      for(const file of [path,interactive]){
        const head=await open(file,'HEAD');
        assert.equal(head.status,200);
        assert.ok(head.headers.get('etag'),file);
      }
    }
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
  assert.ok(doc.includes('/flop/30/BTN/ip/families/mono/bet')&&doc.includes('equity')&&doc.includes('13×13'));
  const example='/study/lesson/case-family-mono.md';
  assert.ok(doc.includes(example));
  assert.ok((await (await open(example)).text()).includes('/equity/'));
  const links=[...doc.matchAll(/\/study\/(flop\/[^)]+)\.md\)/g)].map(m=>m[1]);
  assert.deepEqual(links,['flop/30/BTN/ip/families/mono/bet']);
  assert.ok(doc.includes('/study/index/flops.md'));
});

test('a text-only reader can start with the flop directory and follow a priced seat to a different decision',async()=>{
  for(const url of ['/llms.txt','/study/llms.txt']){
    const map=await (await open(url)).text();
    assert.ok(map.includes('/study/index/flops.md'),url);
  }
  assert.ok((await (await open('/study')).text()).includes('href="https://ai-poker-wizard.app/study/index/flops"'));
  const index=await (await open('/study/index/flops.md')).text();
  assert.match(index,/0\.9375%/);
  assert.ok(!index.includes('/flop/10/CO/'));
  const href='/study/flop/17/UTG+1/bb/cuts/all/bet.md';
  assert.ok(index.includes(href));
  const report=await (await open(href)).text();
  assert.ok(report.includes('/study/flop/17/UTG+1/bb/cuts/all/eq.md'));
  assert.ok(report.includes('/study/flop/17/UTG+1/ip/cuts/all/bet.md'));
  assert.equal((await open('/study/index/flops/unlisted.md')).status,404);
});

test('the first document and Markdown explain a rare min-open, and no report is invented for a jam-only seat',async()=>{
  const path='/study/flop/10/HJ/ip/families/mono/bet';
  for(const suffix of ['', '.md']){
    const response=await open(path+suffix);
    assert.equal(response.status,200);
    const text=await response.text();
    assert.match(text,/0\.9375%.*26\.11%.*12\.36 組/);
    assert.match(text,/10bb.*88\.17%.*78\.51%/);
    assert.equal((await open(path.replace('HJ','CO')+suffix)).status,404);
  }
});

test('the first paint offers the actual first lesson before the directory and any references',async()=>{
  const page=await (await open('/study')).text();
  const cta=page.match(/<a[^>]+class="[^"]*primary[^"]*"[^>]*>/);
  assert.ok(cta && cta[0].includes('/study/lesson/core-rfi'));
  assert.ok(page.indexOf('/study/lesson/core-rfi') < page.indexOf('/study/lesson/two-pair'));
  assert.equal(page.match(/data-chapter="/g).length,7);
  assert.doesNotMatch(page.slice(0,cta.index),/no limp|實戰選讀/i);
});

test('a reader can see the lesson figures, actual table, previous and next pages before the client loads',async()=>{
  const html=await (await open('/study/lesson/core-icm-squeeze')).text();
  assert.match(html,/<figure[^>]*class="chart"/);
  assert.match(html,/<[^>]*class="table-scene"/);
  assert.match(html,/class="next-read" href="\/study\/lesson\/core-icm-bvb-preflop"/);
  assert.ok(html.includes('href="/study/lesson/core-icm-threebet"'));
  const last=await (await open('/study/lesson/core-bubble-sevens')).text();
  assert.match(last,/class="next-read" href="\/study\/lesson\/core-bubble-middle-pairs"/);
  const guide=await (await open('/study/lesson/core-bubble-middle-pairs')).text();
  assert.ok(guide.includes('href="/study/lesson/core-bubble-sevens"'));
  assert.ok(html.includes('SB')&&html.includes('BTN 跟注'));
});

test('the public research program has no inline range archive and streams immutable slices by content',async()=>{
  const js=await (await open('/study.js')).text();
  assert.ok(Buffer.byteLength(js)<900000,'tool startup must not ship all 5,000 solved ranges');
  const meta=js.match(/\/study\/assets\/meta\/[a-f0-9]+\.txt/)?.[0];
  assert.ok(meta,'the menu snapshot is fetched separately');
  const response=await open(meta);
  const body=await response.text();
  const digest=createHash('sha256').update(body).digest('hex');
  assert.equal(response.status,200);
  assert.ok(meta.endsWith('/'+digest.slice(0,24)+'.txt'));
  assert.match(response.headers.get('cache-control'),/immutable/);
  assert.equal(response.headers.get('etag'),'W/"'+digest+'"');
  assert.equal((await open(meta,'HEAD')).body,null);
  assert.equal((await open(meta,'POST')).status,405);
  const cached=await site.fetch(new Request('https://ai-poker-wizard.app'+meta,{headers:{'If-None-Match':'"'+digest+'"'}}));
  assert.equal(cached.status,304);
  for(const path of [meta.replace('meta','unknown'),meta.replace('meta','constructor'),meta.replace(/\w{24}\.txt$/,'0'.repeat(24)+'.txt')]){
    const missing=await open(path);
    assert.equal(missing.status,404);
    assert.equal(missing.headers.get('cache-control'),'no-store');
  }
});

test('lesson HTML and Markdown are independent static responses with current validators, including a cold direct visit',async()=>{
  const path='/study/lesson/branch-turn-movement-flush';
  const [page,markdown]=await Promise.all([open(path+'?v=standalone'),open(path+'.md')]);
  const html=await page.text(),doc=await markdown.text();
  const embedded=JSON.parse(html.match(/id="reader-data">([^<]+)<\/script>/)[1]);
  assert.equal(embedded.doc,doc);
  assert.equal(embedded.lesson.id,path.split('/').at(-1));
  const title=library.find(l=>l.id===embedded.lesson.id).title;
  assert.ok(html.includes(title)&&doc.startsWith('# '+title));
  for(const [res,p,body]of [[page,path,html],[markdown,path+'.md',doc]]){
    const tag=res.headers.get('etag');
    assert.equal(tag,'W/"'+createHash('sha256').update(body).digest('hex')+'"');
    const conditional=await site.fetch(new Request('https://ai-poker-wizard.app'+p,{headers:{'If-None-Match':tag}}));
    assert.equal(conditional.status,304);
    assert.equal(conditional.body,null);
    const head=await open(p,'HEAD');
    assert.equal(head.headers.get('etag'),tag);
    assert.equal(head.body,null);
  }
  assert.equal((await open(path+'.md.md')).status,404);
  assert.equal((await open('/study/lesson/constructor')).status,404);
});

test("homepage connects both AI clients to the public read-only MCP endpoint", async () => {
  const html = await (await open("/")).text();
  assert.ok(html.includes('href="#mcp"'));
  const setup = html.match(/<section id="mcp"[^>]*>(.*?)<\/section>/s)?.[1];
  assert.ok(setup);
  for (const marker of ["https://mcp.ai-poker-wizard.app/mcp", "ChatGPT", "Claude", "Telegram", "唯讀", "get_coaching_guide", "search_strategy_videos", 'href="#install"']) {
    assert.ok(setup.includes(marker), marker);
  }
});

test("only the landing page opts into same-origin scripts for the card flight",async()=>{
  const home=await open("/");
  assert.match(home.headers.get("content-security-policy"),/script-src 'self';/);
  for(const path of ["/privacy","/support"]){
    const policy=(await open(path)).headers.get("content-security-policy");
    assert.match(policy,/default-src 'none';/);
    assert.doesNotMatch(policy,/script-src/);
  }
  const html=await home.text();
  const [,url]=html.match(/<script src="(\/[^"]+)"/);
  const images=[...html.matchAll(/<img [^>]*src="([^"]+\.webp)"/g)].map(m=>m[1]);
  for(const [,url] of html.matchAll(/url\((\/[^)]+\.webp)\)/g))images.push(url);
  assert.deepEqual(new Set(images),new Set(["/conjurer.webp","/deck.webp","/abilities.webp","/training.webp","/study-example.webp","/pairing.webp"]));
  for(const url of images){
    const response=await open(url);
    assert.equal(response.headers.get("content-type"),"image/webp");
    assert.equal(Buffer.from(await response.arrayBuffer()).toString("ascii",8,12),"WEBP");
  }
  assert.match((await open(url,"HEAD")).headers.get("content-type"),/^text\/javascript/);
});

test("every growth path has a destination and the four starting points remain accessible without scripts",async()=>{
  const html=await (await open("/")).text();
  const ids=new Set([...html.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]));
  for(const [,id] of html.matchAll(/href="#([^"]+)"/g))assert.ok(ids.has(id),id);
  const links=id=>{
    const body=html.match(new RegExp('<section [^>]*id="'+id+'"[^>]*>(.*?)</section>','s'))?.[1];
    assert.ok(body,id);
    return [...body.matchAll(/<a [^>]*href="([^"]+)"/g)].map(m=>m[1]);
  };
  const paths=links("tools");
  assert.equal(paths.length,6);
  for(const url of ["/study","#coach","#training"])assert.ok(paths.includes(url),url);
  const bot="https://t.me/ai_poker_wizard_bot";
  assert.deepEqual(new Set(links("start")),new Set(["/study",bot,"#install","#mcp"]));
  assert.ok(links("training").includes(bot));
  assert.ok(links("coach").includes("#mcp"));
  for(const url of links("coach").filter(path=>path.startsWith("/study/lesson/"))){
    assert.equal((await open(url)).status,200,url);
  }
});
