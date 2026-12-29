import assert from 'node:assert/strict';
import {test,before,after} from 'node:test';
import {chromium} from 'playwright';
import {bundleSite} from './bundle-site.mjs';

let browser,site;
before(async()=>{
  ({default:site}=await import("data:text/javascript;base64,"+(await bundleSite()).toString('base64')));
  browser=await chromium.launch();
});
after(()=>browser?.close());

async function article(t,id,width,scriptGate){
  const page=await browser.newPage({viewport:{width,height:850},reducedMotion:'reduce'});
  t.after(()=>page.close());
  await page.route('**/*',async route=>{
    if(scriptGate&&new URL(route.request().url()).pathname==='/study.js')await scriptGate;
    const response=await site.fetch(new Request(route.request().url()));
    await route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:Buffer.from(await response.arrayBuffer())});
  });
  await page.goto('https://ai-poker-wizard.app/study'+(id?'/lesson/'+id:''),{waitUntil:scriptGate?'commit':'load'});
  if(scriptGate)await page.waitForSelector('.passage');
  else await page.evaluate(()=>document.fonts.ready);
  return page;
}

test('each turn card has its own light face before a lesson loads any research styles',async t=>{
  let release;
  const hold=new Promise(resolve=>{release=resolve;});
  const page=await article(t,'family-trips',320,hold);
  async function faces(){
    const cards=page.locator('.family-turn-guide .fx-cards>span');
    await cards.first().scrollIntoViewIfNeeded();
    assert.equal(await cards.count(),5);
    const problems=await cards.evaluateAll(els=>els.filter(el=>{
      const css=getComputedStyle(el),color=css.backgroundColor.match(/[\d.]+/g)?.map(Number);
      return color?.length!==3||Math.min(...color)<230||el.clientWidth<26||el.clientHeight<38||
        el.scrollWidth>el.clientWidth||el.scrollHeight>el.clientHeight;
    }).map(el=>el.innerText));
    assert.deepEqual(problems,[]);
  }
  try{await faces();}finally{release();}
  await page.waitForSelector('#paper',{state:'detached'});
  const next=page.locator('.family-turn-guide .ft-link').first();
  const href=await next.getAttribute('href');
  await next.click();
  await page.waitForURL('**'+href);
  await page.goBack();
  await page.waitForURL('**/lesson/family-trips');
  for(const width of [320,390,768,1280]){
    await page.setViewportSize({width,height:850});
    await faces();
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
  }
});

test('browsing chapters and playing a lesson does not request the research program, including on back navigation',async t=>{
  const page=await article(t,'',320);
  const scripts=()=>page.evaluate(()=>performance.getEntriesByType('resource')
    .filter(r=>r.initiatorType==='script').map(r=>new URL(r.name).search));
  const urls=await scripts();
  assert.equal(urls.length,1);
  assert.match(urls[0],/reader=/);
  await page.locator('[data-chapter="4"]').click();
  await page.waitForSelector('[data-chapter="4"][aria-current]');
  await page.locator('.syllabus a[data-read="core-ip-blinds"]').click();
  await page.locator('.bl-controls [data-select="BB"]').click();
  assert.match(await page.locator('.board-lens output').textContent(),/BB/);
  await page.locator('[data-speed]').click();
  assert.notEqual(await page.locator('[data-speed]').innerText(),'1×');
  assert.deepEqual(await scripts(),urls);
  await page.goBack();
  await page.waitForSelector('[data-chapter="4"][aria-current]');
  assert.deepEqual(await scripts(),urls);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320);
});

function watchDownloads(page){
  const downloads=[];
  page.on('request',request=>{
    const url=new URL(request.url());
    if(url.pathname.endsWith('.json')||url.pathname==='/study.js'&&!url.searchParams.has('reader')){
      downloads.push(url.pathname);
    }
  });
  return downloads;
}

test('the advanced directory, one topic and the source notes stay lightweight across lesson navigation',async t=>{
  const page=await article(t,'',320);
  const downloads=watchDownloads(page);
  await page.locator('nav [href="#advanced"]').click();
  await page.locator('.topic-rows [href="#advanced/decisions-rfi"]').click();
  await page.locator('.hub [data-read="core-rfi-middle"]').waitFor();
  assert.deepEqual(downloads,['/study/topics.json']);
  await page.locator('footer [href="#about"]').click();
  await page.locator('.policy summary').click();
  assert.ok(await page.locator('.counts tbody tr').count()>0);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320);
  assert.deepEqual(downloads,['/study/topics.json']);
  await page.goBack();
  await page.locator('.hub [data-read="core-rfi-middle"]').click();
  await page.locator('.decision-range').first().waitFor();
  await page.goBack();
  await page.locator('.hub [data-read="core-rfi-middle"]').waitFor();
  assert.ok(page.url().endsWith('/study#advanced/decisions-rfi'));
  assert.ok(downloads.every(path=>path==='/study/topics.json'));
});

test('lightweight search keeps all filters on back from a lesson and clears an empty result',async t=>{
  const page=await article(t,'core-rfi',1280);
  const downloads=watchDownloads(page);
  await page.locator('a.find').click();
  const query=page.getByRole('searchbox');
  await query.fill('A5s');
  const filters={position:'BTN',depth:'30',mode:'ChipEV'};
  for(const [name,value] of Object.entries(filters))await page.locator('select[name='+name+']').selectOption(value);
  const result=page.locator('#results [data-read="ace-depth"]');
  await result.click();
  await page.locator('.passage').first().waitFor();
  await page.goBack();
  assert.equal(await query.inputValue(),'A5s');
  for(const [name,value] of Object.entries(filters))assert.equal(await page.locator('select[name='+name+']').inputValue(),value);
  assert.ok(await result.isVisible());
  assert.ok(page.url().endsWith('/study#search'));
  await query.fill('no-such-poker-lesson');
  await page.locator('#results button').click();
  assert.equal(await query.inputValue(),'');
  assert.ok(await page.locator('#results [data-read="core-rfi"]').isVisible());
  assert.ok(downloads.length>0&&downloads.every(path=>path==='/study/search.json'),downloads);
});

test('position searches put the replay first and exclude separate tables without requesting solver assets',async t=>{
  const page=await article(t,'',390);
  const downloads=watchDownloads(page);
  await page.locator('a.find').click();
  const box=page.getByRole('searchbox');
  async function results(query,hit,miss){
    await box.fill(query);
    await page.locator('#results section button').evaluateAll(buttons=>buttons.forEach(button=>button.click()));
    const ids=await page.locator('#results [data-read]').evaluateAll(links=>links.map(a=>a.dataset.read));
    assert.ok(ids.includes(hit),query+' should include '+hit);
    assert.ok(!ids.includes(miss),query+' should exclude '+miss);
    return ids;
  }
  await results('Eff 30bb CO vs BB A74r flop c bet','co-bb-a74-rainbow','core-rfi');
  const co=await results('30bb CO vs SB','core-open','core-rfi');
  const count=await page.locator('#results section').evaluateAll(sections=>{
    const examples=sections.filter(s=>s.querySelector('h2').textContent.startsWith('相關牌例'));
    return examples.reduce((n,s)=>n+s.querySelectorAll('[data-read]').length,0);
  });
  assert.ok(count>0&&co.length>count);
  const summary=await page.locator('h1 output').textContent();
  assert.ok(summary.includes((co.length-count)+' 篇課程')&&summary.includes(count+' 則牌例'),summary);
  assert.ok(co.indexOf('core-open')<co.indexOf('core-rfi-late'));
  await results('SB 對 CO','core-defence-sb-jacks','core-board-four-jam');
  const btn=await results('BTN vs BB 3bet','post-face-bet','core-board-density');
  assert.deepEqual(await results('bb×BTN 3b','core-chip-threebet','core-board-density'),btn);
  await results('UTG vs BB','core-defence-bb-realization','core-final-resteal');
  await results('UTG+1 VS BB','core-final-resteal','core-defence-bb-realization');
  assert.deepEqual(downloads,['/study/search.json']);
});

