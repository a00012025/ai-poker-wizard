import assert from 'node:assert/strict';
import test,{before,after} from 'node:test';
import {chromium} from 'playwright';
import {library} from './study/catalog.js';
import {figure} from './study/figures.js';
import {css} from './study/style.js';

const charts=id=>{
  const lesson=library.find(l=>l.id===id);
  return lesson.sections.filter(s=>s.chart).map(({chart})=>figure(lesson,chart));
};

let browser;
before(async()=>{browser=await chromium.launch()});
after(()=>browser?.close());

async function render(t,body,width=390){
  const page=await browser.newPage({viewport:{width,height:900},offline:true,javaScriptEnabled:false});
  t.after(()=>page.close());
  await page.setContent('<!doctype html><html lang="zh-Hant"><style>'+css+'</style><main class="wrap">'+body.join('')+'</main></html>');
  return page.locator('figure');
}

// The numeric labels were already correct when both bars filled the track.
const widths=fig=>fig.locator('.track').evaluateAll(tracks=>tracks.map(t=>
  +(t.querySelector('b').getBoundingClientRect().width/t.getBoundingClientRect().width*100).toFixed(2)
));

test('same article, same 0 to 100% scale for 27.51% and 2.21% including a zero and a very small lead',async t=>{
  const figures=await render(t,charts('blind-leads'));
  assert.deepEqual(await widths(figures.nth(0)),[27.51,.26]);
  assert.deepEqual(await widths(figures.nth(1)),[2.21,0]);
  for(const fig of await figures.all()){
    const axis=fig.locator('.bar-scale:visible');
    assert.equal(await axis.count(),1);
    assert.deepEqual(await axis.locator('span').allTextContents(),['0%','50%','100%']);
    const bounds=await axis.boundingBox();
    const next=await fig.locator('.bar-zoom,.chart-note').first().boundingBox();
    assert.ok(bounds.y+bounds.height<=next.y);
  }
});

test('the low-frequency comparison works without script, only changes its own ruler and preserves printed percentages',async t=>{
  const figures=await render(t,charts('blind-leads'),320);
  const low=figures.nth(1);
  const toggle=low.getByRole('checkbox',{name:/放大/});
  assert.equal(await toggle.count(),1);
  const labels=low.locator('.bar-row strong');
  assert.deepEqual(await labels.allTextContents(),['2.21%','0%']);
  await toggle.check();
  assert.deepEqual(await widths(low),[44.2,0]);
  assert.deepEqual(await low.locator('.bar-scale:visible span').allTextContents(),['0%','2.5%','5%']);
  assert.deepEqual(await labels.allTextContents(),['2.21%','0%']);
  assert.equal(await figures.first().getByRole('checkbox').count(),0);
  assert.deepEqual(await widths(figures.first()),[27.51,.26]);
  await toggle.press('Space');
  assert.deepEqual(await widths(low),[2.21,0]);
});

test('a real 129.2%-pot shove can exceed 100%, while mixed signs and EV amounts keep their own baseline',async t=>{
  const other=(unit,a,b)=>figure({},{unit,rows:[['A',a],['B',b]],label:'差距',insight:''});
  const figures=await render(t,[charts('report-sb-three').at(-1),other('bb',-.25,.75),other('%',-15,5),other(' 組',1,2)],1040);
  const shove=figures.first();
  assert.deepEqual(await widths(shove),[27.45,86.13]);
  assert.match(await shove.innerText(),/129\.2%/);
  assert.deepEqual(await shove.locator('.bar-scale:visible span').allTextContents(),['0%','75%','150%']);
  assert.deepEqual(await widths(figures.nth(1)),[25,75]);
  assert.deepEqual(await widths(figures.nth(2)),[75,25]);
  assert.deepEqual(await widths(figures.nth(3)),[50,100]);
  assert.equal(await figures.locator('.bar-scale:visible').count(),1);
});

test('every heatmap explains its own bar maximum, with no color-direction assumption or zero for a missing size',async t=>{
  const positions=charts('position-depth');
  const figs=await render(t,[positions[0],positions[1],charts('bubble-defend')[1]],320);
  for(const [i,peak] of [10.4,12.2,58].entries()){
    const grid=figs.nth(i);
    const caption=await grid.locator('small').innerText();
    assert.ok(caption.includes(peak+'%')&&/色條/.test(caption),caption);
    assert.doesNotMatch(caption,/底色越深/);
    const cell=grid.locator('td[data-value="'+peak+'"]');
    assert.ok(await cell.evaluate(td=>
      Math.abs(parseFloat(getComputedStyle(td,'::after').width)-td.getBoundingClientRect().width)<.1
    ));
    assert.equal(await grid.locator('td[data-empty]').count(),i===0?1:0);
    assert.equal(await grid.evaluate(el=>el.scrollWidth-el.clientWidth),0);
  }
});

test('a different number of decimal digits does not move the zero and 100% ticks on desktop',async t=>{
  const figures=await render(t,charts('blind-leads'),1280);
  const bounds=await figures.locator('.track').evaluateAll(tracks=>tracks.map(el=>{
    const {left,right}=el.getBoundingClientRect();
    return [left,right];
  }));
  for(const pair of bounds)assert.deepEqual(pair,bounds[0]);
});

test('field-size frequency curves show their actual scale and fit nine ticks at 320px',async t=>{
  const figs=await render(t,[charts('late-lj')[0],charts('late-hj')[0],charts('late-flat')[1]],320);
  for(const [i,cap] of [25,50,100].entries()){
    const plot=figs.nth(i).locator('.plot');
    const scale=await plot.locator('.baseline').allTextContents();
    assert.ok(scale.includes(cap+'%'));
    const heights=await plot.locator('.baseline').evaluateAll(labels=>labels.map(el=>el.offsetHeight));
    assert.equal(heights[0],heights[1],cap+'% wraps vertically');
    const {ratio,ticks,inside}=await plot.evaluate(el=>{
      const line=el.querySelector('polyline');
      const y=line.points.getItem(0).y;
      const marks=Array.from(el.querySelectorAll('.baseline'),s=>parseFloat(s.style.top));
      const [top,zero]=marks.sort((a,b)=>a-b);
      const ticks=Array.from(el.querySelectorAll('button span'),s=>s.getBoundingClientRect());
      const card=el.closest('figure').getBoundingClientRect();
      return {ratio:(zero-y)/(zero-top),ticks:ticks.every((x,i)=>!i||ticks[i-1].right<=x.left),
        inside:[...el.querySelectorAll('span')].every(s=>{
          const r=s.getBoundingClientRect();
          return card.left<=r.left&&r.right<=card.right;
        })};
    });
    assert.ok(ticks&&inside);
    assert.ok(Math.abs(ratio*cap-[23.4,28.9,98][i])<.001);
  }
});
