import test from "node:test";
import assert from "node:assert/strict";
import {searchFolders,renameFolder,hasDraft} from "../src/lib/folders.ts";

const game={id:"s",name:"Noc",encounters:[{id:"e",name:"Łąka",enemies:[]},{id:"b",name:"Bór",enemies:[]}]};
const campaigns=[{id:"c",name:"Las",sessions:[game,{id:"x",name:"Dzień",encounters:[]}]}];
test("Wyszukiwanie potyczki zachowuje ścieżkę i pomija polskie znaki",()=>{
  const results=searchFolders(campaigns,{},"  LAKA ");
  assert.equal(results[0].sessions.length,1);
  assert.deepEqual(results[0].sessions[0].encounters.map(e=>e.id),["e"]);
  assert.equal(searchFolders(campaigns,{},"noc")[0].sessions[0].encounters.length,2);
  assert.equal(searchFolders(campaigns,{},"las")[0].sessions.length,2);
  assert.deepEqual(searchFolders(campaigns,{},"smok"),[]);
});
test("Zmiana nazw zachowuje zawartość sesji i identyfikatory",()=>{
  const next=renameFolder(renameFolder(campaigns,"c",undefined," Zima "),"c","s","Mgła");
  assert.equal(next[0].name,"Zima");
  assert.equal(next[0].sessions[0].name,"Mgła");
  assert.equal(next[0].sessions[0].encounters,game.encounters);
  assert.equal(game.name,"Noc");
  assert.equal(renameFolder(campaigns,"c","s","  "),campaigns);
});
test("Przygotowanie w docelowej sesji jest chronione, zapis walki nie wymaga odrzucania",()=>{
  const draft={encounterName:"Łąka",encounterId:"e",phase:"prep",joined:{},enemies:[]};
  assert.equal(hasDraft(draft,game),false);
  assert.equal(hasDraft({...draft,joined:{mira:0}},game),true);
  assert.equal(hasDraft({...draft,encounterName:"Nowy szkic"},game),true);
  assert.equal(hasDraft({...draft,phase:"fight"},game),false);
});