test('a directory retry may finish in the background without replacing the current lesson list',async t=>{
  const page=await article(t,'',390);
  const {promise,resolve}=Promise.withResolvers();
  t.after(resolve);
  let attempts=0;
  await page.route('**/study/search.json',async route=>{
    if(++attempts===1)return route.fulfill({status:503});
    await promise;
    return route.fallback();
  });
  await page.locator('a.find').click();
  const retry=page.waitForRequest('**/study/search.json');
  await page.getByRole('button',{name:'重試'}).click({timeout:3000});
  await retry;
  assert.ok(await page.locator('[data-copy-article]').isDisabled(),'do not copy the loading message');
  await page.locator('nav [href="#advanced"]').click();
  const lesson=page.locator('.topic-rows [href="#advanced/decisions-rfi"]');
  await lesson.waitFor();
  const received=page.waitForResponse('**/study/search.json');
  resolve();
  await (await received).finished();
  await lesson.click();
  await page.locator('.hub [data-read="core-rfi-middle"]').waitFor();
  await page.locator('a.find').click();
  await page.getByRole('searchbox').fill('765');
  await page.locator('#results [data-read="core-ip-blinds"]').waitFor();
  assert.ok(await page.locator('[data-copy-article]').isEnabled());
  assert.equal(attempts,2);
});

test('returning from a directory restores a pending lesson panel and its Markdown link',async t=>{
  const page=await article(t,'core-rfi',390);
  const {promise,resolve}=Promise.withResolvers();
  t.after(resolve);
  await page.route('**/study.js',async route=>{
    await promise;
    return route.fallback();
  });
  const panel=page.locator('[data-material=hands]');
  await panel.locator('summary').click();
  await panel.locator('[role=status]').waitFor();
  await page.locator('nav [href="#advanced"]').click();
  await page.locator('.topic-rows').first().waitFor();
  resolve();
  await page.waitForFunction(()=>!document.getElementById('reader-style'));
  const alternate=page.locator('link[rel="alternate"]');
  const directory=await alternate.getAttribute('href');
  await page.goBack();
  await panel.locator('.ev-lab').waitFor({timeout:3000});
  assert.equal(directory,'/study.md');
  assert.equal(await alternate.getAttribute('href'),'/study/lesson/core-rfi.md');
  await page.goForward();
  await page.locator('.topic-rows').first().waitFor();
  assert.equal(await alternate.getAttribute('href'),'/study.md');
});

test('the tools directory is browsable before research downloads and handing off to a tool replaces the copy handler',async t=>{
  const page=await article(t,'',390);
  const {promise,resolve}=Promise.withResolvers();
  t.after(resolve);
  let requests=0;
  await page.route('**/study.js*',async route=>{
    requests++;
    await promise;
    return route.fallback();
  });
  await page.evaluate(()=>{
    window.copies=[];
    Object.defineProperty(navigator,'clipboard',{value:{writeText:text=>window.copies.push(text)}});
  });
  await page.locator('nav a[href="#tools"]').click();
  await page.locator('.tool-rows').first().waitFor({timeout:3000});
  assert.equal(requests,0);
  await page.goBack();
  await page.locator('.syllabus').waitFor();
  await page.goForward();
  await page.locator('.tool-rows a[href="#depth"]').click();
  await page.locator('[role=status]').waitFor();
  resolve();
  await page.locator('#depth-lab select').first().selectOption('CO');
  assert.equal(requests,1);
  await page.locator('[data-copy-article]').click();
  const expected=await (await site.fetch(new Request(page.url()+'.md'))).text();
  await page.getByText('已複製 ✓',{exact:true}).waitFor();
  assert.deepEqual(await page.evaluate(()=>window.copies),[expected]);
});

test('a failed research download can be retried while the article remains usable, including the latest hand and a single copy action',async t=>{
  const page=await article(t,'core-rfi',390);
  const {promise,resolve}=Promise.withResolvers();
  t.after(resolve);
  let attempts=0;
  await page.route('**/study.js*',async route=>{
    if(++attempts===1)return route.abort('failed');
    await promise;
    return route.fallback();
  });
  await page.evaluate(()=>{
    window.copies=[];
    Object.defineProperty(navigator,'clipboard',{value:{writeText:text=>window.copies.push(text)}});
  });
  const panel=page.locator('[data-material=hands]');
  await panel.locator('summary').click();
  await panel.getByRole('button',{name:'重試'}).click({timeout:4000});
  await panel.locator('[role=status]').waitFor();
  await page.locator('.replay [data-seat=BTN]').click();
  await page.locator('.open-range [data-slot=KQs]').click();
  const expected=await (await site.fetch(new Request(page.url()+'.md'))).text();
  const copy=page.locator('[data-copy-article]');
  await copy.click();
  assert.deepEqual(await page.evaluate(()=>window.copies),[expected]);
  resolve();
  await panel.locator('.ev-lab').waitFor();
  assert.equal(attempts,2);
  assert.equal(await panel.locator('[data-hand="KQs"]').getAttribute('aria-pressed'),'true');
  assert.match(await panel.locator('.ev-top').innerText(),/BTN/);
  await copy.click();
  assert.deepEqual(await page.evaluate(()=>window.copies),[expected,expected]);
  assert.ok(page.url().endsWith('/lesson/core-rfi'));
});

test('hydrating an article keeps the reading position but following a lesson link starts at its top',async t=>{
  const {promise,resolve}=Promise.withResolvers();
  t.after(resolve);
  const page=await article(t,'core-rfi',390,promise);
  const start=await page.evaluate(()=>{window.scrollTo(0,1260);return window.scrollY;});
  assert.equal(start,1260);
  resolve();
  await page.waitForFunction(()=>!document.getElementById('paper'));
  assert.equal(await page.evaluate(()=>window.scrollY),start);
  await page.locator('a.next-read').click();
  await page.waitForFunction(()=>!location.pathname.endsWith('core-rfi'));
  assert.equal(await page.evaluate(()=>window.scrollY),0);
});

test('a bookmarked lesson hash opens the requested article, without inheriting the fallback scroll',async t=>{
  const {promise,resolve}=Promise.withResolvers();
  t.after(resolve);
  const page=await article(t,'core-icm-squeeze#core-rfi',390,promise);
  const y=await page.evaluate(()=>{window.scrollTo(0,900);return window.scrollY;});
  assert.ok(y>0);
  resolve();
  await page.waitForURL('**/study/lesson/core-rfi');
  assert.equal(await page.evaluate(()=>window.scrollY),0);
});

