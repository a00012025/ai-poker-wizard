import assert from 'node:assert/strict';
import {test,before,after} from 'node:test';
import {chromium} from 'playwright';
import {bundleSite} from './bundle-site.mjs';

let site,browser;
before(async()=>{
  ({default:site}=await import("data:text/javascript;base64,"+(await bundleSite()).toString('base64')));
  browser=await chromium.launch();
});
after(()=>browser?.close());

async function openTable(t,width=390,reducedMotion='no-preference',path='lesson/core-turn-xrc'){
  const page=await browser.newPage({viewport:{width,height:850},reducedMotion});
  t.after(()=>page.close());
  await page.route('**/*',async route=>{
    const response=await site.fetch(new Request(route.request().url()));
    await route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:Buffer.from(await response.arrayBuffer())});
  });
  await page.goto('http://127.0.0.1:8682/study/'+path);
  await page.waitForSelector('.replay');
  await page.clock.install({time:new Date('2026-01-01T10:00:00Z')});
  await page.clock.pauseAt(new Date('2026-01-01T10:01:00Z'));
  return page;
}

const click=(page,step)=>page.locator('[data-step="'+step+'"]').evaluate(el=>el.click());
const scrub=(page,value)=>page.locator('.playback input').evaluate((el,v)=>{
  el.value=v;
  el.dispatchEvent(new Event('input'));
},value);

test('the illustrated hand stays at hero during replay and clears on a different example',async t=>{
  const page=await openTable(t,320,'reduce','lesson/ring-four-both-check');
  const root=page.locator('.example-table'),cards=root.locator('.hero-holding');
  assert.equal(await cards.isVisible(),true);
  const hero=await root.locator('.place.p5').boundingBox();
  const pocket=await cards.boundingBox();
  const buttons=await root.locator('.playback').boundingBox();
  assert.ok(Math.abs(hero.x+hero.width/2-pocket.x-pocket.width/2)<1);
  assert.ok(pocket.y>=hero.y+hero.height&&pocket.y+pocket.height<buttons.y);
  await scrub(page,0);
  assert.equal(await cards.textContent(),'T♠️T🔷');
  assert.equal(await root.locator('.community b:visible').count(),0);
  await root.locator('select').selectOption('1');
  assert.equal(await cards.isVisible(),false);
  await root.locator('select').selectOption('0');
  assert.equal(await cards.isVisible(),true);
  assert.deepEqual(await cards.boundingBox(),pocket);
});

test('the button to act can move independently of hero after switching to a full flop replay',async t=>{
  const page=await openTable(t,320,'reduce','lesson/ring-three-gaps');
  const root=page.locator('.example-table');
  const select=root.locator('.replay-head select');
  await select.selectOption('2');
  assert.equal(await root.locator('.place.p5 b').textContent(),'SB');
  await select.selectOption('0');
  assert.equal(await root.locator('.place.p5 b').textContent(),'BB');
  await scrub(page,0);
  assert.equal(await root.locator('.place.p5 b').textContent(),'BB');
  await scrub(page,Number(await root.locator('.playback input').getAttribute('max')));
  assert.equal(await root.locator('.place.p5 b').textContent(),'BB');
  assert.equal(await root.locator('.place.acting b').textContent(),'SB');
  assert.match(await root.locator('.pot-size').textContent(),/19bb/);
  assert.match(await root.locator('.table-line').textContent(),/輪到 SB/);
});

