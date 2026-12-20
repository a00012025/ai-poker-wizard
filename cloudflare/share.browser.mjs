import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {test,before,after} from 'node:test';
import {chromium} from 'playwright';

let browser;
before(async()=>{browser=await chromium.launch();});
after(()=>browser?.close());

async function copyTwoPrices(t,mode){
  const p=await browser.newPage({permissions:['clipboard-read','clipboard-write']});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  t.after(async()=>{await p.close();assert.deepEqual(errors,[]);});
  await p.route('**/*',route=>route.request().url().endsWith('/share.js')
    ?route.fulfill({path:fileURLToPath(new URL('./study/share.js',import.meta.url)),contentType:'text/javascript'})
    :route.fulfill({contentType:'text/html; charset=utf-8',
      body:'<button data-copy-article><span>複製文章</span></button><main id="view">翻牌</main>'}));
  await p.goto('https://study.test/study/small');
  await p.evaluate(async mode=>{
    const {enableCopy}=await import('/share.js');
    const slow=Promise.withResolvers();
    window.release=slow.resolve;
    window.writes=[];
    window.activation=[];
    let inClick=false;
    window.addEventListener('click',()=>{inClick=true;},true);
    window.addEventListener('click',()=>{inClick=false;});
    const native=navigator.clipboard;
    // Observe the browser's real write promises so the test can wait for
    // the late transfer. The text-only and denied cases are API boundaries.
    function track(operation){
      writes.push(operation);
      return operation;
    }
    const clip={writeText:text=>track(native.writeText(text)),readText:()=>native.readText()};
    if(mode!=='text-only')clip.write=items=>{
      activation.push(inClick);
      return track(mode==='denied'?Promise.reject(new DOMException('Denied','NotAllowedError')):native.write(items));
    };
    Object.defineProperty(navigator,'clipboard',{value:clip});
    enableCopy(path=>path==='/study/small'?slow.promise:Promise.resolve('3.15bb'));
  },mode);
  const copy=p.locator('[data-copy-article]');
  await copy.click();
  await p.evaluate(()=>history.pushState(null,'','/study/large'));
  await copy.click();
  return p;
}

async function finish(p){
  await p.evaluate(async()=>{
    release('1.9bb');
    await new Promise(requestAnimationFrame);
    await Promise.allSettled(writes);
  });
}

for(const mode of ['ClipboardItem','text-only']){
  test(mode+' keeps the last copied price when an earlier document finishes later',async t=>{
    const p=await copyTwoPrices(t,mode);
    await p.getByText('已複製 ✓',{exact:true}).waitFor();
    if(mode==='ClipboardItem')assert.deepEqual(await p.evaluate(()=>activation),[true,true]);
    assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),'3.15bb');
    await finish(p);
    assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),'3.15bb');
    assert.equal(await p.locator('dialog').count(),0);
  });
}

test('returning to the first price clears the preceding success state until its own copy finishes',async t=>{
  const p=await copyTwoPrices(t,'ClipboardItem');
  const done=p.getByText('已複製 ✓',{exact:true});
  await done.waitFor();
  await p.evaluate(()=>history.pushState(null,'','/study/small'));
  await p.locator('[data-copy-article]').click();
  assert.equal(await done.count(),0);
  await finish(p);
  await done.waitFor();
  assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),'1.9bb');
});

test('denied access selects the latest text for manual copy without opening a second, stale dialog',async t=>{
  const p=await copyTwoPrices(t,'denied');
  const field=p.locator('dialog[open] textarea');
  assert.equal(await field.inputValue(),'3.15bb');
  assert.ok(await field.evaluate(el=>el.selectionStart===0&&el.selectionEnd===el.value.length));
  await p.locator('dialog button').click();
  await finish(p);
  assert.equal(await p.locator('dialog[open]').count(),0);
});
