import { concentrationDC } from "./conditions.ts";
import type { Combatant, PartyMember, Session } from "../types.ts";

export type HealthChange = {id:string; damage?:number; hp?:number; temp?:number};
export function damagePreview(hp:number, temp:number, damage:number) {
  const absorbed = Math.min(damage,temp);
  return {hp: Math.max(0,hp-(damage-absorbed)),temp:temp-absorbed};
}

export function changeHealth(session:Session, changes:HealthChange[]):Session {
  const reminders = [...(session.reminders??[])];
  const tempHp = {...session.tempHp};
  const saves = {...session.saves};
  function apply<T extends Combatant | PartyMember>(actor:T, id:string):T {
    const edit = changes.find(item=>item.id===id);
    if (!edit) return actor;
    const concentration=session.effects?.find(e=>e.target===id && e.name==="Koncentracja");
    if (concentration && (edit.damage??0)>0) {
      reminders.push({effectId:concentration.id,text:actor.name+" · sprawdź koncentrację po "+edit.damage+" obr. · Kondycja ST "+concentrationDC(edit.damage!)});
    }
    const result = damagePreview(actor.hp,tempHp[id] ?? 0,edit.damage ?? 0);
    const hp = Math.min(actor.maxHp,Math.max(0,edit.hp ?? result.hp));
    tempHp[id] = edit.temp ?? result.temp;
    if (hp>0) delete saves[id];
    return {...actor,hp};
  }
  const enemies = session.enemies.map(actor=>apply(actor,actor.id));
  const roster = session.roster?.map(actor=>apply(actor,"player-"+actor.id));
  const foes = enemies.filter(actor=>actor.side==="enemy");
  const ended = !session.waves && session.phase==="fight" && foes.length>0 && foes.every(actor=>actor.hp===0);
  const revived = session.phase==="ended" && !session.enemies.some(a=>a.side==="enemy" && a.hp>0)
    && foes.find(a=>a.hp>0);
  const next = {...session,enemies,roster,tempHp,saves,reminders};
  if (ended) return {...next,phase:"ended",turnId:null};
  if (revived) return {...next,phase:"fight",played:false,turnId:session.turnsStarted ? revived.id : null};
  return next;
}
