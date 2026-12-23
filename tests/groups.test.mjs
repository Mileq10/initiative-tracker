import test from 'node:test';
import assert from 'node:assert/strict';
import {rollBatch,nextName,matches} from '../src/lib/bestiary.ts';
import {buildOrder} from '../src/lib/combat.ts';
test('Grupa sześciu, remis, usunięcie i ponowne dodanie',()=>{
  let actors=[];
  for(let i=0;i<6;i++) actors.push({name:nextName("Goblin",actors),id:String(i),groupId:'g',initiative:null,initBonus:2});
  let rolls=0;
  actors=rollBatch(actors,false,()=>++rolls);
  assert.equal(rolls,1);
  assert.ok(actors.every(a=>a.initiative===3));
  assert.equal(buildOrder(actors,[],{},['1','0'])[0].name,"Goblin 2");
  actors.splice(2,1);
  assert.equal(nextName("Goblin",actors),"Goblin 7");
  assert.equal(rollBatch([{...actors[0],initiative:17}])[0].initiative,17);
});
test('PL, EN i wyszukiwanie bez znaków diakrytycznych',()=>{
  for(const query of ['pajak','pająk','spider','bestia','beast']) assert.ok(matches({name:'Giant Spider',type:'beast'},query));
});

test('Różne grupy mają niezależne wyniki, a ręczny wynik pozostaje bez zmian',()=>{
  const actors=['a','a','b','b',undefined,undefined].map(groupId=>({groupId,initiative:null,initBonus:1}));
  let roll=0;
  const list=rollBatch([...actors,{initiative:0,initBonus:1}],false,()=>++roll);
  assert.deepEqual(list.map(c=>c.initiative),[2,2,3,3,4,5,0]);
});
