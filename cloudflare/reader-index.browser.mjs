import assert from 'node:assert/strict';
import {after,before,test} from 'node:test';
import {chromium} from 'playwright';
import {bundleSite} from './bundle-site.mjs';

const url='https://ai-poker-wizard.app/study';
let browser,site;
before(async()=>{
  ({default:site}=await import('data:text/javascript;base64,'+(await bundleSite()).toString('base64')));
  browser=await chromium.launch();
});
after(()=>browser?.close());

async function visit(t){
  const page=await browser.newPage({viewport:{width:320,height:780},hasTouch:true,permissions:['clipboard-read','clipboard-write']});
  const errors=[],requests=[];
  page.setDefaultTimeout(5000);
  page.on('pageerror',e=>errors.push(e.message));
  t.after(async()=>{await page.close();assert.deepEqual(errors,[]);});
  page.on('request',r=>requests.push(r.url()));
  await page.route('**/*',async route=>{
    const r=await site.fetch(new Request(route.request().url()));
    await route.fulfill({status:r.status,headers:Object.fromEntries(r.headers),body:Buffer.from(await r.arrayBuffer())});
  });
  await page.goto(url);
  return {page,requests,copy:page.locator('[data-copy-article]')};
}

test('the map fetches its full Markdown on copy only, and a failed download can be retried from a chapter',async t=>{
  const {page,copy,requests}=await visit(t);
  const origin=new URL(url).origin;
  assert.deepEqual(requests.toSorted(),[url,url+'.js?reader=2',origin+'/logo.png',origin+'/cinzel.woff2'].sort());
  const read=()=>page.evaluate(()=>navigator.clipboard.readText());
  await page.evaluate(()=>navigator.clipboard.writeText('keep'));
  await page.route('**/study.md',route=>route.fulfill({status:503,body:'offline'}),{times:1});
  await copy.click();
  await copy.filter({hasText:/重試/}).waitFor();
  assert.equal(await read(),'keep');
  await page.locator('[data-chapter]').nth(1).click();
  await copy.click();
  await copy.filter({hasText:'已複製'}).waitFor();
  const doc=await (await site.fetch(new Request(url+'.md'))).text();
  assert.ok(await read()===doc);
  await page.locator('nav [href="#map"]').click();
  await page.evaluate(()=>navigator.clipboard.writeText('replace'));
  await copy.click();
  await copy.filter({hasText:'已複製'}).waitFor();
  assert.ok(await read()===doc);
  assert.equal(requests.filter(x=>x===url+'.md').length,2);
});

test('a late map download cannot overwrite a different section, and Back restores the full lesson',async t=>{
  const {page,copy}=await visit(t);
  const gate=Promise.withResolvers();
  t.after(gate.resolve);
  await page.route('**/study.md',async route=>{await gate.promise;return route.fallback();});
  await page.evaluate(()=>{
    const native=navigator.clipboard.write.bind(navigator.clipboard);
    navigator.clipboard.write=items=>window.pendingWrite=native(items);
  });
  await Promise.all([page.waitForRequest('**/study.md'),copy.click()]);
  assert.ok(await page.evaluate(()=>!!window.pendingWrite),'ClipboardItem starts before the response');
  await page.locator('nav [href="#tools"]').click();
  await page.locator('.tool-rows').first().waitFor();
  gate.resolve();
  assert.equal(await page.evaluate(()=>pendingWrite.then(()=>true,()=>false)),false);
  assert.equal(await page.locator('dialog').count(),0);
  await page.goBack();
  await page.locator('.opening [data-read]').click();
  const article=await (await site.fetch(new Request(page.url()+'.md'))).text();
  await page.locator('nav [href="#tools"]').click();
  await copy.click();
  assert.ok((await page.evaluate(()=>navigator.clipboard.readText())).includes('#tools'));
  await page.goBack();
  await copy.click();
  assert.ok(await page.evaluate(()=>navigator.clipboard.readText())===article);
});

test('search shows totals and expands one ordered group at a time, including keyboard focus and Back',async t=>{
  const {page,requests}=await visit(t);
  const {lessons}=await (await site.fetch(new Request(url+'/search.json'))).json();
  await page.locator('a.find').click();
  const sections=page.locator('#results section');
  await sections.first().waitFor();
  const total=()=>page.locator('#view h1').innerText().then(text=>Number(text.match(/\d+/)?.[0]));
  assert.equal(await total(),lessons.length);
  const ids=section=>section.locator('[data-read]').evaluateAll(list=>list.map(a=>a.dataset.read));
  const groups=[true,false].map(core=>lessons.filter(l=>l.core===core).map(l=>l.id));
  for(const [i,group] of groups.entries()){
    const section=sections.nth(i);
    assert.equal(Number(await section.locator('h2 small').textContent()),group.length);
    const first=await ids(section);
    assert.ok(first.length>0&&first.length<=30&&first.length<group.length);
    assert.deepEqual(first,group.slice(0,first.length));
    const more=section.getByRole('button');
    const box=await more.boundingBox();
    assert.ok(box.height>=44&&box.x>=0&&box.x+box.width<=320);
    if(i===0)await more.tap();
    else await more.press('Enter');
    assert.equal(await page.locator(':focus').getAttribute('data-read'),group[first.length]);
    assert.deepEqual(await ids(section),group);
  }
  await sections.last().locator('[data-read]').last().click();
  await page.locator('.reader').waitFor();
  await page.goBack();
  await sections.last().waitFor();
  assert.deepEqual(await ids(sections.last()),groups[1]);
  await page.getByRole('searchbox').fill('A5s');
  const counts=await sections.locator('h2 small').allTextContents();
  assert.equal(await total(),counts.reduce((n,s)=>n+Number(s),0));
  await page.getByRole('searchbox').clear();
  assert.ok((await ids(sections.last())).length<groups[1].length);
  assert.ok(requests.every(x=>!x.includes('/assets/')&&!x.includes('/code/')&&x!==url+'.js'));
});
