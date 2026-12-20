import {after,before,test} from 'node:test';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {bundleSite} from './bundle-site.mjs';

const siteURL='https://ai-poker-wizard.app/study';
let browser,site;
before(async()=>{
  ({default:site}=await import('data:text/javascript;base64,'+(await bundleSite()).toString('base64')));
  browser=await chromium.launch();
});
after(()=>browser?.close());

async function visit(t,url,trigger){
  const page=await browser.newPage({reducedMotion:'reduce'});
  const pending=Promise.withResolvers(),started=Promise.withResolvers();
  const assets=[],errors=[];
  t.after(()=>page.close());
  t.after(pending.resolve);
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',async route=>{
    const href=route.request().url();
    if(href===siteURL+'.js'){
      started.resolve();
      await pending.promise;
    }
    if(href.startsWith(siteURL+'/assets/'))assets.push(href);
    const r=await site.fetch(new Request(href));
    await route.fulfill({status:r.status,headers:Object.fromEntries(r.headers),body:Buffer.from(await r.arrayBuffer())});
  });
  await page.goto(siteURL+url,{waitUntil:'commit'});
  if(trigger){
    const target=page.locator(trigger);
    await target.waitFor();
    assert.equal(assets.length,0,'the reader and tool directory stay independent of research downloads');
    await target.click();
  }
  await started.promise;
  const early=await page.locator('link[rel=preload][as=fetch]').evaluateAll(links=>links.map(l=>l.href));
  pending.resolve();
  return {page,early,assets,errors};
}

for(const [url,trigger,ready] of [
  ['#tools','a[href="#ranges"]','.atlas [data-hand],.atlas [data-ev-hand]'],
  ['#tools','a[href="#payout"]','.model-view [data-model]'],
  ['#tools','a[href="#matchups"]','.report-figure'],
  ['/lesson/jam-depth','[data-material=hands] summary','.ev-lab [data-ev-hand]'],
  ['/lesson/jam-jack','[data-material=jam] summary','[data-jam-equity]'],
  ['/spot/d30-CO-SB-2/66',null,'[data-ev-hand]'],
  ['/equity/c30-BTN-7d6c5c-X/88/80',null,'.eq-graph canvas'],
  ['/equity/c30-BTN-7d6c5c-X/88/80/joint/1/8s8c',null,'.deal-readout'],
  ['/lesson/lead-price','[data-material=equity] summary','.reply-detail:visible'],
  ['/jam/30/CO/BTN/AJo',null,'[data-jam-equity]'],
]){
  test('the first selection requests its data alongside the module at '+url+' '+(trigger||''),async t=>{
    const {page,early,assets,errors}=await visit(t,url,trigger);
    await page.locator(ready).first().waitFor({timeout:10000});
    await page.locator('[aria-busy=true]').waitFor({state:'detached'});
    assert.deepEqual(errors,[]);
    assert.ok(assets.length>3,'loads more than the shared indexes');
    assert.equal(new Set(assets).size,assets.length,'one transfer per needed slice');
    assert.deepEqual(early.sort(),assets.sort());
  });
}