test('speed changes affect the next tick without a jump and stay on this table across scenarios',async t=>{
  const page=await openTable(t,320);
  const speed=page.locator('.playback [data-speed]');
  assert.equal(await speed.count(),1);
  assert.equal(await speed.innerText(),'1×');
  const change=()=>speed.evaluate(el=>el.click());
  const cursor=()=>page.locator('.scrub i').last().evaluate(el=>el.style.transform);
  await click(page,'play');
  await page.clock.runFor(320);
  const atOne=await cursor();
  await change();
  assert.equal(await speed.innerText(),'1.5×');
  assert.equal(await cursor(),atOne);
  await page.clock.runFor(320);
  await change();
  assert.equal(await speed.innerText(),'2×');
  await page.clock.runFor(320);
  // 320 + 480 + 640 ms. The fifth fold has begun and 1× would still be on the third.
  assert.equal(await page.locator('.place.out').count(),5);
  assert.equal(await page.locator('[data-step=play]').innerText(),'暫停');
  await change();
  assert.equal(await speed.innerText(),'0.75×');
  await page.locator('.replay-head select').selectOption('1');
  assert.equal(await speed.innerText(),'0.75×');
  await click(page,'play');
  await page.clock.runFor(960);
  assert.equal(await page.locator('.place.out').count(),2);
  await change();
  assert.equal(await speed.innerText(),'1×');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320);
  for(const control of await page.locator('.playback button,.playback input').all()){
    const {width,height}=await control.boundingBox();
    assert.ok(width>=44&&height>=44);
  }
  assert.ok((await speed.boundingBox()).y>(await page.locator('.scrub').boundingBox()).y);
});

test('fractional scrubbing holds the exact frame, can reverse a deal and resumes from the cursor',async t=>{
  const page=await openTable(t);
  const replay=page.locator('.replay');
  const height=(await replay.boundingBox()).height;
  await scrub(page,.62);
  assert.match(await replay.locator('.table-line').innerText(),/LJ 棄牌，輪到 HJ/);
  assert.equal((await replay.boundingBox()).height,height);
  const card=page.locator('.community b').first();
  await scrub(page,4.4);
  const first=await card.evaluate(el=>el.style.transform);
  assert.ok(first.includes('rotateY'));
  await scrub(page,4.46);
  assert.equal((await replay.boundingBox()).height,height);
  const second=await card.evaluate(el=>el.style.transform);
  assert.notEqual(second,first);
  await page.clock.runFor(400);
  assert.equal(await card.evaluate(el=>el.style.transform),second);
  await scrub(page,3.95);
  assert.equal(await card.isVisible(),false);
  await scrub(page,4.4);
  assert.equal(await card.evaluate(el=>el.style.transform),first);
  await click(page,'play');
  await page.clock.runFor(90);
  assert.notEqual(await card.evaluate(el=>el.style.transform),first);
  await scrub(page,4);
  assert.equal(await card.isVisible(),false);
  assert.equal(await page.locator('.turn-light').isVisible(),false);
  await scrub(page,4.1);
  await page.locator('.playback input').press('ArrowRight');
  assert.equal((await page.locator('.community').innerText()).replace(/\s/g,''),'7🔷6☘️5☘️');
  await scrub(page,4.93);
  await page.locator('.playback input').press('ArrowLeft');
  assert.equal(await card.isVisible(),false);
  await scrub(page,10);
  assert.equal((await replay.boundingBox()).height,height);
  await scrub(page,9.82);
  await scrub(page,8.9);
  assert.equal((await page.locator('.community').innerText()).replace(/\s/g,''),'7🔷6☘️5☘️');
  assert.equal(await page.locator('.community b:visible').count(),3);
});

test('BB’s full two-decimal raise fits the seat in both a split tree and a narrow phone',async t=>{
  const page=await openTable(t,1280,'no-preference','tree/t3280-BTN-BB3/AA');
  const seat=page.locator('.place').filter({hasText:'13.12bb'});
  for(const width of [1280,360,320]){
    await page.setViewportSize({width,height:850});
    const box=await seat.boundingBox();
    const value=await seat.locator('span').boundingBox();
    assert.ok(value.x>box.x&&value.x+value.width<box.x+box.width,'label exceeds the seat at '+width);
    const pot=await page.locator('.pot-size').boundingBox();
    assert.ok(box.x+box.width<pot.x,'seat covers the pot at '+width);
  }
});

