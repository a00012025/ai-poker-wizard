import test from 'node:test';
import assert from 'node:assert/strict';
import {viewTarget} from './telegram_targets.ts';
import {sourceMenu} from './telegram_sources.ts';

const buttons=menu=>menu.reply_markup.inline_keyboard.flat();
const online=hand_id=>({hand_id,source:'online'});
const drill={kind:'drill',spot_leaf:'BB_vsOpen_LP',spot_category:'vsOpen',depth_scope:'short'};

test('mixed sources keep ranked order, missing counts and both page coordinates',()=>{
  const ids=Array.from({length:21},(_,i)=>'online-'+(21-i));
  const live=Array.from({length:8},(_,i)=>({
    hand_id:'live:2026-07-14:abc'+i,source:'live',position:'BB',hero_hand:'AsKd',
    played_at:i?null:'2026-07-13T17:01:00+00:00',ev_loss_bb:1.25,
  }));
  const data={...drill,sources:[live[0],...ids.map(online),{source:'missing',hand_id:'lost'},...live.slice(1)]};
  const first=sourceMenu(viewTarget('qsrc:123:0:4'),data);
  assert.equal(first.parse_mode,'HTML');
  assert.equal(first.disable_web_page_preview,true);
  assert.match(first.text,/BB vs LP Open \(≤25bb\)/);
  assert.match(first.text,/線上 21 手、線下 8 手、缺資料 1 手/);
  const rows=buttons(first);
  assert.match(rows[0].text,/1–20 \/ 21/);
  assert.match(rows[1].text,/21–21 \/ 21/);
  assert.deepEqual(rows.filter(b=>b.url).flatMap(b=>{
    const url=new URL(b.url);
    assert.equal(url.origin+url.pathname,'https://app.gtowizard.com/analyze/v4/hands/table');
    assert.equal(url.searchParams.get('preselectGamemode'),'TOURNAMENT');
    assert.equal(url.searchParams.has('ordering'),false);
    return JSON.parse(url.searchParams.get('filters')).hand_id__in;
  }),ids);
  assert.match(rows[2].text,/7\/14 BB AsKd · 損失 1\.2bb/);
  assert.equal(rows[2].callback_data,'qraw:123:0:4:live:2026-07-14:abc0');
  assert.deepEqual(rows.slice(8).map(b=>b.callback_data),['qsrc:123:1:4','qdet:123:4']);
  const last=sourceMenu(viewTarget('qsrc:123:99:4'),data);
  assert.match(last.text,/第 2\/2 頁/);
  assert.deepEqual(buttons(last).map(b=>b.callback_data),[
    'qraw:123:1:4:live:2026-07-14:abc6','qraw:123:1:4:live:2026-07-14:abc7',
    'qsrc:123:0:4','qdet:123:4',
  ]);
});

test('review-only cards use exact filters and default to the first queue page',()=>{
  const data={kind:'review',label:'<KK> & AA',sources:[online('review-only')]};
  const card=sourceMenu(viewTarget('qsrc:9007199254740993'),data);
  assert.match(card.text,/&lt;KK&gt; &amp; AA/);
  assert.match(buttons(card)[0].text,/（1）/);
  assert.equal(buttons(card).at(-1).callback_data,'qpg:0');
  assert.equal(sourceMenu(viewTarget('qsrc:1'),null),null);
  assert.equal(viewTarget('qraw:1:0:0:live'),null);
  assert.deepEqual(buttons(sourceMenu(viewTarget('qsrc:9007199254740993:0'),{...drill,sources:[]}))
    .map(b=>b.callback_data),['qdet:9007199254740993:0']);
});

test('one full page of exact UUID links stays under the Telegram markup limit',()=>{
  const sources=Array.from({length:160},(_,i)=>online(String(i).padStart(8,'0')+'-1234-1234-1234-123456789012'));
  const card=sourceMenu(viewTarget('qsrc:1'),{...drill,sources});
  assert.equal(buttons(card).filter(b=>b.url).length,8);
  assert.ok(Buffer.byteLength(JSON.stringify(card.reply_markup))<10000);
});
