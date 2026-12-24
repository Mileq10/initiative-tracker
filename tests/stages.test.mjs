import test from "node:test";
import assert from "node:assert/strict";
import { encounterView } from "../src/lib/stages.ts";

test("Domyślna zakładka wynika z zapisanej fazy i rozpoczęcia tur", () => {
  for (const [phase,turnsStarted,stage] of [["prep",false,0],["fight",false,1],["fight",true,2],["ended",true,3]]) {
    assert.equal(encounterView({phase,turnsStarted},null).view,stage);
  }
});

test("Przeglądanie zakładek nie przestawia tury, a sterowanie działa tylko w walce", () => {
  const state = Object.freeze({phase:"fight",turnsStarted:true,turnId:"mira",round:3});
  for (const tab of [0,1,3,2]) {
    const view = encounterView(state,tab);
    assert.equal(view.stage,2);
    assert.equal(view.view,tab);
    assert.equal(view.combat,tab === 2);
    assert.equal(view.board,tab === 2);
  }
});

test("Przed startem walka jest podglądem, a po zakończeniu edycja pozostaje w podsumowaniu", () => {
  for (const phase of ["prep","fight"]) {
    assert.equal(encounterView({phase},2).combat,false);
    assert.equal(encounterView({phase},1).initiativeEditor,true);
  }
  for (const tab of [0,1,2,3]) {
    const view = encounterView({phase:"ended", turnsStarted:true},tab);
    assert.equal(view.board,tab === 3);
    assert.ok(!view.combat && !view.preparing && !view.initiativeEditor);
  }
});