test('resizing a paused raise keeps the active seat and chips aligned without advancing time',async t=>{
  const page=await openTable(t,390);
  await scrub(page,7.22);
  const markers=async()=>page.locator('.table-scene').evaluate(root=>{
    const box=selector=>root.querySelector(selector).getBoundingClientRect();
    const here=box('.place.acting'),ring=box('.turn-light'),chip=box('.flying-chip');
    return {dx:Math.abs(ring.x-here.x),dy:Math.abs(ring.y-here.y),outside:chip.bottom<here.top,
      chip:[chip.x-here.x,chip.y-here.y]};
  });
  const portrait=await markers();
  for(const width of [1280,390]){
    await page.setViewportSize({width,height:850});
    await page.locator('.table-scene').evaluate(el=>new Promise(resolve=>{
      const resize=new ResizeObserver(()=>{resize.disconnect();resolve()});
      resize.observe(el);
    }));
    const {dx,dy,chip,outside}=await markers();
    assert.ok(dx<1&&dy<1,'ring is offset from BB by '+dx+', '+dy);
    if(width===390)assert.deepEqual(chip,portrait.chip);
    else assert.ok(outside,'the moving chip must clear the seat on desktop');
    assert.equal(await page.locator('.scrub input').inputValue(),'7.22');
  }
});

test('the slider announces the visible action when paused within a fold group or a raise',async t=>{
  const page=await openTable(t);
  for(const value of [.62,7.88]){
    await scrub(page,value);
    const shown=await page.locator('.table-line').textContent();
    assert.equal(await page.locator('.scrub input').getAttribute('aria-valuetext'),shown.split('，')[0]);
  }
});

test('replaying keeps the table, seats and controls mounted while the folded hands leave one by one',async t=>{
  const page=await openTable(t);
  const original=await page.locator('.place').elementHandles();
  const controls=await page.locator('.playback').boundingBox();
  assert.equal(await page.locator('.pot-size').textContent(),'底池 19.9bb');
  await click(page,'play');
  await page.clock.runFor(580);
  const play=page.locator('[data-step=play]');
  assert.notEqual(await play.evaluate(el=>getComputedStyle(el,'::before').content),'none');
  assert.ok(await play.evaluate(el=>getComputedStyle(el).transitionDuration.split(',').some(v=>parseFloat(v)>0)));
  const progress=await page.locator('.scrub i').first().evaluate(el=>el.style.transform);
  assert.ok(await original[0].evaluate(el=>el.isConnected));
  const folded=await page.locator('.place.out').count();
  assert.ok(folded>0&&folded<5);
  assert.match(await page.locator('.table-line').innerText(),/棄牌/);
  await click(page,'play');
  assert.equal(await page.locator('[data-step=play]').innerText(),'繼續播放');
  await page.clock.runFor(1250);
  assert.equal(await page.locator('.scrub i').first().evaluate(el=>el.style.transform),progress);
  assert.equal(await page.locator('.place.out').count(),folded);
  assert.equal((await page.locator('.playback').boundingBox()).y,controls.y);
  await click(page,'play');
  await page.clock.runFor(1500);
  assert.notEqual(await page.locator('.scrub i').first().evaluate(el=>el.style.transform),progress);
  assert.equal(await page.locator('.place.out').count(),5);
});

