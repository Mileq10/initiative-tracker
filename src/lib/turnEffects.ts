import type {Combatant, Effect, Reminder, Session} from "../types.ts";

// Both regular turns and reinforcements leave one turn and enter another.
export function resolveTurnEffects(state:Session,next:Session,order:Combatant[]):Session {
  if(!state.effects?.length) return next;
  const reminders:Reminder[] = [...(next.reminders??[])];
  const effects:Effect[]=[];
  for(const effect of state.effects) {
    const start=effect.timing==="start";
    const tickRound=start?next.round:state.round;
    if(effect.timing==="manual" || effect.anchor!==(start?next.turnId:state.turnId)
      || (effect.lastRound??0)>=tickRound) {
      effects.push(effect);
      continue;
    }
    const target=order.find(c=>c.id===effect.target)?.name;
    const label=[target,effect.name,effect.note].filter(Boolean).join(" · ");
    const updated={...effect,lastRound:tickRound};
    if(effect.mode==="duration") {
      if(--updated.remaining<=0) {
        reminders.push({text:"Wygasł efekt · "+label});
        continue;
      }
    } else if(!reminders.some(r=>r.effectId===effect.id)) {
      reminders.push({effectId:effect.id,text:(effect.mode==="save"?"Rzut obronny":"Efekt okresowy")+" · "+label});
    }
    effects.push(updated);
  }
  return {...next,effects,reminders};
}
