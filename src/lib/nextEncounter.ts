import {uid} from "./combat.ts";
import {blankSession} from "./storage.ts";
import type {PartyMember, SavedEncounter, Session} from "../types.ts";

export function preparedEncounters(entries: SavedEncounter[]) {
  return entries.filter(entry => !entry.snapshot && !entry.played);
}

export function prepareTemplate(saved: SavedEncounter, npcColor: string): Session {
  return {
    ...blankSession(),
    encounterId: saved.id,
    encounterName: saved.name,
    played: Boolean(saved.played),
    enemies: saved.enemies.map(enemy => ({
      name:enemy.name, groupId:enemy.groupId, maxHp:enemy.maxHp,
      ac:enemy.ac, dex:enemy.dex, initBonus:enemy.initBonus,
      crLabel:enemy.crLabel, xp:enemy.xp,
      id: uid("enemy"),
      side: enemy.side === "npc" ? "npc" : "enemy",
      monsterId: enemy.monsterId || undefined,
      hp: enemy.maxHp,
      initiative: null,
      notes: enemy.notes ?? "",
      color: enemy.side === "npc" ? npcColor : undefined,
    })),
  };
}

export function carryOptions(state: Session, party: PartyMember[]) {
  const members = new Map(party.map(member => ["player-"+member.id,member.name]));
  const shields = Array.from(members, ([id,name])=>({id,name,hp:state.tempHp?.[id] ?? 0}))
    .filter(item=>item.hp>0);
  const effects = (state.effects ?? []).filter(effect=>members.has(effect.target)).map(effect=>({
    effect, name:members.get(effect.target),
    manual:effect.timing!=="manual" && !members.has(effect.anchor),
  }));
  return {shields,effects};
}

export type CarrySelection = {shields:string[]; effects:string[]};

export function nextEncounter(state: Session, party: PartyMember[], template: SavedEncounter | null,
  npcColor: string, selected: CarrySelection): Session {
  if (state.phase!=="ended" || template?.snapshot) throw new Error("Nie można rozpocząć kolejnej potyczki");
  const {shields,effects} = carryOptions(state,party);
  const next = template ? prepareTemplate(template,npcColor) : blankSession();
  return {
    ...next,
    roster: party.map(member=>({...member})),
    tempHp: Object.fromEntries(shields.filter(s=>selected.shields.includes(s.id)).map(s=>[s.id,s.hp])),
    effects: effects.filter(({effect})=>selected.effects.includes(effect.id)).map(({effect,manual})=>{
      const copy = {...effect};
      delete copy.lastRound;
      // A previous opponent has no turns in this encounter.
      if (manual) copy.timing="manual";
      if (copy.timing==="manual") copy.anchor=copy.target;
      return copy;
    }),
  };
}