test('chips drop from above the wager, pause mid-flight, and disappear on a scenario change',async t=>{
  const page=await openTable(t,1280);
  for(const width of [540,768,1140,1280]){
    await page.setViewportSize({width,height:850});
    const pot=await page.locator('.pot-size').boundingBox();
    const board=await page.locator('.community').boundingBox();
    assert.ok(board.y+board.height+4<=pot.y);
  }
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),1280);
  const cursor=await page.locator('.scrub i').last().boundingBox();
  const track=await page.locator('.scrub input').boundingBox();
  assert.ok(cursor.x+cursor.width<=track.x+track.width);
  await click(page,'play');
  await page.clock.runFor(1850);
  const chip=page.locator('.flying-chip').first();
  const atStart=await chip.boundingBox();
  const name=await page.locator('.place.acting b').boundingBox();
  assert.equal(await page.locator('.place.acting b').innerText(),'BTN');
  assert.ok(atStart.x+atStart.width<=name.x);
  await page.clock.runFor(110);
  const inFlight=await chip.boundingBox();
  assert.ok(Math.abs(inFlight.x+inFlight.width/2-atStart.x-atStart.width/2)<1);
  assert.ok(inFlight.y+inFlight.height/2>atStart.y+atStart.height/2);
  await click(page,'play');
  await page.clock.runFor(360);
  assert.deepEqual(await chip.boundingBox(),inFlight);
  await scrub(page,3.18);
  const blindStart=await chip.boundingBox();
  await scrub(page,3.4);
  assert.ok((await chip.boundingBox()).y>blindStart.y);
  await scrub(page,7.59);
  await page.locator('.table-scene').evaluate(el=>el.scrollIntoView({block:'center'}));
  const belowText=await page.locator('.table-scene').evaluate(table=>{
    const label=table.querySelector('.place.acting b');
    const box=label.getBoundingClientRect();
    const light=table.querySelector('.turn-light');
    light.style.pointerEvents='auto';
    const top=document.elementFromPoint(box.x+box.width/2,box.y+box.height/2);
    light.style.removeProperty('pointer-events');
    return top===label;
  });
  assert.ok(belowText);
  await page.locator('.replay-head select').selectOption('1');
  await page.clock.runFor(1400);
  assert.equal(await page.locator('.pot-size').innerText(),'底池 19.9bb');
  assert.match(await page.locator('.community').innerText(),/K🔷/);
  assert.equal(await page.locator('.place.acting b').innerText(),'BB');
  assert.equal(await chip.isVisible(),false);
});


test('every seat drops mixed chip stacks onto its own wager at the actual street total',async t=>{
  const page=await openTable(t,320);
  const stacks=()=>page.locator('.wager.posted').evaluateAll(els=>els.map(el=>{
    const disks=[...el.querySelectorAll('.token')];
    const bounds=el.getBoundingClientRect();
    return {
      amount:Number(el.dataset.paid),height:bounds.height,count:disks.length,
      rim:new Set(disks.map(x=>getComputedStyle(x).backgroundColor)).size,
      levels:disks.map(x=>x.getBoundingClientRect().y),
    };
  }));
  const motion=async x=>{
    await scrub(page,x);
    return page.locator('.table-scene').evaluate(root=>{
      const active=[...root.querySelectorAll('.place')].findIndex(p=>p.classList.contains('acting'));
      const wager=root.querySelectorAll('.wager')[active].getBoundingClientRect();
      const drops=[...root.querySelectorAll('.flying-chip')].filter(c=>getComputedStyle(c).visibility==='visible');
      const pos=drops.map(c=>c.getBoundingClientRect());
      return {offsets:pos.map(c=>c.x+c.width/2-wager.x-wager.width/2),bottom:pos[0]?.bottom};
    });
  };
  for(const width of [320,1280]){
    await page.setViewportSize({width,height:850});
    await scrub(page,0);
    const blinds=await stacks();
    assert.deepEqual(blinds.map(s=>s.amount),[.5,1]);
    assert.ok(blinds[1].height>blinds[0].height);
    // BTN from the side, BB from below, then a call when already invested.
    for(const step of [1,3,6,7,8]){
      const a=await motion(step+.21),b=await motion(step+.36);
      assert.ok(a.offsets.length>0&&a.offsets.length<=b.offsets.length);
      assert.ok([...a.offsets,...b.offsets].every(x=>Math.abs(x)<1));
      assert.ok(b.bottom>a.bottom+3,'downward at step '+step);
    }
    await scrub(page,1.25);
    const unobscured=await page.locator('.table-scene').evaluate(root=>{
      const tokens=[...root.querySelectorAll('.flying-chip .token')].filter(x=>getComputedStyle(x).visibility==='visible');
      const seat=root.querySelector('.place.acting').getBoundingClientRect();
      return tokens.length&&tokens.every(t=>{
        const token=t.getBoundingClientRect();
        return token.right<=seat.left||token.top>=seat.bottom;
      });
    });
    assert.ok(unobscured,'falling chips should clear BTN');
    await scrub(page,8);
    const [small,large]=await stacks();
    assert.deepEqual([small.amount,large.amount],[1.9,7.1]);
    assert.ok(large.height>small.height&&large.count>small.count);
    assert.ok(large.rim>=3);
    assert.ok(large.levels.every((top,i)=>!i||top<large.levels[i-1]));
    await scrub(page,9);
    assert.deepEqual((await stacks()).map(s=>s.amount),[7.1,7.1]);
    await scrub(page,10);
    assert.deepEqual(await stacks(),[]);
  }
});

