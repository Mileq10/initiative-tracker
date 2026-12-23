import test from 'node:test';
import assert from 'node:assert/strict';
import {rollLoot,lootQuality,settlement,distribute,hoardSlot} from '../src/lib/loot.ts';
import {record,travel} from '../src/lib/history.ts';
const enemy={side:'enemy',id:'g',name:'Goblin',hp:0,xp:50};
const enemies=[enemy,{...enemy,id:'n',side:'npc'},{...enemy,id:'l',hp:1}];
test('Progi 9, 10, 14 i 15 oraz losowanie bez testu',()=>{
  assert.deepEqual([9,10,14,15].map(lootQuality),['weak','normal','normal','good']);
  assert.notEqual(rollLoot('1/4',null,()=>0).label,rollLoot('1/4',null,()=>0.99).label);
});
test('Tylko pokonani wrogowie dają PD i otrzymują łup',()=>{
  assert.deepEqual(settlement({enemies}),{defeated:[enemy],surviving:[enemies[2]],xp:50});
  assert.deepEqual(distribute(enemies,false,()=>({label:'Mapa'})).map(a=>a.loot?.label),['Mapa',undefined,undefined]);
});
test('Zbiorczy przerzut respektuje blokady, pominięcia i jedno cofnięcie',()=>{
  const before={phase:'ended',enemies:[{...enemy,loot:{locked:true,label:'Klucz'}},{...enemy,id:'b',skipped:true},{...enemy,id:'c',loot:{label:'Stary'}},{...enemy,id:'d'}]};
  const next=distribute(before.enemies,true,()=>({label:'Nowy'}));
  assert.deepEqual(next.map(a=>a.loot?.label),['Klucz',undefined,'Nowy','Nowy']);
  assert.deepEqual(travel(record(before,{...before,enemies:next}),'undo').enemies,before.enemies);
  assert.equal(distribute(before.enemies,false,()=>({label:'Inny'}))[2].loot.label,'Stary');
});
test('Skarbiec skaluje monety według SW',()=>{
  assert.ok(hoardSlot(0,'15',()=>0).quantity>hoardSlot(0,'1',()=>0).quantity);
});