test('a long scenario name stays inside the table on a narrow phone',async t=>{
  const page=await article(t,'core-icm-squeeze',320);
  const selector=await page.locator('.replay-head select').boundingBox();
  const box=await page.locator('.replay').boundingBox();
  assert.ok(selector.x>=box.x && selector.x+selector.width<=box.x+box.width);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320);
});

test('two-digit lesson numbers do not break across lines in the desktop sidebar',async t=>{
  const page=await article(t,'core-icm-squeeze',1280);
  const lines=await page.locator('.lesson-nav li>*>span').evaluateAll(nodes=>
    nodes.map(el=>el.offsetHeight/parseFloat(getComputedStyle(el).lineHeight)));
  assert.ok(lines.length && lines.every(x=>x<1.1));
});

test('opening the hand data preserves the page position and leaves the chapter list available',async t=>{
  const page=await article(t,'case-core-icm-squeeze',1024);
  const heading=page.locator('.reading-title');
  const bounds=await heading.boundingBox();
  const shared=page.locator('.support[data-material="third"]');
  await shared.locator('summary').first().click();
  await shared.locator('.third-summary').waitFor();
  const hands=page.locator('.support[data-material="hands"]');
  await hands.locator('summary').first().click();
  await hands.locator('.ev-lab').waitFor();
  assert.ok(await shared.locator('.third-summary').isVisible());
  assert.deepEqual(await heading.evaluate(el=>[el.offsetLeft,el.offsetWidth]),[Math.round(bounds.x),Math.round(bounds.width)]);
  assert.ok(await page.locator('.lesson-nav').isVisible());
});

test('the three digit field sizes fit on the narrowest pressure timeline and can be selected',async t=>{
  const page=await article(t,'bubble-blind-switch',320);
  const ticks=page.locator('.plot button span');
  const boxes=await ticks.evaluateAll(t=>t.map(el=>el.getBoundingClientRect()));
  assert.equal(boxes.length,11);
  assert.ok(boxes.every((x,i)=>Math.abs(x.height-boxes.at(-1).height)<1&&(!i||boxes[i-1].right<=x.left)));
  await ticks.filter({hasText:'152'}).click();
  assert.match(await page.locator('.trend output').innerText(),/6\.54/);
});

test('a long sidebar keeps the current lesson and a route to all titles within view',async t=>{
  const page=await article(t,'bounty-blinds',1280);
  const current=await page.locator('.lesson-nav [aria-current]').boundingBox();
  assert.ok(current&&current.y+current.height<850);
  assert.ok(await page.locator('.lesson-nav .back[href^="#advanced/"]').isVisible());
});

test('moving the first example hand to BTN changes the live opponents and its opening range together',async t=>{
  const page=await article(t,'core-rfi',390);
  const seat=page.locator('.replay [data-seat="BTN"]');
  assert.equal(await seat.count(),1);
  assert.equal(await page.locator('.place.out').count(),0);
  await seat.click();
  assert.equal(await page.locator('.place.out').count(),5);
  assert.equal(await page.locator('.place.acting b').textContent(),'BTN');
  assert.match(await page.locator('.opening-key').innerText(),/BTN.*A9o.*100%/);
  assert.equal(await page.locator('.opening-map [data-slot]').count(),169);
  await page.locator('.opening-map [data-slot="A9s"]').click();
  await page.locator('.opening-map [data-open="UTG"]').click();
  assert.match(await page.locator('.opening-key').innerText(),/UTG.*A9s.*100%/);
  await page.locator('[data-material=hands]>summary').click();
  const hand=page.locator('[data-material=hands] [data-ev-hand]');
  await hand.waitFor();
  assert.equal(await hand.inputValue(),'A9s');
  await page.locator('.opening-map [data-slot="A9o"]').click();
  assert.match(await page.locator('.opening-key').innerText(),/UTG.*A9o.*0%/);
  assert.equal(await hand.inputValue(),'A9o');
});

test('a full-page capture can include the end of the search directory without scrolling each title into view',async t=>{
  const page=await article(t,'core-rfi',390);
  await page.locator('a.find').click();
  await page.waitForSelector('#results a.lesson');
  const last=page.locator('#results a.lesson').last();
  assert.ok(await last.evaluate(el=>el.getBoundingClientRect().top>window.innerHeight));
  assert.ok(await last.evaluate(el=>el.querySelector('b').checkVisibility({contentVisibilityAuto:true})));
});

test('the opening lesson holds seat and cards fixed across small opens, jams and blind completes',async t=>{
  const page=await article(t,'core-rfi',320);
  const table=page.locator('.replay [data-depth-select]');
  assert.equal(await table.locator('option').count(),21);
  await page.locator('.replay [data-seat=BTN]').click();
  const reading=page.locator('.opening-key');
  const grid=page.locator('.opening-map [data-depth-select]');
  await table.selectOption('20');
  assert.equal(await grid.inputValue(),'20');
  assert.match(await reading.innerText(),/BTN.*A9o.*2bb.*65%.*全下.*35%/s);
  await grid.selectOption('5');
  assert.equal(await table.inputValue(),'5');
  assert.match(await page.locator('.place.acting').innerText(),/BTN\s*5bb/);
  assert.match(await reading.innerText(),/A9o.*全下.*100%/s);
  assert.equal(await page.locator('.opening-map [data-slot=A9o]').getAttribute('data-mix'),'jam');
  await page.locator('.opening-map [data-open=SB]').click();
  await page.locator('.depth-ribbon [data-bb="80"]').click();
  assert.match(await reading.innerText(),/SB.*A9o.*4bb.*20.5%.*limp.*79.5%/s);
  assert.equal(await table.inputValue(),'80');
  assert.equal(await page.locator('.place.out').count(),6);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320);
  await page.locator('[data-material=hands] summary').click();
  assert.match(await page.locator('.ev-top').innerText(),/SB.*80bb/s);
  await page.locator('.opening-map [data-book=single]').click();
  await table.selectOption('11');
  assert.equal(await grid.inputValue(),'11');
  assert.match(await grid.locator('option:checked').innerText(),/Single.*11bb/);
  assert.match(await reading.innerText(),/Single Size.*SB.*11bb.*A9o.*全下.*100%/s);
  assert.match(await page.locator('.ev-top').innerText(),/SB.*11bb/s);
  assert.equal(await page.locator('.depth-ribbon [data-bb="80"]').count(),0);
  await page.locator('.opening-track [data-book=multi]').click();
  assert.equal(await table.inputValue(),'80');
  await page.locator('.replay [data-book=single]').click();
  assert.equal(await grid.inputValue(),'11');
  await page.locator('.ribbon-body a').click();
  await page.waitForSelector('.depth-view [data-d="11"][aria-pressed=true]');
  assert.equal(new URL(page.url()).pathname,'/study/ladder/SB/11/A9o/single');
  assert.match(await page.locator('.depth-map h3').innerText(),/Single Size.*SB.*A9o/);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320);
});