test('the flop turns over one card at a time and seeking cancels every effect',async t=>{
  const page=await openTable(t,320);
  await click(page,'play');
  await page.clock.runFor(4580);
  const board=page.locator('.community');
  assert.deepEqual(await board.innerText(),'7🔷');
  await page.clock.runFor(800);
  assert.equal((await board.innerText()).replace(/\s/g,''),'7🔷6☘️5☘️');
  assert.equal(await page.locator('.pot-size').innerText(),'底池 5.7bb');
  await scrub(page,8);
  await page.clock.runFor(1500);
  assert.equal(await page.locator('.pot-size').innerText(),'底池 14.7bb');
  assert.equal(await page.locator('.place.acting b').innerText(),'BTN');
  await click(page,1);
  await click(page,1);
  assert.equal((await board.innerText()).replace(/\s/g,''),'7🔷6☘️5☘️2❤️');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320);
});

test('reduced motion changes decisions without sliding chips or half-turned cards',async t=>{
  const page=await openTable(t,390,'reduce');
  assert.equal(await page.locator('[data-step=play]').evaluate(el=>getComputedStyle(el).transitionDuration),'0s');
  await scrub(page,4.45);
  assert.equal(await page.locator('.community b:visible').count(),0);
  await scrub(page,4.6);
  assert.equal(await page.locator('.community b:visible').count(),3);
  await scrub(page,0);
  await click(page,'play');
  await page.clock.runFor(2050);
  assert.equal(await page.locator('.flying-chip:visible').count(),0);
  await page.clock.runFor(2500);
  const board=await page.locator('.community').innerText();
  assert.ok(['','7🔷6☘️5☘️'].includes(board.replace(/\s/g,'')));
  await page.clock.runFor(6500);
  assert.equal(await page.locator('[data-step=play]').innerText(),'重播行動');
  assert.equal((await page.locator('.community').innerText()).replace(/\s/g,''),'7🔷6☘️5☘️2❤️');
});

test('a new selection or a detached route stops the old clock before another decision can appear',async t=>{
  const page=await openTable(t);
  await click(page,'play');
  await page.clock.runFor(4600);
  await page.locator('.replay-head select').selectOption('3');
  await page.clock.runFor(750);
  assert.equal(await page.locator('.flying-chip:visible').count(),0);
  assert.equal(await page.locator('.turn-light').isVisible(),false);
  assert.equal((await page.locator('.community').innerText()).replace(/\s/g,''),'7🔷6☘️5☘️');
  await click(page,'play');
  await page.clock.runFor(380);
  const replay=await page.locator('.replay').elementHandle();
  await replay.evaluate(el=>el.remove());
  await page.clock.runFor(160);
  assert.equal(await replay.evaluate(el=>el.querySelector('[data-step=play]').textContent),'繼續播放');
  assert.equal(await replay.evaluate(el=>el.querySelector('.table-scene').classList.contains('in-motion')),false);
});

