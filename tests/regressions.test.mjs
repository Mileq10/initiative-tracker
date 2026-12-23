import test from 'node:test';
import assert from 'node:assert/strict';
import {reinforce} from '../src/lib/encounters.ts';
import {travel,record} from '../src/lib/history.ts';
import {distribute,groupTest,lootQuality,rollHoard} from '../src/lib/loot.ts';

const actor={side:'enemy',id:'g',name:'Goblin',hp:0,maxHp:7,initiative:15};
const state={phase:'fight',turnId:'g',round:1,turnsStarted:true,waves:true,
  enemies:[actor],roster:[{id:'m',name:'Mira',hp:20,maxHp:20}],joined:{m:19}};
test('A4. Fala rozpatruje koniec i początek tury, okresowe działanie i rzut tylko raz',()=>{
  const base={name:'Zatrucie',remaining:1,target:'player-m',anchor:'g',timing:'end',mode:'duration'};
  const before={...state,effects:[
    {...base,id:'a'},{...base,id:'b',anchor:'player-m',timing:'start'},
    {...base,id:'c',mode:'save'},{...base,id:'d',mode:'periodic'},
    {...base,id:'e',remaining:3},{...base,id:'f',timing:'manual'}]};
  const next=record(before,reinforce(before,[{...actor,id:'w',hp:7}]));
  assert.equal(next.turnId,'player-m');
  assert.equal(next.round,2);
  assert.deepEqual(next.effects.map(e=>e.id),['c','d','e','f']);
  assert.equal(next.effects[2].remaining,2);
  assert.equal(next.reminders.length,4);
  assert.deepEqual(next.reminders.slice(2).map(r=>r.effectId),['c','d']);
  const undone=travel(next,'undo');
  assert.deepEqual(undone.effects,before.effects);
  assert.deepEqual(travel(undone,'redo').effects,next.effects);
  assert.deepEqual(reinforce(next,[{...actor,id:'x',hp:1}]).effects,next.effects);
});

test('A5. Przeszukiwanie grupowe używa 15, 14 i 20, a dla pustego pola losuje bez testu',()=>{
  const scores={g:'15',b:'14',c:'20',d:''};
  const actors=Object.keys(scores).map(id=>({...actor,id}));
  const values=distribute(actors,false,a=>{
    const {score,ability}=groupTest(a,scores,'Tropienie');
    return {quality:lootQuality(score),dexterity:score,test:ability};
  });
  assert.deepEqual(values.map(a=>a.loot.quality),['good','normal','good','weak']);
  assert.deepEqual(groupTest(values[0],{g:'1'},'Inny'),{score:15,ability:'Tropienie'});
  assert.equal(values[3].loot.dexterity,null);
  assert.equal(groupTest(actor,scores).score,null);
  assert.equal(groupTest(actor,scores,''),null);
  assert.equal(groupTest(actor,{g:'3.5'},'Test'),null);
  assert.equal(groupTest(actor,{g:'0'},'Test').score,0);
});

test('A6. Skarbiec używa wspólnego SW przy każdym przerzucie, a cofnięcie odtwarza SW',()=>{
  const before={...state,phase:'ended',...rollHoard([],'0.25',undefined,()=>0)};
  before.hoard[1].locked=true;
  const single=record(before,{...before,...rollHoard(before.hoard,'15',0,()=>0)});
  assert.equal(single.hoard[0].quantity,160);
  assert.equal(single.hoardCr,'15');
  assert.equal(single.hoard[2],before.hoard[2]);
  const all=rollHoard(before.hoard,'15',undefined,()=>0);
  assert.deepEqual(all.hoard[0],single.hoard[0]);
  assert.equal(all.hoard[1],before.hoard[1]);
  const undone=travel(single,'undo');
  assert.equal(undone.hoardCr,'0.25');
  assert.equal(travel(undone,'redo').hoardCr,'15');
  for(const cr of ['','-1','31','xyz']) assert.throws(()=>rollHoard(single.hoard,cr,0));
});
