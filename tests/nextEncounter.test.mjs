import test from 'node:test';
import assert from 'node:assert/strict';
import {blankSession,serializeStore,parseStoreBackup} from '../src/lib/storage.ts';
import {template,putSession,record} from '../src/lib/history.ts';
import {carryOptions,preparedEncounters,nextEncounter} from '../src/lib/nextEncounter.ts';
import {settlement} from '../src/lib/loot.ts';
import {hasDraft} from '../src/lib/folders.ts';
import {resolveTurnEffects} from '../src/lib/turnEffects.ts';

const mira={id:"m",name:"Mira",hp:12,maxHp:45};
const enemy={id:"g",name:"Goblin",hp:0,maxHp:7,side:"enemy",initiative:12,xp:50,loot:{label:"Klucz"}};
const effect={id:"a",target:"player-m",anchor:"player-m",source:"player-m",name:"Zatrucie",note:"",timing:"end",mode:"duration",remaining:2,lastRound:4};
const ended={...blankSession(),phase:"ended",encounterId:"old",turnsStarted:true,played:true,round:4,
  roster:[mira],enemies:[enemy],joined:{m:18},tempHp:{"player-m":5,g:3},events:["Zwycięstwo"],
  effects:[effect,{...effect,id:"b",anchor:"g",source:"g"},{...effect,id:"c",target:"g"}],
  reminders:[{text:"ST 10"}],undo:[blankSession()],stats:{damage:15,healing:2}};
const plan=template({...ended,encounterName:"Brama"},"plan");
const all={shields:["player-m","g"],effects:["a","b","c"]};
const none={shields:[],effects:[]};

test("Nowa walka zeruje pola walki i kopiuje aktualną drużynę",()=>{
  const next=nextEncounter(ended,ended.roster,null,"red",none);
  assert.deepEqual(next,{...blankSession(),roster:[mira],effects:[],tempHp:{}});
  assert.notEqual(next.roster[0],mira);
  assert.equal(hasDraft(next,{encounters:[]}),true);
  assert.throws(()=>nextEncounter(next,next.roster,null,"red",none));
});

test("Menu pomija rozegrane wpisy i trwające walki, szablon odtwarza świeżych wrogów",()=>{
  assert.deepEqual(preparedEncounters([plan,{...plan,played:true},{snapshot:ended},{snapshot:{phase:"fight"}}]),[plan]);
  const next=nextEncounter(ended,ended.roster,plan,"red",none);
  assert.equal(next.encounterName,"Brama");
  assert.notEqual(next.enemies[0].id,enemy.id);
  assert.equal(next.enemies[0].initiative,null);
  assert.equal(next.enemies[0].hp,7);
  assert.equal(next.enemies[0].loot,undefined);
  assert.equal(next.roster[0].hp,12);
});

test("Wybrane osłony i efekty graczy przechodzą bez przeciwników i znacznika starej rundy",()=>{
  const choices=carryOptions(ended,ended.roster);
  assert.equal(choices.shields.length,1);
  assert.equal(choices.effects.length,2);
  const next=nextEncounter(ended,ended.roster,null,"red",all);
  assert.deepEqual(next.tempHp,{"player-m":5});
  assert.equal(next.effects.length,2);
  assert.equal(next.effects[1].timing,"manual");
  const tick=resolveTurnEffects({...next,turnId:"player-m"},next,[]);
  assert.equal(tick.effects[0].remaining,1);
  assert.equal(tick.effects[1].remaining,2);
  assert.equal(effect.lastRound,4);
});

test("Przygotowanie przeżywa eksport i ponowne wczytanie, XP i łup zostają w historii",()=>{
  const base={campaigns:[{id:"c",name:"K",party:[{...mira,hp:45}],sessions:[{id:"s",name:"S",encounters:[plan]}]}],
    sessions:{s:blankSession()},activeCampaignId:"c",activeSessionId:"s"};
  const before=putSession(base,"s",ended);
  const prep=nextEncounter(ended,ended.roster,plan,"red",all);
  const store=parseStoreBackup(serializeStore(putSession(before,"s",record(ended,prep))));
  assert.equal(store.sessions.s.roster[0].hp,12);
  assert.equal(store.sessions.s.effects.length,2);
  assert.equal(store.campaigns[0].party[0].hp,45);
  const after=putSession(store,"s",{...store.sessions.s,encounterId:"new",phase:"fight"});
  const [fresh,prior,pattern]=after.campaigns[0].sessions[0].encounters;
  assert.equal(fresh.id,"new");
  assert.equal(settlement(prior.snapshot).xp,50);
  assert.equal(prior.snapshot.enemies[0].loot.label,"Klucz");
  assert.equal(prior.snapshot.round,4);
  assert.equal(pattern.id,"plan");
  assert.equal(pattern.snapshot,undefined);
});
