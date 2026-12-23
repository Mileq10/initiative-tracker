import test from 'node:test';
import assert from 'node:assert/strict';
import { buildOrder, combatOrders, nextTurnId, prevTurnId } from '../src/lib/combat.ts';

const party = [{ id: 'm', name: 'Mira', hp: 20, maxHp:20, initBonus: 2 }];
const enemies = [17, 11].map((initiative, i) => ({ id: 'g'+i, initiative, name:'Goblin '+(i+1), maxHp:7, hp: 7, side: 'enemy' }));
const combat = buildOrder(enemies, party, {m:19});
for (const [index, next, prev] of [[0,'g0','g1'], [1,'g1','player-m'], [2,'player-m','g0']]) {
  test('Pokonany na pozycji ' + (index+1), () => {
    const list = combat.map((c,i) => i === index ? {...c,hp:0} : c);
    const id = list[index].id;
    const {initiative, order:displayed} = combatOrders(list);
    assert.equal(displayed.at(-1).id, id);
    assert.deepEqual(nextTurnId(initiative,id), {turnId:next,wrapped:index===2});
    assert.deepEqual(prevTurnId(initiative,id), {turnId:prev,wrapped:index===0});
  });
}
test('NPC, granica rundy, powrót do walki i pusty skład', () => {
  const npc = {...enemies[1],side:'npc'};
  const list = [combat[0],{...enemies[0],hp:0},npc];
  assert.deepEqual(nextTurnId(list,npc.id),{turnId:'player-m',wrapped:true});
  assert.deepEqual(prevTurnId(list,'player-m'),{turnId:npc.id,wrapped:true});
  assert.equal(nextTurnId(list,'player-m').turnId,npc.id);
  assert.equal(nextTurnId(combat,'player-m').turnId,'g0');
  assert.equal(nextTurnId([],null).turnId,null);
});
test('Kolejka po wznowieniu z katalogu i łup po ponownym otwarciu',async()=>{
  const {blankSession,serializeStore,parseStoreBackup}=await import('../src/lib/storage.ts');
  const {putSession,record,travel}=await import('../src/lib/history.ts');
  const initial={campaigns:[{id:'c',name:'K',party,sessions:[{id:'s',name:'S',encounters:[]}]}],sessions:{}};
  const before={...blankSession(),roster:party,joined:{m:19},encounterId:'run',phase:'fight',turnId:'g0',turnsStarted:true,enemies};
  const damaged=record(before,{...before,enemies:[{...enemies[0],hp:0},enemies[1]]});
  const reopen=store=>parseStoreBackup(serializeStore(store)).campaigns[0].sessions[0].encounters[0].snapshot;
  const live=reopen(putSession(initial,'s',damaged));
  const {initiative}=combatOrders(buildOrder(live.enemies,live.roster,live.joined));
  assert.deepEqual(nextTurnId(initiative,live.turnId),{turnId:'g1',wrapped:false});
  assert.deepEqual(nextTurnId(initiative,'g1'),{turnId:'player-m',wrapped:true});
  const finalTurn={...live,round:2,turnId:'player-m'};
  const ended=record(finalTurn,{...finalTurn,phase:'ended',turnId:null,enemies:live.enemies.map(e=>({...e,hp:0}))});
  const result=travel(travel(ended,'undo'),'redo');
  const loot={...result,enemies:result.enemies.map(e=>({...e,loot:{label:'Pochodnia'}}))};
  const saved=reopen(putSession(initial,'s',loot));
  assert.equal(saved.enemies[0].loot.label,'Pochodnia');
  assert.equal(saved.round,2);
});
