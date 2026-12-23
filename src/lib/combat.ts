import type { Combatant, Monster, PartyMember } from "../types.ts";
import { abilityMod } from "../types.ts";

export function uid(prefix = "id"): string {
  return `${prefix}-${crypto.randomUUID()}`;
}

export function rollD20(): number {
  return Math.floor(Math.random() * 20) + 1;
}

export function sortCombatants(list: Combatant[], ties: string[] = []): Combatant[] {
  return [...list].sort((a, b) => {
    const ai = a.initiative ?? -999;
    const bi = b.initiative ?? -999;
    if (bi !== ai) return bi - ai;
    const rank = (id: string) => ties.includes(id) ? ties.indexOf(id) : ties.length;
    if (rank(a.id) !== rank(b.id)) return rank(a.id) - rank(b.id);
    if (b.dex !== a.dex) return b.dex - a.dex;
    if (a.side !== b.side) return a.side === "enemy" ? 1 : -1;
    return a.name.localeCompare(b.name, "pl", {numeric:true});
  });
}

export function playerCombatant(member: PartyMember, initiative: number): Combatant {
  return {
    id: `player-${member.id}`,
    side: "player",
    name: member.name,
    partyId: member.id,
    maxHp: member.maxHp,
    hp: member.hp,
    ac: member.ac,
    dex: 10 + member.initBonus * 2,
    initBonus: member.initBonus,
    initiative,
    color: member.color,
    notes: member.notes,
  };
}

export function buildOrder(
  enemies: Combatant[],
  party: PartyMember[],
  joined: Record<string, number>,
  ties: string[] = [],
): Combatant[] {
  const players = party
    .filter((member) => joined[member.id] !== undefined)
    .map((member) => playerCombatant(member, joined[member.id]));
  const ready = enemies.filter((enemy) => enemy.initiative !== null);
  return sortCombatants([...ready, ...players], ties);
}

export function livingThenDead(list: Combatant[]): Combatant[] {
  return [...list.filter((item) => item.hp > 0), ...list.filter((item) => item.hp <= 0)];
}

// Only the visual list moves defeated characters. Turn navigation needs their original positions.
export function combatOrders(initiative: Combatant[]) {
  return { initiative, order: livingThenDead(initiative) };
}

function turnPool(order: Combatant[]): Combatant[] {
  const living = order.filter((c) => c.hp > 0);
  return living.length > 0 ? living : order;
}

function isLivingId(pool: Combatant[], id: string): boolean {
  return pool.some((item) => item.id === id);
}

export function nextTurnId(order: Combatant[], currentId: string | null): { turnId: string | null; wrapped: boolean } {
  const pool = turnPool(order);
  if (pool.length === 0) return { turnId: null, wrapped: false };
  if (!currentId) return { turnId: pool[0].id, wrapped: false };

  const livingIndex = pool.findIndex((c) => c.id === currentId);
  if (livingIndex !== -1) {
    const next = livingIndex + 1;
    if (next >= pool.length) return { turnId: pool[0].id, wrapped: true };
    return { turnId: pool[next].id, wrapped: false };
  }

  const fullIndex = order.findIndex((c) => c.id === currentId);
  if (fullIndex === -1) return { turnId: pool[0].id, wrapped: false };
  const after = order.slice(fullIndex + 1).find((c) => isLivingId(pool, c.id));
  if (after) return { turnId: after.id, wrapped: false };
  return { turnId: pool[0].id, wrapped: true };
}

export function prevTurnId(order: Combatant[], currentId: string | null): { turnId: string | null; wrapped: boolean } {
  const pool = turnPool(order);
  if (pool.length === 0) return { turnId: null, wrapped: false };
  if (!currentId) return { turnId: pool[pool.length - 1].id, wrapped: false };

  const livingIndex = pool.findIndex((c) => c.id === currentId);
  if (livingIndex !== -1) {
    const prev = livingIndex - 1;
    if (prev < 0) return { turnId: pool[pool.length - 1].id, wrapped: true };
    return { turnId: pool[prev].id, wrapped: false };
  }

  const fullIndex = order.findIndex((c) => c.id === currentId);
  if (fullIndex === -1) return { turnId: pool[pool.length - 1].id, wrapped: false };
  const before = [...order.slice(0, fullIndex)].reverse().find((c) => isLivingId(pool, c.id));
  if (before) return { turnId: before.id, wrapped: false };
  return { turnId: pool[pool.length - 1].id, wrapped: true };
}

