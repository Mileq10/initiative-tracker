import {cleared} from "./encounters.ts";
import type { Combatant, Session } from "../types.ts";

export function publicView(session:Session, order:Combatant[]) {
  if(session.phase!=="fight") return null;
  const screen=session.screen;
  const rows=order.flatMap(actor=>{
    const rule=screen?.actors[actor.id];
    if(rule?.visible!==true) return [];
    return [{
      name:rule.alias.trim() || actor.name,
      active:session.turnId===actor.id && !(session.waves && cleared(session)),
      health:actor.hp<=0?"Poza walką":actor.hp>=actor.maxHp?"W pełni sił":actor.hp*2<=actor.maxHp?"Ciężko ranny":"Ranny",
      effects:(session.effects??[]).filter(e=>e.target===actor.id && screen?.effects.includes(e.id)).map(e=>e.name),
    }];
  });
  return {round:session.round,rows};
}
export type PublicView=ReturnType<typeof publicView>;