test('the 100bb tick and two-symbol pocket cards stay on one line on phones',async t=>{
  const page=await article(t,'core-rfi',390);
  const sizes=async()=>page.evaluate(()=>{
    const lines=el=>{
      const range=document.createRange();
      const child=el.lastChild;
      range.selectNodeContents(child);
      return range.getBoundingClientRect().height;
    };
    const cells=[...document.querySelectorAll('.pocket b')];
    const tick=d=>document.querySelector('.depth-ribbon [data-bb="'+d+'"]');
    return [lines(tick(100))<=lines(tick(10))+1,cells.every(n=>lines(n)<=n.clientHeight*.78)];
  });
  assert.deepEqual(await sizes(),[true,true]);
  await page.setViewportSize({width:320,height:780});
  assert.deepEqual(await sizes(),[true,true]);
});

test('the lesson opens in dark mode before JS loads and stays legible after interactions',async t=>{
  const {promise,resolve}=Promise.withResolvers();
  t.after(resolve);
  const page=await article(t,'core-rfi',390,promise);
  const assess=async()=>page.evaluate(()=>{
    const rgb=val=>val.match(/[\d.]+/g).slice(0,3).map(Number);
    const luminance=val=>rgb(val).map(x=>x/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4)
      .reduce((total,v,i)=>total+v*[.2126,.7152,.0722][i],0);
    const dark=getComputedStyle(document.documentElement).colorScheme;
    const bg=luminance(getComputedStyle(document.body).backgroundColor);
    const panel=luminance(getComputedStyle(document.querySelector('.chart')).backgroundColor);
    const foreground=luminance(getComputedStyle(document.querySelector('.chart-note')).color);
    return {dark,isDark:bg<.025&&panel<.06,readable:(foreground+.05)/(panel+.05)>7,
      chrome:luminance('rgb('+document.querySelector('meta[name=theme-color]').content.slice(1).match(/../g).map(x=>parseInt(x,16)).join(',')+')')<.025};
  });
  const before=await assess();
  resolve();
  await page.waitForFunction(()=>!document.getElementById('paper'));
  assert.deepEqual(before,{dark:'dark',isDark:true,readable:true,chrome:true});
  assert.deepEqual(await assess(),before);
});

test('one compact copy action always copies the entire lesson even after opening its evidence',async t=>{
  const page=await article(t,'core-rfi',320);
  await page.context().grantPermissions(['clipboard-read','clipboard-write']);
  await page.locator('[data-material=hands] summary').click();
  await page.waitForSelector('.ev-lab');
  const button=page.getByRole('button',{name:'複製文章'});
  assert.equal(await button.count(),1);
  assert.equal(await page.locator('header button').count(),1);
  assert.doesNotMatch(await page.locator('body').innerText(),/複製連結|複製給 AI|Markdown/);
  await button.click();
  const text=await page.evaluate(()=>navigator.clipboard.readText());
  assert.equal(text,await (await site.fetch(new Request(page.url()+'.md'))).text());
  assert.ok(text.includes('0.117')&&text.includes('https://ai-poker-wizard.app/study/lesson/core-rfi'));
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320);
});

test('copy follows the selected tool state, and the text index remains usable when copying is blocked',async t=>{
  const page=await article(t,'core-rfi',768);
  await page.context().grantPermissions(['clipboard-read','clipboard-write']);
  await page.goto('https://ai-poker-wizard.app/study#depth');
  const copy=page.locator('header button');
  assert.equal(await copy.count(),1);
  await page.locator('#depth-lab select').first().selectOption('CO');
  assert.match(page.url(),/\/study\/ladder\/CO\//);
  await copy.click();
  await page.getByText('已複製 ✓',{exact:true}).waitFor();
  assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),await (await site.fetch(new Request(page.url()+'.md'))).text());
  await page.goto('https://ai-poker-wizard.app/study/index/equity');
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}));
  await copy.click();
  const field=page.locator('dialog textarea');
  assert.equal(await field.inputValue(),await (await site.fetch(new Request(page.url()+'.md'))).text());
  assert.equal(await field.evaluate(el=>el.selectionEnd-el.selectionStart===el.value.length),true);
  await page.keyboard.press('Escape');
  assert.ok(await page.locator('dialog').isHidden());
  assert.match(await page.locator('h1').textContent(),/權益/);
});

function cardLines(cards,withMark=false){
  const measured=[];
  for(const card of cards){
    const text=card.nextSibling;
    if(withMark&&(text?.nodeType!==Node.TEXT_NODE||!/^[，。？！、]/.test(text.data)))continue;
    const range=new Range();
    range.selectNodeContents(card);
    if(withMark)range.setEnd(text,1);
    // Filtered spades may paint in a separate box on the same line.
    const boxes=[...range.getClientRects()].filter(box=>box.width);
    const fits=boxes.length>0&&Math.max(...boxes.map(box=>box.top))<Math.min(...boxes.map(box=>box.bottom));
    measured.push({sample:range.toString(),fits});
  }
  return measured;
}

test('dark prose keeps spades visible and card ranks together while retaining the requested symbols',async t=>{
  const page=await article(t,'case-core-rfi',320);
  const hand=page.locator('.reading-title p bdi').first();
  assert.deepEqual(await hand.evaluateAll(cardLines),[{sample:'A♠️9🔷',fits:true}]);
  assert.ok(await hand.locator('.spade').evaluate(el=>getComputedStyle(el).filter!=='none'));
  assert.equal(await page.locator('.pocket .spade').count(),0);
});

test('a card and the punctuation immediately following it stay together in phone headings and prose',async t=>{
  const page=await article(t,'core-turn-xrc',390);
  const result=await page.locator('.reading-column :is(h2,p) .inline-cards').evaluateAll(cardLines,true);
  assert.ok(result.length);
  assert.deepEqual(result.filter(row=>!row.fits),[]);
});

test('the opening heading avoids a one or two character line on a small phone',async t=>{
  const page=await article(t,'core-turn-xrc',320);
  assert.ok(await page.locator('.reading-title h1').evaluate(el=>{
    const range=new Range();
    range.selectNodeContents(el);
    const lines=range.getClientRects();
    return lines.length>0&&lines[lines.length-1].width>=3*parseFloat(getComputedStyle(el).fontSize);
  }));
});

test('bounty chart fits narrow labels, keeps selections and explains a reversal on a call',async t=>{
  const page=await article(t,'ko-bubble-open',320);
  await page.locator('a[href^="/study/bounty/"]').click();
  await page.locator('.ko-filters [data-filter=line]').selectOption('BB-BTN-jam');
  await page.locator('.ko-filters [data-filter=hand]').selectOption('A5s');
  assert.match(page.url(),/k11969-BB-BTN-jam\/A5s\/call$/);
  assert.ok(await page.locator('.ko-plot b,.ko-plot small').evaluateAll(nodes=>nodes.every(e=>{
    const r=e.getBoundingClientRect();
    return r.height<parseFloat(getComputedStyle(e).fontSize)*2&&r.x>0&&r.right<=innerWidth;
  })));
  const reading=await page.locator('.ko-result').innerText();
  assert.match(reading,/蓋牌/);
  assert.match(reading,/淘汰不了|無法淘汰|不能淘汰/);
  await page.locator('[data-ko-stage="k11996-BB-BTN-jam"]').click();
  await page.reload();
  assert.equal(await page.locator('.ko-filters [data-filter=hand]').inputValue(),'A5s');
  assert.ok((await page.locator('.ko-result').innerText()).includes('160 人'));
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320);
});

