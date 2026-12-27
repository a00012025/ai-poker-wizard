import test from 'node:test';
import assert from 'node:assert/strict';
import {callAudit} from './study/content/all-in-arithmetic.js';
import nodes from './study/data.js';
import {suitDecisions} from './study/suit-decisions.js';
import decisions from './study/suit-decisions.json' with {type:'json'};

const qd='srp35-lj-bb-9h7h3d-X-vs-R1p95-C-Qd-X-vs-R8p15';
const lj='srp35-lj-bb-7h5d4c-vs-R1p95-vs-R7p35-vs-RAI';
const other='srp35-hj-co-QhTd4h-vs-R3p8-vs-RAI';

test('an all-in audit keeps the chips shown on the table separate from the amounts implied by EV',()=>{
  for(const [id,final,due] of [[qd+'-vs-RAI',71.5,22.7],[lj,71.5,25.45],[other,72.5,29]]){
    const audit=callAudit(id);
    assert.deepEqual(audit.shown,{due,final});
    assert.deepEqual(audit.implied,{due:+(due+.1).toFixed(2),final:final+.2});
    assert.equal(audit.rows.length,suitDecisions(id).length);
    assert.ok(audit.rows.every(r=>Math.abs(r.replayed-r.reported)<.00003),id);
    assert.equal(nodes[id].pot,final-due);
  }
  const single=callAudit(lj).rows.find(r=>r.combo==='Kd8d');
  assert.equal(single.reported,-.00288);
  assert.ok(single.shown>.025&&single.shown<.026);
  const king=callAudit(qd+'-vs-RAI').rows.find(r=>r.combo==='KdJd');
  assert.equal(king.reported,1.90936);
  assert.ok(Math.abs(king.equity-.3446213)<1e-7);
});

test('the same depth in a 4bet pot needs no adjustment, and a nonterminal bet cannot use this inference',()=>{
  const id='f35-sb-bb-JhTh8d-vs-RAI';
  const audit=callAudit(id);
  assert.deepEqual(audit.shown,{due:20,final:71});
  assert.deepEqual(audit.implied,audit.shown);
  assert.throws(()=>callAudit(qd),/all-in/);
});

test('every heads-up all-in has a consistent price across all holdings, including borderline calls',()=>{
  for(const id of Object.keys(decisions)){
    const n=nodes[id];
    if(!n.board||n.mode!=='ChipEV'||!n.actions.some(a=>a.code==='C'&&a.jam))continue;
    const {shown,implied,rows}=callAudit(id);
    const observed=/^srp35-(?:(?:lj|hj)-bb-(?:9h7h3d|7h5d4c)|hj-co-QhTd4h)-/.test(id);
    const due=observed?shown.due+.1:shown.due;
    const final=observed?shown.final+.2:shown.final;
    assert.deepEqual(implied,{due:+due.toFixed(2),final:+final.toFixed(2)},id);
    for(const row of rows){
      const delta=final*row.equity-due-row.reported;
      // The returned equity and EVs have independent numerical noise.
      // AsAc on QhJh2d in the 40bb 4bet pot differs by 0.000052754bb.
      assert.ok(Math.abs(delta)<.00006,id+' '+row.combo+' '+delta);
    }
  }
});
