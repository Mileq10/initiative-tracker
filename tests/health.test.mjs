import test from 'node:test';
import assert from 'node:assert/strict';
import {changeHealth} from '../src/lib/health.ts';
import {record,travel} from '../src/lib/history.ts';
const battle={phase:'fight',turnId:'a',turnsStarted:true,tempHp:{a:5},enemies:['a','b','c'].map(id=>({id,side:'enemy',hp:40,maxHp:40}))};
test('Obrażenia grupowe 28/14/0 i jedno cofnięcie',()=>{
  const after=record(battle,changeHealth(battle,[{id:'a',damage:28},{id:'b',damage:14},{id:'c',damage:0}]));
  assert.deepEqual(after.enemies.map(a=>a.hp),[17,26,40]);
  assert.equal(after.tempHp.a,0);
  const back=travel(after,'undo');
  assert.equal(back.tempHp.a,5);
  assert.deepEqual(back.enemies,battle.enemies);
});
test('Tymczasowe PW przejmują cios, leczenie zeruje rzuty gracza',()=>{
  const state={...battle,roster:[{id:'m',hp:0,maxHp:20}],saves:{'player-m':{success:2,failure:1}}};
  const next=changeHealth(state,[{id:'a',damage:3},{id:'player-m',hp:30}]);
  assert.equal(next.enemies[0].hp,40);
  assert.equal(next.tempHp.a,2);
  assert.equal(next.roster[0].hp,20);
  assert.deepEqual(next.saves,{});
});
test('Przywrócenie ostatniego wroga wznawia walkę',()=>{
  const end=changeHealth(battle,battle.enemies.map(a=>({id:a.id,damage:100})));
  assert.equal(end.phase,'ended');
  assert.equal(changeHealth(end,[{id:'b',hp:1}]).turnId,'b');
});