test('reference hubs keep a single copy control while the text catalogue remains linked',async t=>{
  const page=await article(t,'core-rfi',390);
  await page.goto('https://ai-poker-wizard.app/study#about');
  await page.waitForSelector('#view a[href="/study.md"]');
  assert.equal(await page.getByRole('button',{name:'複製文章'}).count(),1);
  assert.doesNotMatch(await page.locator('body').innerText(),/複製連結|複製給 AI|Markdown/);
});

test('two-digit article numbers stay intact beside wrapped Chinese titles in the turn directory',async t=>{
  const page=await article(t,'',320);
  await page.goto('https://ai-poker-wizard.app/study#advanced/decisions-turn-bc');
  await page.locator('.hub .lesson-no').first().waitFor();
  for(const width of [320,390,768]){
    await page.setViewportSize({width,height:860});
    const lines=await page.locator('.hub .lesson-no').evaluateAll(nodes=>nodes.map(el=>{
      const range=document.createRange();
      range.selectNodeContents(el);
      const title=el.nextElementSibling.getBoundingClientRect();
      return range.getClientRects().length===1&&el.getBoundingClientRect().right<title.left&&title.right<=innerWidth;
    }));
    assert.ok(lines.length>10&&lines.every(Boolean),width+'px '+lines);
  }
});

test('opening comparisons follow the hand authored for each reply even after the replay reorders them',async t=>{
  const page=await article(t,'core-rfi-early',390);
  const panel=page.locator('[data-material=hands]');
  const replay=page.locator('.replay select');
  const picker=panel.locator('[data-ev-node]'),hand=panel.locator('[data-ev-hand]');
  const current=async(seat,name,loss)=>{
    await panel.locator('[aria-busy=true]').waitFor({state:'hidden'});
    assert.equal(await panel.locator('.ev-top strong').first().innerText(),seat);
    assert.equal(await hand.inputValue(),name);
    assert.equal(await panel.locator('.ev-matrix [aria-pressed=true]').getAttribute('data-hand'),name);
    const values=await panel.locator('.ev-detail .ev-numbers:not(.ev-titles)>span:last-child').allTextContents();
    assert.equal(Math.max(...values.map(Number)),loss);
  };
  await panel.locator('> summary').click();
  await picker.selectOption('4');
  await current('BTN 30bb','KTo',.257);
  await replay.selectOption('6');
  await current('BB 30bb','AQo',2.234);
  // The button moved down one row when the BB moved to the front.
  await picker.selectOption('5');
  await current('BTN 30bb','KTo',.257);
  await page.locator('.opening-track [data-bb="60"]').click();
  await current('UTG+1 60bb','87s',1.564);
  await hand.selectOption('KQo');
  await picker.selectOption('7');
  await current('BB 30bb','KQo',1.346);
  await replay.selectOption('4');
  await current('BTN 30bb','KQo',.447);
});

test('lesson examples follow the current node until the reader explicitly picks a hand',async t=>{
  const page=await article(t,'case-core-bvb',390);
  await page.locator('[data-material=hands]>summary').click();
  const hand=page.locator('[data-ev-hand]'),picker=page.locator('[data-ev-node]');
  const current=async name=>{
    await page.locator('[data-material=hands] [aria-busy=true]').waitFor({state:'hidden'});
    assert.equal(await hand.inputValue(),name);
    assert.equal(await page.locator('.ev-lab [data-hand][aria-pressed=true]').getAttribute('data-hand'),name);
    assert.match(page.url(),/lesson\/case-core-bvb$/);
  };
  await current('AA');
  await picker.selectOption('1');
  await current('A2s');
  await picker.selectOption('3');
  await current('AA');
  await hand.selectOption('KQo');
  await picker.selectOption('0');
  await current('KQo');
});

test('leaving a lesson after loading its hand panel starts the advanced directory at the top',async t=>{
  const page=await article(t,'open-micro',390);
  await page.locator('[data-material=hands]>summary').click();
  await page.locator('.ev-lab').waitFor();
  assert.ok(await page.evaluate(()=>scrollY>innerHeight));
  await page.evaluate(()=>scrollTo(0,0));
  await page.locator('nav a[href="#advanced"]').click();
  await page.locator('.topic-rows').first().waitFor();
  assert.ok(page.url().endsWith('/study#advanced'));
  assert.equal(await page.evaluate(()=>scrollY),0);
  await page.goBack();
  await page.locator('.depth-ribbon').waitFor();
  assert.ok(page.url().endsWith('/study/lesson/open-micro'));
});

test('a directly opened research tool retains the reading position reached before its script loads',async t=>{
  const page=await article(t,'',390);
  const {promise,resolve}=Promise.withResolvers();
  t.after(resolve);
  await page.route('**/study.js',async route=>{
    await promise;
    return route.fallback();
  });
  await page.goto('https://ai-poker-wizard.app/study/ladder/CO/20/A5s',{waitUntil:'commit'});
  await page.locator('.document').waitFor();
  const start=await page.evaluate(()=>{scrollTo(0,540);return scrollY});
  assert.equal(start,540);
  resolve();
  await page.locator('#depth-lab select').first().waitFor();
  assert.equal(await page.evaluate(()=>scrollY),start);
});

test('the opening lesson follows a depth in the article and another outside its original example list',async t=>{
  const p=await article(t,'open-micro',390);
  const depths=p.locator('.opening-track');
  await depths.locator('[data-bb="3"]').click();
  assert.match(await depths.locator('output').innerText(),/UTG.*3bb.*98s.*100%/);
  await p.locator('[data-material=hands]>summary').click();
  const heading=p.locator('.ev-top strong').first();
  const hand=p.locator('[data-ev-hand]');
  const table=p.locator('.replay');
  const check=async d=>{
    await p.locator('[data-material=hands] [aria-busy=true]').waitFor({state:'hidden'});
    assert.equal(await heading.innerText(),'UTG '+d+'bb');
    assert.equal(await hand.inputValue(),'98s');
    assert.ok((await table.locator('.table-note').innerText()).includes(d+'bb'));
    assert.equal(await depths.locator('[data-bb][aria-pressed=true]').getAttribute('data-bb'),String(d));
  };
  await check(3);
  await depths.locator('[data-bb="40"]').click();
  await check(40);
  await table.locator('.replay-head select').selectOption('0');
  await check(4);
  await table.locator('.replay-head select').selectOption('4');
  await p.locator('[data-material=hands] [aria-busy=true]').waitFor({state:'hidden'});
  assert.match(await heading.innerText(),/^BB 2bb/);
  assert.match(p.url(),/\/open-micro$/);
});

test('full-width research panels stay below the sticky chapter navigation',async t=>{
  const p=await article(t,'core-ip-blinds',1024);
  const panel=p.locator('[data-material=hands]');
  await panel.locator('summary').first().click();
  await panel.locator('.ev-lab').waitFor();
  for(const width of [1024,1280]){
    await p.setViewportSize({width,height:920});
    await panel.evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
    const nav=await p.locator('.lesson-nav').boundingBox(),data=await panel.boundingBox();
    assert.ok(nav.y+nav.height<=data.y+1,JSON.stringify({width,nav,data}));
  }
});

