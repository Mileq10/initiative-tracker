import {resolveTurnEffects} from "./turnEffects.ts";
import type { Campaign, Combatant, Session } from "../types.ts";
import {buildOrder} from "./combat.ts";
import {settlement,aggregate,rewardsFor} from "./loot.ts";

export function cleared(state:Session) {
  const foes=state.enemies.filter(a=>a.side==="enemy");
  return foes.length>0 && foes.every(a=>a.hp<=0);
}

export function reinforce(state:Session, added:Combatant[]):Session {
  const enemies=[...state.enemies,...added];
  if(state.phase!=="fight" || !state.waves || !cleared(state) || !added.some(a=>a.side==="enemy" && a.hp>0))
    return {...state,enemies};
  const order=buildOrder(enemies,state.roster??[],state.joined,state.tieOrder);
  const first=order.find(a=>a.hp>0);
  const moved=startRound({...state,enemies,wave:(state.wave??1)+1,round:state.round+1,
    turnId:state.turnsStarted?first?.id??null:null},first);
  return resolveTurnEffects(state,moved,order);
}

export function startRound(state:Session,first?:Combatant):Session {
  if(state.turnId && (first?.initiative??0)<20) return lair(state,state.round);
  return state;
}
function lair(state:Session,round:number):Session {
  if(!state.lair || (state.lairRound??0)>=round) return state;
  return {...state,lairRound:round,reminders:[...(state.reminders??[]),{text:"Akcja leża · inicjatywa 20 · R"+round}]};
}

export function actionReminders(state:Session,next:Session,order:Combatant[]):Session {
  const from=order.find(a=>a.id===state.turnId);
  const to=order.find(a=>a.id===next.turnId);
  if(!from || !to) return next;
  let result=next;
  const legendary=state.enemies.find(a=>a.id===state.legendary && a.hp>0 && a.id!==from.id);
  if(legendary){
    const text="Akcja legendarna · "+legendary.name+" po turze "+from.name+" · R"+state.round;
    if(!next.reminders?.some(r=>r.text===text)) result={...next,reminders:[...(next.reminders??[]),{text}]};
  }
  const wrapped=state.round!==next.round;
  if((from.initiative??0)>=20 && (wrapped || (to.initiative??0)<20)) result=lair(result,state.round);
  return wrapped?startRound(result,to):result;
}

export function campaignHistory(campaign:Campaign) {
  const seen=new Set<string>();
  const runs=campaign.sessions.flatMap(game=>game.encounters.flatMap(entry=>{
    const state=entry.snapshot;
    if(!state || state.phase!=="ended" || seen.has(entry.id)) return [];
    seen.add(entry.id);
    return [{id:entry.id,name:entry.name,game:game.name,state,xp:settlement(state).xp}];
  }));
  const loot=aggregate(runs.flatMap(({state})=>rewardsFor(state)));
  const sum=(value:(state:Session)=>number)=>runs.reduce((n,r)=>n+value(r.state),0);
  return {runs,loot,xp:runs.reduce((n,r)=>n+r.xp,0),rounds:sum(s=>s.round),
    damage:sum(s=>s.stats?.damage??0),healing:sum(s=>s.stats?.healing??0)};
}