test('a single step shows the action in either direction, then stops at the requested decision',async t=>{
  const page=await openTable(t,390);
  const board=page.locator('.community b').first();
  const progress=page.locator('.scrub i').first();
  const read=()=>progress.evaluate(el=>el.style.transform);
  await scrub(page,4);
  const before=await read();
  await click(page,1);
  await page.clock.runFor(145);
  const midway=await read();
  assert.notEqual(before,midway);
  assert.match(await board.evaluate(el=>el.style.transform),/rotateY/);
  await page.clock.runFor(620);
  const end=await read();
  assert.notEqual(end,midway);
  assert.equal(await page.locator('.community b:visible').count(),3);
  await page.clock.runFor(900);
  assert.equal(await read(),end);
  assert.equal(await page.locator('.turn-light').isVisible(),false);
  await click(page,-1);
  await page.clock.runFor(170);
  assert.match(await board.evaluate(el=>el.style.transform),/rotateY/);
  await page.clock.runFor(500);
  assert.equal(await read(),before);
  assert.equal(await board.isVisible(),false);
  await click(page,1);
  await page.clock.runFor(75);
  await click(page,-1);
  await page.clock.runFor(510);
  assert.equal(await read(),before);
  await page.emulateMedia({reducedMotion:'reduce'});
  await click(page,1);
  assert.equal(await read(),end);
  assert.equal(await page.locator('.community b:visible').count(),3);
});

test('scrubbing and changing scenario interrupt a manual step without a delayed flip',async t=>{
  const page=await openTable(t);
  await scrub(page,4);
  await click(page,1);
  await page.clock.runFor(140);
  await scrub(page,3);
  await page.clock.runFor(750);
  assert.equal(await page.locator('.community b:visible').count(),0);
  assert.equal(await page.locator('.pot-size').textContent(),'底池 4.6bb');
  await click(page,-1);
  await page.clock.runFor(80);
  await page.locator('.replay-head select').selectOption('1');
  await page.clock.runFor(640);
  assert.match(await page.locator('.community').innerText(),/K🔷/);
  assert.equal(await page.locator('.pot-size').innerText(),'底池 19.9bb');
});

test('the street shortcuts play the deal and the expandable pot rewinds to just the chosen payment',async t=>{
  const p=await openTable(t,320);
  const replay=p.locator('.replay');
  const pot=replay.locator('.pot-size');
  const table=await replay.locator('.table-scene').elementHandle();
  const jump=selector=>replay.locator(selector).evaluate(el=>el.click());
  const street=i=>jump('[data-street-start="'+i+'"]');
  assert.equal(await replay.locator('[data-street-start]').count(),3);
  await street(1);
  assert.equal(await pot.innerText(),'底池 5.7bb');
  assert.equal(await replay.locator('.community b:visible').count(),0);
  await p.clock.runFor(940);
  assert.equal(await replay.locator('.community .ink-d').count(),1);
  assert.equal(await replay.locator('[data-step=play]').innerText(),'暫停');
  await street(2);
  assert.equal(await replay.locator('.community b:visible').count(),3);
  await p.clock.runFor(1300);
  assert.equal(await replay.locator('.community b:visible').count(),4);
  assert.equal(await replay.locator('.table-scene').evaluate((e,t)=>e===t,table),true);
  await jump('[data-pot-toggle]');
  assert.match(await replay.locator('.pot-history').innerText(),/5\.2bb/);
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),320);
  await jump('[data-payment="9"]');
  assert.equal(await pot.innerText(),'底池 14.7bb');
  await p.clock.runFor(300);
  assert.ok(await replay.locator('.flying-chip:visible').count());
  await p.clock.runFor(830);
  assert.equal(await pot.innerText(),'底池 19.9bb');
  assert.equal(await replay.locator('.community b:visible').count(),3);
  assert.equal(await replay.locator('[data-step=play]').innerText(),'繼續播放');
  await jump('[data-payment="8"]');
  await p.clock.runFor(150);
  await scrub(p,0);
  await p.clock.runFor(1200);
  assert.equal(await pot.innerText(),'底池 2.5bb');
  await replay.locator('.replay-head select').selectOption('3');
  assert.equal(await replay.locator('[data-street-start="2"]').count(),0);
  assert.equal(await replay.locator('[data-payment="9"]').count(),0);
});