test('Single Size study keeps the table, featured hand and EV selection together when changing books or using the table',async t=>{
  const p=await article(t,'single-king-ten',390);
  const track=p.locator('.opening-track');
  const table=p.locator('.example-table');
  await track.locator('[data-bb="55"]').click();
  await p.locator('[data-material=hands]>summary').click();
  const check=async (book,d)=>{
    await p.locator('[data-material=hands] [aria-busy=true]').waitFor({state:'hidden'});
    assert.equal(await track.locator('[data-book][aria-pressed=true]').getAttribute('data-book'),book);
    assert.equal(await track.locator('[data-bb][aria-pressed=true]').getAttribute('data-bb'),String(d));
    assert.equal(await p.locator('.ev-top strong').first().innerText(),'LJ '+d+'bb');
    assert.equal(await p.locator('[data-ev-hand]').inputValue(),'KTs');
    assert.ok((await table.locator('.table-note').innerText()).includes(d+'bb'));
    const path='/study/ladder/LJ/'+d+'/KTs'+(book==='single'?'/single':'');
    assert.equal(await track.locator('a').getAttribute('href'),path);
  };
  await check('single',55);
  await track.locator('[data-book=multi]').click();
  await track.locator('[data-bb="40"]').click();
  await check('multi',40);
  await table.locator('.replay-head select').selectOption('0');
  await check('single',16);
  await track.locator('[data-book=multi]').click();
  await check('multi',40);
  assert.ok(p.url().endsWith('/study/lesson/single-king-ten'));
});

test('a rotation article opens its actual final-table pressure pair',async t=>{
  const p=await article(t,'case-rotation-lojack',390);
  const panel=p.locator('[data-material=pressure]');
  await panel.locator('summary').click();
  await panel.locator('.seat-rotation').waitFor({timeout:6000});
  assert.equal(await panel.locator('[data-link^="/study/pressure/"]').first().getAttribute('data-link'),'/study/pressure/t1053/2/0');
  assert.ok(p.url().endsWith('/study/lesson/case-rotation-lojack'));
});

test('opening a tool starts its menu in parallel, with no prior solver download or repeat between tools',async t=>{
  const page=await article(t,'',390);
  const requests=[];
  page.on('request',request=>{
    const path=new URL(request.url()).pathname;
    if(path.includes('/study/assets/'))requests.push(path.split('/')[3]);
  });
  await page.locator('nav a[href="#tools"]').click();
  await page.locator('.tool-rows').first().waitFor();
  assert.deepEqual(requests,[]);
  const gate=Promise.withResolvers();
  t.after(gate.resolve);
  await page.route('**/study.js',async route=>{
    await gate.promise;
    return route.fallback();
  });
  const menu=page.waitForResponse(/\/study\/assets\/meta\//,{timeout:4000});
  await page.locator('.tool-rows a[href="#ranges"]').click();
  assert.equal((await menu).status(),200);
  assert.equal(await page.locator('.pair-grid').count(),0);
  gate.resolve();
  await page.locator('.ev-hands [data-hand]').first().waitFor({state:'attached'});
  const first=requests.slice();
  assert.equal(first.filter(k=>k==='meta').length,1);
  assert.ok(first.every(k=>['meta','solutions','partition'].includes(k)||k.startsWith('p-equal-')));
  await page.locator('.tool-crumb').click();
  await page.locator('.tool-rows a[href="#ranges"]').click();
  await page.locator('.ev-hands [data-hand]').first().waitFor({state:'attached'});
  assert.deepEqual(requests,first);
});

test('a failed hand slice can be retried without a second research download',async t=>{
  const page=await article(t,'core-rfi',390);
  let attempts=0,programs=0;
  page.on('request',request=>{
    if(new URL(request.url()).pathname==='/study.js')programs++;
  });
  await page.route('**/study/assets/p-open/**',route=>{
    if(++attempts===1)return route.fulfill({status:503,body:'unavailable'});
    return route.fallback();
  });
  const panel=page.locator('[data-material=hands]');
  await panel.locator('summary').click();
  const retry=panel.getByRole('button',{name:'重新載入'});
  await retry.waitFor();
  assert.equal(await page.locator('.reading-title').count(),1);
  await retry.click();
  await panel.locator('.ev-lab').waitFor();
  assert.equal(attempts,2);
  assert.equal(programs,1);
  assert.match(page.url(),/lesson\/core-rfi$/);
});

test('an obsolete section link returns to the course map without reloading the research module in a loop',async t=>{
  const page=await article(t,'',390);
  await page.locator('nav a[href="#tools"]').click();
  await page.locator('.tool-rows a[href="#ranges"]').click();
  await page.locator('[data-ev-hand]').waitFor({state:'attached'});
  const requests=[];
  await page.route('**/study.js',route=>{
    requests.push(route.request().url());
    return route.abort();
  });
  await page.evaluate(()=>{location.hash='missing-section';});
  await page.waitForFunction(()=>document.querySelector('.syllabus')&&!document.querySelector('#reader-wait')&&!location.hash,{},{timeout:4000});
  assert.equal(requests.length,0);
  assert.match(page.url(),/\/study$/);
});

test('all advanced routes and the ICM start fit above the fold, with shareable history and no research download',async t=>{
  const page=await article(t,'',320);
  const downloads=watchDownloads(page);
  await page.locator('nav [href="#advanced"]').click();
  await page.locator('.topic-rows').first().waitFor();
  const link=path=>page.locator('#view a[href="#advanced/'+path+'"]');
  const icm=link('icm');
  assert.equal(await icm.count(),1);
  const visible=async el=>{
    const {x,y,width,height}=await el.boundingBox();
    const size=page.viewportSize();
    assert.ok(x>=0&&x+width<=size.width+1&&y>=0&&y+height<=size.height,await el.innerText());
  };
  for(const width of [1280,768,390,320]){
    await page.setViewportSize({width,height:width===320?640:800});
    for(const key of ['preflop','flop','turn','icm','final','pko','edges'])await visible(link(key));
  }
  await icm.click();
  const start=page.locator('#view [data-read="approach-open-ace"]');
  await start.waitFor();
  await visible(start);
  assert.match(await page.title(),/ICM/);
  const last=page.locator('#view a[href^="/study/approach/"][href*="/152/"]');
  await visible(last);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320);
  await link('decisions-icm-open').click();
  await page.locator('.hub [data-read="approach-even-early-queen"]').waitFor();
  await page.goBack();
  await start.waitFor();
  assert.ok(page.url().endsWith('/study#advanced/icm'));
  await page.goForward();
  await link('icm').click();
  await start.waitFor();
  const returned=link('decisions-icm-open');
  await visible(returned);
  await page.mouse.move(0,0);
  assert.ok(await returned.evaluate(row=>document.activeElement===row&&
    getComputedStyle(row).backgroundColor!==getComputedStyle(row.previousElementSibling).backgroundColor));
  assert.deepEqual(downloads,['/study/topics.json']);
  await page.reload();
  await start.click();
  await page.locator('.lesson-nav [href="#advanced/decisions-icm-rfi"]').click();
  await link('icm').click();
  await start.waitFor();
  assert.ok(downloads.every(path=>path==='/study/topics.json'),downloads);
  await last.click();
  await page.locator('.approach .phase-rail [aria-pressed="true"][data-at="152"]').waitFor();
  assert.equal(await page.locator('.approach .hand-matrix [aria-pressed="true"]').innerText(),'A9o');
  await page.goBack();
  await start.waitFor();
  assert.ok(page.url().endsWith('/study#advanced/icm'));
});

