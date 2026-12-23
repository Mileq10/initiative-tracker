import test from 'node:test';
import assert from 'node:assert/strict';
import { blankSession, parseStoreBackup, serializeStore, saveStore } from '../src/lib/storage.ts';
import { putSession, record, template, travel } from '../src/lib/history.ts';

const actor = {id:'g',name:'Goblin',hp:7,maxHp:7,initiative:17,side:'enemy'};
const run = {...blankSession(),encounterId:'run',phase:'fight',round:2,turnId:'g',enemies:[actor],roster:[]};
const initial = {
  campaigns:[{id:'c',name:'K',party:[],sessions:[{id:'s',name:'S',encounters:[template(run,'template')]}]}],
  sessions:{s:blankSession()}
};
const saved = store => store.campaigns[0].sessions[0].encounters;
const roundtrip = store => parseStoreBackup(serializeStore(store));

test('Cofnięcie dobicia, ponowienie i inna decyzja',()=>{
  const ended = record(run,{...run,turnId:null,phase:'ended',enemies:[{...actor,hp:0}]});
  const restored = travel(ended,'undo');
  assert.equal(restored.turnId,'g');
  assert.equal(restored.enemies[0].hp,7);
  assert.equal(travel(restored,'redo').phase,'ended');
  assert.equal(record(restored,{...restored,round:3}).redo.length,0);
});
test('Zapis, łup, kopia o tej samej nazwie i eksport',()=>{
  const ended = record(run,{...run,phase:'ended',enemies:[{...actor,hp:0,loot:{label:'Pochodnia'}}]});
  const store = putSession(putSession(initial,'s',ended),'s',{...run,encounterId:'copy'});
  const imported = roundtrip(store);
  const [copy, original, pattern] = saved(imported);
  assert.equal(copy.snapshot.enemies[0].hp,7);
  assert.equal(original.snapshot.enemies[0].loot.label,'Pochodnia');
  assert.equal(original.snapshot.round,2);
  assert.equal(original.snapshot.events.length,1);
  assert.equal(original.snapshot.undo,undefined);
  assert.equal(pattern.snapshot,undefined);
  assert.equal(saved(roundtrip(imported)).length,3);
});
test('Migracja zachowuje szablon i aktywną sesję osobno',()=>{
  const legacy = {...initial,sessions:{s:{...run,encounterId:'template'}}};
  const store = roundtrip(legacy);
  assert.equal(saved(store).length,2);
  assert.notEqual(store.sessions.s.encounterId,'template');
  assert.equal(store.sessions.s.turnId,'g');
  assert.equal(saved(store)[1].snapshot,undefined);
});
test('Odrzucenie uszkodzonej kopii i sygnalizacja braku miejsca',()=>{
  for (const input of ['{','{}','{"campaigns":[{}]}',JSON.stringify({...initial,sessions:{s:{...run,enemies:[{}]}}})])
    assert.throws(()=>parseStoreBackup(input));
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{setItem(){throw Error('quota')}}});
  assert.throws(()=>saveStore(initial),/quota/);
});

test('Plik generowany przez eksport można wczytać w pustym magazynie',async t=>{
  const {downloadStore, loadStore} = await import('../src/lib/storage.ts');
  const source = putSession(initial,'s',run);
  let file;
  t.mock.method(URL,'createObjectURL',blob=>{ file=blob; return 'blob:sample'; });
  const link = {click() {}};
  globalThis.document = {createElement:()=>link};
  t.after(()=>delete globalThis.document);
  downloadStore(source);
  assert.match(link.download,/\.json$/);
  const target = new Map();
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    setItem:(key,value)=>target.set(key,value), getItem:key=>target.get(key) ?? null,
  }});
  saveStore(parseStoreBackup(await file.text()));
  assert.equal(loadStore().sessions.s.turnId,'g');
  const previous = loadStore();
  assert.throws(()=>saveStore(parseStoreBackup('{')));
  assert.deepEqual(loadStore(),previous);
});