const XP_THRESHOLDS: Record<number, [number, number, number, number]> = {
  1: [25, 50, 75, 100],
  2: [50, 100, 150, 200],
  3: [75, 150, 225, 400],
  4: [125, 250, 375, 500],
  5: [250, 500, 750, 1100],
  6: [300, 600, 900, 1400],
  7: [350, 750, 1100, 1700],
  8: [450, 900, 1400, 2100],
  9: [550, 1100, 1600, 2400],
  10: [600, 1200, 1900, 2800],
  11: [800, 1600, 2400, 3600],
  12: [1000, 2000, 3000, 4500],
  13: [1100, 2200, 3400, 5100],
  14: [1250, 2500, 3800, 5700],
  15: [1400, 2800, 4300, 6400],
  16: [1600, 3200, 4800, 7200],
  17: [2000, 3900, 5900, 8800],
  18: [2100, 4200, 6300, 9500],
  19: [2400, 4900, 7300, 10900],
  20: [2800, 5700, 8500, 12700],
};

export function encounterBudget(party: PartyMember[]) {
  const totals = [0, 0, 0, 0];
  for (const member of party) {
    const level = Math.min(20, Math.max(1, member.level || 1));
    const row = XP_THRESHOLDS[level];
    totals[0] += row[0];
    totals[1] += row[1];
    totals[2] += row[2];
    totals[3] += row[3];
  }
  return { easy: totals[0], medium: totals[1], hard: totals[2], deadly: totals[3] };
}

export function encounterMultiplier(monsterCount: number, partySize: number): number {
  let multiplier = 1;
  if (monsterCount === 2) multiplier = 1.5;
  else if (monsterCount >= 3 && monsterCount <= 6) multiplier = 2;
  else if (monsterCount >= 7 && monsterCount <= 10) multiplier = 2.5;
  else if (monsterCount >= 11 && monsterCount <= 14) multiplier = 3;
  else if (monsterCount >= 15) multiplier = 4;

  if (partySize > 0 && partySize < 3) {
    if (multiplier === 1) multiplier = 1.5;
    else if (multiplier === 1.5) multiplier = 2;
    else if (multiplier === 2) multiplier = 2.5;
    else if (multiplier === 2.5) multiplier = 3;
    else if (multiplier === 3) multiplier = 4;
    else multiplier = 5;
  } else if (partySize >= 6) {
    if (multiplier === 1.5) multiplier = 1;
    else if (multiplier === 2) multiplier = 1.5;
    else if (multiplier === 2.5) multiplier = 2;
    else if (multiplier === 3) multiplier = 2.5;
    else if (multiplier === 4) multiplier = 3;
    else if (multiplier === 5) multiplier = 4;
  }
  return multiplier;
}

export function difficultyLabel(adjustedXp: number, party: PartyMember[]): string {
  if (party.length === 0) return "Ustaw drużynę, aby ocenić trudność";
  const budget = encounterBudget(party);
  if (adjustedXp >= budget.deadly) return "Śmiertelne";
  if (adjustedXp >= budget.hard) return "Trudne";
  if (adjustedXp >= budget.medium) return "Średnie";
  if (adjustedXp >= budget.easy) return "Łatwe";
  return "Trywialne";
}

export function monsterDifficulty(xp: number, party: PartyMember[]): string {
  if (party.length === 0) return "Ustaw drużynę";
  return difficultyLabel(Math.round(xp * encounterMultiplier(1, party.length)), party);
}

export function randomEncounter(monsters: Monster[], party: PartyMember[]): Monster[] {
  if (party.length === 0 || monsters.length === 0) return [];
  const budget = encounterBudget(party);
  const averageLevel = party.reduce((sum, member) => sum + Math.max(1, member.level || 1), 0) / party.length;
  const maxCr = Math.max(1, Math.ceil(averageLevel));
  let pool = monsters.filter((monster) => monster.xp > 0 && monster.cr <= maxCr);
  if (pool.length === 0) pool = monsters.filter((monster) => monster.xp > 0 && monster.cr <= maxCr + 1);
  if (pool.length === 0) return [];

  const picks: Monster[] = [];
  const limit = Math.max(4, party.length + 2);
  for (let step = 0; step < 48 && picks.length < limit; step += 1) {
    const currentXp = picks.reduce((sum, monster) => sum + monster.xp, 0);
    const adjusted = currentXp * encounterMultiplier(Math.max(1, picks.length), party.length);
    if (picks.length > 0 && adjusted >= budget.medium) break;
    const options = pool.filter((monster) => {
      const nextCount = picks.length + 1;
      const nextAdjusted = (currentXp + monster.xp) * encounterMultiplier(nextCount, party.length);
      return nextAdjusted <= budget.hard;
    });
    if (options.length === 0) {
      if (picks.length > 0) break;
      const weakest = [...pool].sort((a, b) => a.xp - b.xp || a.cr - b.cr)[0];
      picks.push(weakest);
      continue;
    }
    picks.push(options[Math.floor(Math.random() * options.length)]);
  }
  return picks;
}

export function dexMod(dex: number): number {
  return abilityMod(dex);
}