test('the blind battle primer is the last decision of chapter one and returns to the same place',async t=>{
  const page=await article(t,'',320);
  const first=page.locator('.syllabus [data-read="core-bvb-preflop"]');
  await first.click();
  await page.waitForSelector('.reading-title');
  assert.equal(await page.locator('.next-read').getAttribute('data-read'),'core-chip-rfi');
  await page.locator('.lesson-nav a.back').click();
  await page.waitForURL('**/study#chapter/1/bvb-preflop');
  await page.waitForSelector('.syllabus [data-read="core-bvb-preflop"][aria-current="location"]');
  const bounds=await first.boundingBox();
  assert.ok(bounds.y>=0&&bounds.y+bounds.height<=page.viewportSize().height);
  assert.equal(await page.locator('.syllabus [data-read]').count(),7);
  await page.locator('.syllabus [data-read="core-rfi"]').click();
  await page.waitForSelector('.reading-title');
  await page.goBack();
  await first.waitFor();
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320);
  assert.deepEqual(await page.evaluate(()=>performance.getEntriesByType('resource').filter(e=>e.name.endsWith('/study.js'))),[]);
});

test('one opening hand crosses seats and stacks without changing the 13×13 orientation or loading research',async t=>{
  const page=await article(t,'core-rfi',320);
  const map=page.locator('.open-cross');
  assert.equal(await map.count(),1);
  const at=(player,depth)=>map.locator('[data-cross="'+player+','+depth+'"]');
  await at('BTN',20).click();
  assert.match(await map.locator('output').innerText(),/BTN.*20bb.*A9o.*65%.*35%/s);
  assert.equal(await page.locator('.opening-map [data-depth-select]').inputValue(),'20');
  assert.equal(await page.locator('.open-range [aria-pressed=true]').textContent(),'A9o');
  await map.locator('[data-more-depths]').click();
  assert.equal(await map.locator('[data-cross]').count(),21*7);
  await page.locator('.open-range [data-slot=KQs]').click();
  assert.match(await at('BTN',20).getAttribute('aria-label'),/KQs/);
  await at('SB',100).click();
  await page.keyboard.press('ArrowLeft');
  assert.equal(await map.locator('[aria-pressed=true][data-cross]').getAttribute('data-cross'),'BTN,100');
  await page.locator('.opening-map [data-book=single]').click();
  assert.equal(await map.locator('[data-cross]').count(),24*7);
  assert.equal(await at('UTG',17).count(),0);
  await at('UTG',20).click();
  assert.match(await page.locator('.opening-key').innerText(),/Single Size.*UTG.*20bb.*KQs.*2bb/s);
  await at('UTG',200).click();
  assert.match(await page.locator('.opening-key').innerText(),/Single Size.*UTG.*200bb.*KQs/);
  assert.ok(await map.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  assert.ok(!await page.evaluate(()=>performance.getEntriesByType('resource').some(r=>r.name.endsWith('/study.js'))));
});

test('the blind lesson can rotate the hero and replay both 20bb JTo calls in the light reader',async t=>{
  const page=await article(t,'core-bvb-preflop',320);
  const tree=page.locator('.blind-walk');
  assert.equal(await tree.count(),1);
  await tree.locator('[data-blind-depth]').selectOption('20');
  await tree.locator('[data-blind-hand]').selectOption('JTo');
  const pane=i=>tree.locator('.blind-step').nth(i);
  const take=async(i,label)=>pane(i).getByRole('button',{name:new RegExp(label)}).click();
  await take(0,'加到 3bb');
  await take(1,'全下');
  assert.match(await pane(2).locator('header').innerText(),/SB.*JTo/);
  assert.match(await pane(2).locator('footer').innerText(),/0\.72 組/);
  assert.match(await pane(2).locator('.blind-option').filter({hasText:'跟注全下'}).innerText(),/100%.*\+0\.204bb/s);
  await tree.locator('[data-blind-hero]').selectOption('BB');
  await take(0,'limp');
  await take(1,'加到 3bb');
  await take(2,'全下');
  assert.match(await pane(3).locator('header').innerText(),/BB.*JTo/);
  assert.match(await pane(3).locator('footer').innerText(),/0\.432 組/);
  assert.match(await pane(3).locator('.blind-option').filter({hasText:'跟注全下'}).innerText(),/0%.*[−-]0\.800bb/s);
  assert.ok(!await pane(2).innerText().then(s=>s.includes('0.204bb')));
  await tree.locator('[data-blind-depth]').selectOption('2');
  await tree.locator('[data-current-depth="2"]').waitFor();
  assert.equal(await tree.locator('.blind-step').count(),2);
  assert.ok(!await tree.innerText().then(s=>s.includes('limp')));
  assert.ok(await tree.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  assert.ok(!await page.evaluate(()=>performance.getEntriesByType('resource').some(r=>r.name.endsWith('/study.js'))));
});

test('each of the seven chapters lists just its primary decisions with no overlap on narrow screens',async t=>{
  const page=await article(t,'',390);
  for(const width of [390,1360,320,768]){
    await page.setViewportSize({width,height:860});
    for(const [chapter,total] of [[1,7],[2,7],[3,7],['final-table',3],['pko',3],[4,8],[5,4]]){
      await page.locator('[data-chapter="'+chapter+'"]').click();
      await page.waitForSelector('[data-chapter="'+chapter+'"][aria-current]');
      const rows=await page.locator('.decision-list [data-read]').evaluateAll(items=>items.map(el=>{
        const r=el.getBoundingClientRect();
        return {top:r.top,bottom:r.bottom,fits:r.left>=0&&r.right<=innerWidth&&el.scrollWidth<=el.clientWidth+1};
      }));
      assert.equal(rows.length,total);
      assert.ok(rows.every((r,i)=>r.fits&&r.bottom>r.top&&(!i||rows[i-1].bottom<=r.top)),width+'px '+chapter);
    }
  }
});

test('five alternative hands keep their full ranks and suits inside the button on both sides of the river layout breakpoint',async t=>{
  const page=await article(t,'king-check-price',320);
  const hands=page.locator('.rv-holes').last().locator('[data-hole]');
  assert.equal(await hands.count(),5);
  for(const width of [320,390,768,1280]){
    await page.setViewportSize({width,height:850});
    const overflow=await hands.evaluateAll(buttons=>buttons.filter(button=>{
      const frame=button.getBoundingClientRect(),text=document.createRange();
      text.selectNodeContents(button);
      const rect=text.getBoundingClientRect();
      return rect.left<frame.left||rect.right>frame.right||button.scrollWidth>button.clientWidth;
    }).map(button=>button.textContent));
    assert.deepEqual(overflow,[],'Clipped hole cards at '+width+'px');
  }
  await hands.first().click();
  assert.equal(await hands.first().getAttribute('aria-pressed'),'true');
  assert.equal(await page.locator('[data-river-card]').count(),44);
});

test('the turn reader can retake the same river card with a different hole card on a narrow phone',async t=>{
  const p=await article(t,'case-core-turn-barrel-three',320);
  const box=p.locator('.rv-lab');
  const rivers=box.locator('[data-river-card]');
  assert.equal(await rivers.count(),44);
  await box.locator('[data-river-card="8c"]').click();
  const result=box.locator('output');
  assert.match(await result.innerText(),/平分/);
  await box.locator('[data-hole="JcJd"]').click();
  assert.match(await result.innerText(),/同花/);
  assert.equal(await box.locator('[data-river-card="8c"]').getAttribute('aria-pressed'),'true');
  assert.equal(await box.locator('[data-river-card="Jc"]').count(),0);
  await box.locator('[data-river-card="Jh"]').click();
  await box.locator('[data-hole="JdJh"]').click();
  assert.equal(await box.locator('[data-river-card="Jh"]').count(),0);
  assert.equal(await box.locator('[data-river-card][aria-pressed="true"]').count(),1);
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),320);
});

