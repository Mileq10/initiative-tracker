import test from "node:test";
import assert from "node:assert/strict";
import {conditions, rulesFor, concentrationDC} from "../src/lib/conditions.ts";

test("Wszystkie stany z SRD i koncentracja mają lokalne opisy", () => {
  assert.equal(Object.keys(conditions).length,16);
  for (const name of Object.keys(conditions)) assert.ok(rulesFor(name)[0]?.length);
  for (const name of ["Własny efekt","constructor","Niestandardowy"]) assert.deepEqual(rulesFor(name),[]);
});

test("Ogłuszenie i paraliż różnią się krytykami z bliska", () => {
  assert.match(rulesFor("Paraliż").join(" "),/krytyczne/);
  assert.doesNotMatch(rulesFor("Ogłuszenie").join(" "),/krytyczne/);
});

test("Koncentracja ma minimalne ST 10, połowa obrażeń jest zaokrąglana w dół", () => {
  assert.deepEqual([1,20,21,22,31].map(concentrationDC),[10,10,10,11,15]);
});
