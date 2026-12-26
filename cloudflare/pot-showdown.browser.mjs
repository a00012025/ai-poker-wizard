import test from 'node:test';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {build} from 'esbuild';
import {css} from './study/style.js';
import {potData} from './study/pot-study.js';
import {potLesson} from './study/pot-display.js';

const data=potData({
  id:'ai20-CO',calls:['BTN','SB','BB'],
  holdings:{CO:'7s7d',BTN:'JhJc',SB:'QhQc',BB:'AsKs'},
  boards:['9s5s2d8h3s','9s5s2d8hJs','9s5s2d8h7c'],
});

async function phone(t,model,javaScriptEnabled){
  const browser=await chromium.launch();
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:320,height:850},offline:true,javaScriptEnabled});
  await page.setContent('<style>'+css+'</style><main style="padding:0 18px">'+potLesson(model)+'</main>');
  return page;
}

test('without JavaScript four different winners are visible and the alternate board expands natively',async t=>{
  const page=await phone(t,potData({
    id:'f17132-HJ',calls:['CO','BTN','SB','BB'],
    holdings:{HJ:'5s5c',CO:'AsKs',BTN:'AhAd',SB:'KhKd',BB:'QhQd'},
    boards:['9s8s6s2c3d','5h7s6d2c3h'],
  }),false);
  assert.equal(await page.locator('[data-pot-reset]').isVisible(),false);
  assert.equal(await page.locator('[data-pot-call=BB]').isDisabled(),true);
  const outputs=page.locator('.pots-lab output');
  assert.equal(await outputs.count(),2);
  const wins=await outputs.first().locator('[data-pot-win]').allTextContents();
  assert.deepEqual(wins.map(w=>w.split(' ')[0]),['CO','BTN','SB','BB']);
  await page.locator('details summary').last().click();
  assert.ok(await outputs.last().isVisible());
  assert.match(await outputs.last().innerText(),/57bb/);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
});

test('a phone keeps the selected board when the blind folds and restores both controls on reset',async t=>{
  const page=await phone(t,data,true);
  const output=page.locator('.pots-lab output');
  const winners=()=>output.locator('[data-pot-win]').allTextContents();
  const noOverflow=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await noOverflow();
  const {outputFiles}=await build({
    entryPoints:[new URL('./study/pot-display.js',import.meta.url).pathname],
    bundle:true,format:'iife',globalName:'lab',write:false,
  });
  await page.addScriptTag({content:outputFiles[0].text});
  await page.evaluate(data=>window.lab.enablePots(document,[data]),data);
  const choices=page.locator('[data-pot-board]');
  await choices.nth(1).click();
  assert.match((await winners())[1],/BTN/);
  await page.locator('[data-pot-call=BB]').click();
  assert.equal(await choices.nth(1).getAttribute('aria-pressed'),'true');
  assert.match((await winners())[0],/BTN/);
  assert.equal((await winners()).length,2);
  await page.locator('[data-pot-call=BTN]').click();
  await page.locator('[data-pot-call=SB]').click();
  assert.equal(await choices.nth(1).isDisabled(),true);
  assert.doesNotMatch(await output.innerText(),/同花/);
  await page.locator('[data-pot-reset]').click();
  assert.equal(await choices.first().getAttribute('aria-pressed'),'true');
  assert.match((await winners())[0],/BB/);
  await choices.last().click();
  assert.match(await output.innerText(),/47bb/);
  for(const width of [320,390,760]){
    await page.setViewportSize({width,height:850});
    await noOverflow();
  }
});
