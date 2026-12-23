import test from 'node:test';
import assert from 'node:assert/strict';
import {blankSession,loadStore,saveStore,parseStoreBackup,serializeStore,StoreConflict} from '../src/lib/storage.ts';
import {putSession} from '../src/lib/history.ts';

const actor={id:'a',side:'enemy',hp:7,maxHp:7,name:'Goblin',initiative:15,xp:50};
const state={...blankSession(),turnId:'a',encounterId:'run',enemies:[actor],roster:[{id:'p',name:'Mira',hp:9,maxHp:9,initBonus:3}],joined:{p:19},phase:'fight',turnsStarted:true};
const original=putSession({campaigns:[{id:'c',name:'C',party:[],sessions:[{id:'s',name:'S',encounters:[]}]}],sessions:{}},'s',state);
function storage(t,raw){
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=>raw,setItem:(_,text)=>{raw=text}}});
  t.after(()=>delete globalThis.localStorage);
  return ()=>raw;
}

test('A1. Starsza karta nie nadpisuje nowszej wersji magazynu',t=>{
  const current=storage(t,null);
  const old=saveStore(original,null);
  const newer=putSession(original,'s',{...state,enemies:[{...actor,hp:6}]});
  const checkpoint=saveStore(newer,old);
  assert.throws(()=>saveStore(original,old),StoreConflict);
  assert.equal(current(),checkpoint);
  assert.equal(loadStore().sessions.s.enemies[0].hp,6);
});

test('A2. Błędne dane blokują inicjalizację i zostają nietknięte',t=>{
  const broken='{"campaigns":[{"name":"Kampania testowa"';
  const current=storage(t,broken);
  for(const raw of [broken,'','{}','null','{"campaigns":[]}']) assert.throws(()=>loadStore(raw));
  assert.throws(()=>saveStore(loadStore()));
  assert.equal(current(),broken);
  saveStore(original,broken);
  assert.equal(loadStore().sessions.s.turnId,'a');
});

test('A3. Walidacja działa dla sesji bieżącej i historycznej przed nadpisaniem kampanii',t=>{
  const valid=serializeStore(original);
  const current=storage(t,valid);
  for(const archived of [false,true]) for(const patch of [
    {joined:null},{joined:[]},{joined:{p:'x'}},{joined:{unknown:4}},{round:-3},{round:0},
    {turnId:'missing'},{enemies:[actor,actor]},{roster:[{...state.roster[0],hp:-10}]},
    {enemies:[{...actor,hp:8}]},{roster:null},{enemies:[{...actor,initiative:null}]}
  ]){
    const wrapper=JSON.parse(valid);
    const live=archived ? wrapper.store.campaigns[0].sessions[0].encounters[0].snapshot : wrapper.store.sessions.s;
    Object.assign(live,patch);
    assert.throws(()=>saveStore(parseStoreBackup(JSON.stringify(wrapper))));
    assert.equal(current(),valid);
  }
  assert.equal(loadStore().sessions.s.joined.p,19);
});
