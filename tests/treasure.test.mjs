import test from 'node:test';
import assert from 'node:assert/strict';
import {treasure, standardRules, validEntry, parseEntry} from '../src/lib/treasure.ts';
import {totals, playerList, distribute, rollLoot, hoardSlot} from '../src/lib/loot.ts';
import {blankSession, serializeStore, parseStoreBackup} from '../src/lib/storage.ts';
import {putSession} from '../src/lib/history.ts';

const goblin={side:'enemy',id:'g',name:'Goblin',monsterId:'goblin',hp:0,maxHp:7,xp:50,crLabel:'1/4',initiative:17};
const wolf={...goblin,id:'w',name:'Wilk',monsterId:'wolf'};
const custom={...goblin,id:'x',name:'Cień',monsterId:undefined,crLabel:undefined};
const high=()=>0.9;
const enemies=distribute([goblin,wolf,custom,{...goblin,id:'a',side:'npc'},{...goblin,id:'l',hp:1}],false,
  actor=>treasure(actor,undefined,null,standardRules,high));

test('Goblin, wilk i własny wróg mają różne pule. Sojusznik i żywy wróg bez nagród',()=>{
  assert.deepEqual(enemies.map(a=>a.loot?.label),['sm','Wilczy kieł',rollLoot(undefined,null,high).label,undefined,undefined]);
  assert.equal(treasure(custom,{type:'dragon'},15,standardRules,high).label,'Rubin ze smoczego skarbca');
});
test('Profil, SW i losowanie bez testu wpływają na wynik',()=>{
  const draw=(profile,random=high,actor=goblin)=>treasure(actor,undefined,null,{profile,tables:[]},random);
  assert.equal(draw('poor',()=>0.3).kind,'empty');
  assert.equal(draw('magic',()=>0.3).label,'Magiczny pył');
  assert.equal(draw('generous').quantity,6);
  assert.ok(draw('standard',high,{...goblin,crLabel:'12'}).quantity>draw('standard').quantity);
  assert.notEqual(draw('standard',()=>0.3).label,draw('standard').label);
});
test('Tabela typu i jakości wygrywa z ogólną, wynik pusty jest dozwolony',()=>{
  const tables=[{scope:'all',quality:'any',entries:['11 sz']},{scope:'beast',quality:'any',entries:['-']},
    {scope:'beast',quality:'good',entries:['Kieł','2 × Perła']}];
  const draw=(score,type)=>treasure(wolf,{type},score,{profile:'poor',tables},high);
  assert.equal(draw(null,'beast').kind,'empty');
  assert.equal(draw(10,'undead').quantity,11);
  assert.equal(draw(15,'beast').label,'Perła');
  assert.equal(draw(15,'beast').quantity,2);
  for(const entry of ['0 sz','0 × Perła','1000001 ss',' ']) assert.equal(validEntry(entry),false);
});
const session={...blankSession(),phase:'ended',encounterId:'run',roster:[],shares:4,
  enemies:enemies.map((a,i)=>i===0?{...a,loot:{...a.loot,locked:true}}:i===2?{...a,skipped:true,loot:undefined}:a),
  rewards:[{...parseEntry('2 × wilczy kieł'),detail:'Tajna wskazówka'},parseEntry('11 ss'),parseEntry('-'),{label:'2 szt. złota'}]};
test('Podział bez wymiany walut, łączenie przedmiotów i prywatność MG',()=>{
  const {money,items}=totals(session);
  assert.deepEqual(money,[{coin:'sm',amount:3,each:0,remainder:3},{coin:'ss',amount:11,each:2,remainder:3},{coin:'sz',amount:2,each:0,remainder:2}]);
  assert.deepEqual(items,[{name:'Wilczy kieł',count:3}]);
  assert.match(playerList(session),/3 × Wilczy kieł/);
  assert.doesNotMatch(playerList(session),/Tajna|Nic wartościowego|Goblin/);
});
test('Historia po zmianie tabel i imporcie przechowuje kompletny wynik',()=>{
  const result={...session,hoard:[0,1,2].map(i=>hoardSlot(i,'4',high)),hoardCr:'4'};
  const store=putSession({campaigns:[{id:'c',name:'C',party:[],sessions:[{id:'s',name:'S',encounters:[]}]}],sessions:{}},'s',result);
  const rules={profile:'generous',tables:[{scope:'all',quality:'any',entries:['99 sz']}]};
  store.campaigns[0].lootRules=rules;
  const campaign=parseStoreBackup(serializeStore(store)).campaigns[0];
  const saved=campaign.sessions[0].encounters[0].snapshot;
  assert.deepEqual(campaign.lootRules,rules);
  assert.equal(playerList(saved),playerList(result));
  assert.deepEqual(saved.rewards,result.rewards);
  assert.deepEqual(saved.hoard,result.hoard);
  assert.equal(saved.enemies[0].loot.locked,true);
  assert.equal(saved.enemies[2].skipped,true);
  rules.tables[0].entries=['0 sz'];
  assert.throws(()=>parseStoreBackup(serializeStore(store)));
  rules.tables=[];
  store.sessions.s.shares=0;
  assert.throws(()=>parseStoreBackup(serializeStore(store)));
});