test('reduced motion jumps to the start of the chosen street and holds until the reader continues',async t=>{
  const p=await openTable(t,390,'reduce');
  const replay=p.locator('.replay');
  assert.equal(await replay.locator('[data-street-start]').count(),3);
  await replay.locator('[data-street-start="1"]').evaluate(el=>el.click());
  await p.clock.runFor(9000);
  assert.equal(await replay.locator('.community b:visible').count(),3);
  assert.equal(await replay.locator('.pot-size').innerText(),'底池 5.7bb');
  assert.equal(await replay.locator('.playback input').inputValue(),'5');
  assert.equal(await replay.locator('.in-motion').count(),0);
});

test('the visible scenario wraps the entire hand description and updates when changing the line at 320px',async t=>{
  const p=await openTable(t,320);
  const select=p.locator('.replay-head select');
  const display=p.locator('.scene-choice');
  assert.equal(await display.count(),1);
  for(const index of [0,3]){
    await select.selectOption(String(index));
    const label=await display.innerText();
    const current=await select.evaluate(el=>el.selectedOptions[0].text);
    assert.equal(label.replace(/[\uFE0E\uFE0F]/g,''),current.replace(/[\uFE0E\uFE0F]/g,''));
    assert.ok(await display.evaluate(e=>e.scrollWidth<=e.clientWidth&&e.scrollHeight<=e.clientHeight+1));
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),320);
  }
});

test('a late chip replay brings the entire table into view and the pot comparison follows reverse scrubbing',async t=>{
  const p=await openTable(t,320);
  await p.locator('[data-pot-toggle]').evaluate(e=>e.click());
  const snap=p.locator('.snapshot');
  const row=p.locator('[data-payment="9"]');
  await row.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
  const before=await snap.boundingBox();
  assert.ok(before.y<0);
  await row.evaluate(e=>e.click());
  const box=await snap.boundingBox();
  assert.ok(box.y>=0&&box.y+box.height<=850);
  assert.equal(await row.getAttribute('data-paid'),'false');
  await p.clock.runFor(1020);
  assert.equal(await row.getAttribute('data-paid'),'true');
  await scrub(p,1);
  assert.equal(await row.getAttribute('data-paid'),'false');
});

// Physical centres in clockwise order, starting at the upper-left seat.
// Check the painted table instead of consulting its positioning class names.
async function seatsOnRail(page){
  return page.locator('.table-scene').evaluate(root=>{
    const box=root.getBoundingClientRect();
    const locate=e=>{
      const b=e.getBoundingClientRect();
      const x=(b.x+b.width/2-box.x)/box.width;
      const y=(b.y+b.height/2-box.y)/box.height;
      return {x,y,clock:(Math.atan2(y-.5,x-.5)+Math.PI*.96+Math.PI*2)%(Math.PI*2)};
    };
    const anchor=e=>({x:e.offsetLeft/box.width,y:e.offsetTop/box.height});
    const seats=[...root.querySelectorAll('.place')].map((e,i)=>({
      name:e.querySelector('b').textContent,...locate(e),
      // Check the attachment point. A folded card can be travelling to the muck.
      cards:anchor(root.querySelectorAll('.card-pair')[i]),
      bet:anchor(root.querySelectorAll('.wager')[i]),
    })).sort((a,b)=>a.clock-b.clock);
    return seats;
  });
}
function checkBottom(seats,hero){
  const order=['UTG','UTG+1','LJ','HJ','CO','BTN','SB','BB'];
  const start=(order.indexOf(hero)+3)%8;
  assert.deepEqual(seats.map(s=>s.name),order.slice(start).concat(order.slice(0,start)));
  assert.equal(seats[5].name,hero);
  assert.ok(Math.abs(seats[5].x-.5)<.005&&seats[5].y>.8);
  for(const s of seats){
    assert.ok(Math.abs(s.cards.x-s.x)<.005,s.name+' has the wrong cards');
    assert.ok(Math.abs(s.cards.y-s.y)<.17,s.name+' cards are on the opposite rail');
    assert.ok(Math.abs(s.bet.x-s.x)<.17&&Math.abs(s.bet.y-s.y)<.2,s.name+' wager is at a different seat');
  }
}

