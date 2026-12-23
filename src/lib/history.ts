import type { SavedEncounter, Session } from "../types.ts";
import type { Store } from "./storage.ts";

function frame({undo, redo, ...state}: Session): Session {
  return state;
}

function describe(before: Session, after: Session) {
  if (before.wave!==after.wave) return "Rozpoczęto falę "+after.wave;
  if (before.waves!==after.waves || before.lair!==after.lair || before.legendary!==after.legendary) return "Zmieniono fale i akcje";
  if (before.hoard !== after.hoard) return "Zmiana skarbca";
  if (before.rewards !== after.rewards) return "Zmiana nagród MG";
  if (before.shares !== after.shares) return "Zmiana podziału monet";
  const lootChanges = after.enemies.filter(actor=>{
    const old = before.enemies.find(a=>a.id===actor.id);
    return old && (actor.loot!==old.loot || actor.skipped!==old.skipped);
  });
  if (lootChanges.length > 1) return "Losowanie łupu · "+lootChanges.length+" przeciwników";
  if (lootChanges.length) {
    const actor = lootChanges[0];
    return actor.name+" · "+(actor.skipped ? "pominięto" : actor.loot?.label ?? "przywrócono do losowania");
  }
  const members = [...before.enemies, ...(before.roster ?? [])];
  const actors = [...after.enemies, ...(after.roster ?? [])];
  const changed = actors.filter(a=>members.some(b=>a.id===b.id && a.hp!==b.hp));
  if (changed.length>1) return "Zmiana PW · "+changed.map(a=>a.name+" → "+a.hp).join(", ");
  if (before.saves!==after.saves && !changed.length && JSON.stringify(before.saves)!==JSON.stringify(after.saves)) return "Rzuty przeciw śmierci";
  if (!changed.length && JSON.stringify(before.tempHp)!==JSON.stringify(after.tempHp)) return "Zmiana tymczasowych PW";
  for (const actor of actors) {
    const old = members.find(item => item.id === actor.id);
    if (!old) return `Dodano postać · ${actor.name}`;
    if (actor.hp !== old.hp) return `${actor.name} · ${old.hp} → ${actor.hp} PW`;
    if ("loot" in actor && actor.loot && (!("loot" in old) || actor.loot !== old.loot))
      return `${actor.name} · łup · ${actor.loot.label}`;
  }
  if (before.phase !== after.phase) return "Zakończenie walki";
  if (before.turnId !== after.turnId || before.round !== after.round) {
    const name = after.enemies.find(item => item.id === after.turnId)?.name
      ?? after.roster?.find(item => 'player-' + item.id === after.turnId)?.name;
    return `Tura · ${name ?? "zmiana"}`;
  }
  const added=after.effects?.find(e=>!before.effects?.some(b=>b.id===e.id));
  const removed=before.effects?.find(e=>!after.effects?.some(b=>b.id===e.id));
  if (added || removed) return (added?"Dodano efekt · ":"Zakończono efekt · ")+(added??removed)?.name;
  if (before.reminders!==after.reminders) return "Rozpatrzono przypomnienie";
  if (before.tieOrder!==after.tieOrder) return "Zmiana kolejności remisu";
  return "Zmiana ustawień postaci lub inicjatywy";
}

export function record(before: Session, after: Session): Session {
  if (after.phase === "prep" || before.encounterId !== after.encounterId) return after;
  const stats={damage:before.stats?.damage??0,healing:before.stats?.healing??0};
  const prior=new Map([...before.enemies,...(before.roster??[])].map(a=>[a.id,a.hp]));
  for(const a of [...after.enemies,...(after.roster??[])]) {
    const delta=a.hp-(prior.get(a.id)??a.hp);
    if(delta>0) stats.healing+=delta;
    if(delta<0) stats.damage-=delta;
  }
  return {
    ...after,stats,
    events: [...(before.events ?? []), `R${after.round} · ${describe(before, after)}`],
    undo: [...(before.undo ?? []).slice(-49), frame(before)],
    redo: [],
  };
}

export function travel(current: Session, direction: "undo" | "redo"): Session {
  const stack = current[direction];
  if (!stack?.length) return current;
  const opposite = direction === "undo" ? "redo" : "undo";
  return {
    ...stack[stack.length-1],
    screen: current.screen,
    [direction]: stack.slice(0,-1),
    [opposite]: [...(current[opposite] ?? []), frame(current)],
  };
}

export function template(session: Session, id: string): SavedEncounter {
  return {
    id, name: session.encounterName.trim() || "Potyczka bez nazwy",
    savedAt: new Date().toISOString(),
    enemies: session.enemies.map(({groupId, monsterId, name, maxHp, ac, dex, initBonus, crLabel, xp, side, notes}) =>
      ({groupId, monsterId: monsterId ?? "", name, maxHp, ac, dex, initBonus, crLabel, xp, side, notes})),
  };
}

// The live session and its catalogue entry must change together, including on undo.
export function putSession(store: Store, id: string, session: Session): Store {
  const next = {...store, sessions: {...store.sessions, [id]:session}};
  if (session.phase === "prep" || !session.encounterId) return next;
  const entry = {...template(session,session.encounterId), snapshot: session, played: session.played};
  next.campaigns = store.campaigns.map(c => ({
    ...c, sessions: c.sessions.map(game => {
      if (game.id !== id) return game;
      const entries = game.encounters;
      const encounters = entries.some(e => e.id === entry.id)
        ? entries.map(e => e.id === entry.id ? entry : e) : [entry, ...entries];
      return {...game, encounters};
    })
  }));
  return next;
}