test('the split-pot lesson changes who contests the last chips without losing the original example',async t=>{
  const p=await article(t,'case-core-chip-squeeze',320);
  const box=p.locator('.pots-lab');
  const result=box.locator('output');
  assert.equal(await box.locator('[data-contested]').textContent(),'90bb');
  assert.equal(await result.locator('[data-pot-layer]').count(),2);
  await box.locator('[data-pot-call=BB]').click();
  assert.equal(await box.locator('[data-contested]').textContent(),'125bb');
  assert.equal(await result.locator('[data-pot-layer]').count(),3);
  assert.ok((await result.locator('[data-pot-layer]').last().textContent()).includes('4bb'));
  for(const seat of ['CO','BTN','BB'])await box.locator('[data-pot-call='+seat+']').click();
  assert.ok((await result.innerText()).includes('32bb'));
  assert.equal(await box.locator('[data-contested]').textContent(),'8bb');
  await box.locator('button[data-pot-reset]').click();
  assert.equal(await box.locator('[data-contested]').textContent(),'90bb');
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),320);
});

test('The blind range follows all 169 hands, ignores stale depth requests and retries an unavailable depth',async t=>{
  const page=await article(t,'core-bvb-preflop',320);
  const tree=page.locator('.blind-walk');
  await tree.locator('[data-blind-grid] summary').click();
  const slots=tree.locator('.hand-matrix>*');
  await slots.first().waitFor(); // The native toggle event renders the grid after the click.
  assert.equal(await slots.count(),169);
  await slots.nth(5).click();
  assert.equal(await tree.locator('[data-blind-hand]').inputValue(),'A9s');
  assert.match(await tree.locator('.blind-step header').first().innerText(),/A9s/);
  let release,started;
  const hold=new Promise(r=>release=r),seen=new Promise(r=>started=r);
  await page.route('**/study/blinds/10.json',async r=>{
    started();await hold;
    await r.continue();
  });
  const depth=tree.locator('[data-blind-depth]');
  await depth.selectOption('10');
  await seen;
  await depth.selectOption('17');
  await tree.locator('[data-current-depth="17"]').waitFor();
  const outdated=page.waitForResponse(r=>r.url().endsWith('/study/blinds/10.json'));
  release();
  await (await outdated).finished();
  await page.route('**/study/blinds/25.json',r=>r.fulfill({status:503}),{times:1});
  await depth.selectOption('25');
  const retry=tree.locator('[data-blind-retry]');
  await retry.waitFor();
  assert.equal(await depth.inputValue(),'17');
  assert.ok(await tree.locator('[data-current-depth="17"]').isVisible());
  await retry.click();
  await tree.locator('[data-current-depth="25"]').waitFor();
  assert.equal(await depth.inputValue(),'25');
  assert.equal(await tree.locator('[data-blind-hand]').inputValue(),'A9s');
  assert.ok(await tree.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
});

test('an old blind battle bookmark still opens the selected hand and its full explanation',async t=>{
  const page=await article(t,'',320);
  await page.goto('https://ai-poker-wizard.app/study#chapter/1/bvb-preflop/bvb-limp-back');
  await page.waitForURL('**/study/lesson/core-bvb-limp-back');
  const primary=page.locator('.case-back');
  const path=await primary.getAttribute('href');
  await primary.click();
  await page.waitForURL('**'+path);
  await page.locator('[data-decision-range]').first().waitFor();
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320);
  assert.deepEqual(await page.evaluate(()=>performance.getEntriesByType('resource').filter(e=>e.name.endsWith('/study.js'))),[]);
});

test('a matching example opens its exact range paragraph without a research download',async t=>{
  const p=await article(t,'case-core-rfi',390);
  const link=p.locator('.case-section');
  const path=await link.getAttribute('href');
  await link.click();
  await p.waitForURL('**'+path);
  const part=p.locator(new URL(p.url()).hash);
  const matrix=part.locator('.open-range');
  await matrix.locator('[data-slot="A9o"][aria-pressed="true"]').waitFor();
  assert.equal(await matrix.locator('[data-slot]').count(),169);
  assert.match(await matrix.locator('[data-slot="A9o"]').getAttribute('aria-label'),/棄牌 100%/);
  const y=(await part.boundingBox()).y;
  assert.ok(y>=0&&y<140,y+'px');
  assert.equal(await p.evaluate(()=>performance.getEntriesByType('resource').some(e=>e.name.endsWith('/study.js'))),false);
});

test('jumping through the long flop curriculum keeps a shareable location and an accessible return link',async t=>{
  const p=await article(t,'',320);
  p.setDefaultTimeout(6500);
  await p.goto('https://ai-poker-wizard.app/study#advanced/flop');
  await p.locator('.topic-rows').first().waitFor();
  const menu=p.locator('.hub-jump');
  assert.equal(await menu.count(),1);
  await menu.locator('summary').click();
  const item=menu.locator('nav a').last();
  const section=await item.innerText();
  const url=await item.getAttribute('href');
  await item.click();
  const heading=p.locator('.hub-heading:focus');
  await heading.waitFor();
  assert.equal(await heading.locator('h3').innerText(),section);
  const box=await heading.boundingBox();
  assert.ok(box.y>=0&&box.y<200);
  assert.equal(new URL(p.url()).hash,url);
  await p.reload();
  await heading.waitFor();
  assert.equal(await heading.locator('h3').innerText(),section);
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),320);
  await heading.locator('a').click();
  await p.locator('.hub-jump[open] summary:focus').waitFor();
  assert.ok((await menu.locator('summary').boundingBox()).y<200);
  await menu.locator('nav a').first().click();
  await heading.waitFor();
  assert.ok((await heading.boundingBox()).y<200);
});

test('窄螢幕下逐排比較 LJ 的 66 時，圖說與金額留在圖內',async t=>{
  const page=await article(t,'six-crossing',390);
  const chart=page.locator('figure.chart').filter({has:page.locator('figcaption').filter({hasText:/LJ.*66/})});
  await chart.waitFor();
  for(const width of [390,320,375,414]){
    await page.setViewportSize({width,height:840});
    const clipped=await chart.evaluate(figure=>[figure,figure.querySelector('figcaption')]
      .some(el=>el.scrollWidth>el.clientWidth+1));
    assert.equal(clipped,false,width+'px');
  }
});