test('hero remains at bottom centre through grouped folds, raises, deals and actor changes',async t=>{
  const page=await openTable(t,390);
  const initial=await seatsOnRail(page);
  checkBottom(initial,'BB');
  for(const step of [0,.55,1.3,3.25,4.5,7.22,9.7]){
    await scrub(page,step);
    const seats=await seatsOnRail(page);
    assert.deepEqual(seats.map(({name,x,y})=>[name,x,y]),initial.map(({name,x,y})=>[name,x,y]));
  }
  await page.locator('.replay-head select').selectOption('3');
  checkBottom(await seatsOnRail(page),'BTN');
  await click(page,'play');
  await page.clock.runFor(1040);
  assert.notEqual(await page.locator('.place.acting b').textContent(),'BTN');
  checkBottom(await seatsOnRail(page),'BTN');
  await page.locator('.replay-head select').selectOption('0');
  checkBottom(await seatsOnRail(page),'BB');
});

test('a new opening selection rotates all seats together and keeps the selected seat focused',async t=>{
  const page=await openTable(t,320,'reduce','lesson/core-rfi');
  const singleLine=await page.locator('.place.acting').evaluate(e=>{
    const label=getComputedStyle(e,'::after');
    return parseFloat(label.height)===parseFloat(label.lineHeight);
  });
  assert.ok(singleLine,'the Hero marker must fit one line at 320px');
  for(const seat of ['UTG','SB','BTN','UTG+1','CO','HJ','LJ','UTG']){
    const button=page.locator('.replay [data-seat="'+seat+'"]');
    await button.evaluate(el=>el.click());
    checkBottom(await seatsOnRail(page),seat);
    assert.ok(await button.evaluate(el=>el===document.activeElement));
    await scrub(page,0);
    assert.equal(await button.getAttribute('aria-pressed'),'true');
    assert.equal(await page.locator('.replay [data-seat][aria-pressed=true]').count(),1);
    checkBottom(await seatsOnRail(page),seat);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320);
  }
});

test('all-in and call labels identify the amount represented by the stack, with the all-in color on top',async t=>{
  const page=await openTable(t,320,'no-preference','lesson/deep-early-tens');
  const jam=page.locator('.place').filter({hasText:/^\s*UTG\s*全下/});
  assert.match(await jam.innerText(),/全下\s*100bb/);
  const info=await page.locator('.wager[data-paid="100"]').evaluate(wager=>{
    const chip=wager.querySelector('.token:last-child'),seat=wager.closest('.table-scene').querySelector('.p4.place');
    return {top:getComputedStyle(chip,'::after').backgroundColor,
      clear:wager.getBoundingClientRect().bottom<seat.getBoundingClientRect().top};
  });
  assert.deepEqual(info,{top:'rgb(140, 80, 208)',clear:true});
  const post=await openTable(t,320);
  await scrub(post,9);
  const caller=post.locator('.place').filter({hasText:'BTN'});
  assert.match(await caller.innerText(),/跟\S*\s*7\.1bb/);
  assert.equal(await post.locator('.pot-size').innerText(),'底池 19.9bb');
  await scrub(post,8);
  assert.equal(await post.locator('.pot-size').innerText(),'底池 14.7bb');
  assert.equal(await post.locator('.wager[data-paid="1.9"]').count(),1);
});
