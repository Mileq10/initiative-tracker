import test from 'node:test';
import assert from 'node:assert/strict';
import {moveTurn,addEffect,removeEffect} from '../src/lib/effects.ts';
import {changeHealth} from '../src/lib/health.ts';
import {record,travel,putSession} from '../src/lib/history.ts';
import {serializeStore,parseStoreBackup,blankSession} from '../src/lib/storage.ts';
const order=['m','g'].map(id=>({id,name:id,side:'enemy',hp:17,maxHp:20}));
const effect={note:'',target:'g',source:'m',anchor:'m',name:'Zatrucie',timing:'end',mode:'duration',remaining:2,id:'e'};
const start={...blankSession(),turnId:'m',phase:'fight',turnsStarted:true,enemies:order,roster:[],encounterId:'run'};
const advance=s=>moveTurn(s,order,1);
test('Wygaśnięcie na końcu tury źródła po zapisie, powrocie i ponowieniu',()=>{
  let state=advance(addEffect(start,effect));
  assert.equal(state.effects[0].remaining,1);
  state=advance(moveTurn(state,order,-1));
  assert.equal(state.effects[0].remaining,1);
  const store=putSession({campaigns:[{id:'c',name:'C',party:[],sessions:[{id:'s',name:'S',encounters:[]}]}],sessions:{}},'s',state);
  const live=parseStoreBackup(serializeStore(store)).campaigns[0].sessions[0].encounters[0].snapshot;
  const before=advance(live);
  const end=record(before,advance(before));
  assert.equal(end.effects.length,0);
  const undo=travel(end,'undo');
  assert.equal(undo.effects[0].remaining,1);
  assert.equal(travel(undo,'redo').reminders.length,1);
});
test('Koncentracja reaguje na pojedynczy cios także przy tarczy, pomija zerowe obrażenia',()=>{
  const state=addEffect({...start,tempHp:{g:10}},{...effect,name:'Koncentracja',timing:'manual'});
  const next=changeHealth(state,[{id:'g',damage:7}]);
  assert.equal(next.reminders.length,1);
  assert.equal(changeHealth(next,[{id:'g',damage:0}]).reminders.length,1);
  assert.deepEqual(removeEffect(next,'e').reminders,[]);
});
test('Początek tury, okresowy efekt i rzut obronny czekają na MG',()=>{
  for(const mode of ['save','periodic']) {
    const state=advance(addEffect(start,{...effect,timing:'start',anchor:'g',mode}));
    assert.equal(state.reminders.length,1);
    assert.equal(advance(advance(state)).reminders.length,1);
    assert.equal(advance(advance({...state,reminders:[]})).reminders.length,1);
  }
});

test('Kopia przenosi efekty, przypomnienia, osłony, rzuty i preferencje do osobnego magazynu',()=>{
  const roster=[{id:'p',name:'Mira',hp:0,maxHp:20}];
  const live=changeHealth(addEffect({...start,roster,joined:{p:19},deathSaves:true,
    saves:{'player-p':{success:2,failure:1}},tempHp:{g:8},tieOrder:['m','g']},
    {...effect,name:'Koncentracja',timing:'manual'}),[{id:'g',damage:3}]);
  const source=putSession({campaigns:[{id:'c',name:'C',party:roster,sessions:[{id:'s',name:'S',encounters:[]}]}],
    sessions:{},favorites:['mage'],recent:['wolf'],autoSheet:true},'s',live);
  const target=parseStoreBackup(serializeStore(source));
  assert.deepEqual(target.favorites,['mage']);
  assert.deepEqual(target.recent,['wolf']);
  assert.equal(target.autoSheet,true);
  for(const entry of [target.sessions.s,target.campaigns[0].sessions[0].encounters[0].snapshot]) {
    assert.equal(entry.effects[0].name,'Koncentracja');
    assert.equal(entry.reminders.length,1);
    assert.equal(entry.tempHp.g,5);
    assert.equal(entry.saves['player-p'].success,2);
    assert.deepEqual(entry.tieOrder,['m','g']);
  }
  for(const invalid of [{effects:{}},{reminders:[null]},{tempHp:{g:-1}},{saves:{p:{success:9}}},{tieOrder:'m'}]) {
    const broken={...source,sessions:{s:{...live,...invalid}}};
    assert.throws(()=>parseStoreBackup(serializeStore(broken)));
  }
});
