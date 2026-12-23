import {resolveTurnEffects} from "./turnEffects.ts";
import {actionReminders} from "./encounters.ts";
import type {Combatant, Effect, Session} from "../types.ts";
import {nextTurnId,prevTurnId} from "./combat.ts";

export const descriptions:Record<string,string> = {
  "Koncentracja":"Po otrzymaniu obrażeń sprawdź, czy postać utrzymuje zaklęcie.",
  "Zatrucie":"Utrudnienie w atakach i testach cech.",
  "Powalenie":"Postać może się czołgać lub wstać. Sprawdź odległość atakującego.",
  "Ogłuszenie":"Postać nie podejmuje akcji i nie może się poruszać.",
  "Paraliż":"Postać nie może działać, mówić ani się poruszać.",
  "Przerażenie":"Postać nie może dobrowolnie zbliżać się do źródła strachu.",
  "Niewidzialność":"Postać jest niewidoczna dla zwykłego wzroku. Uwzględnij specjalne zmysły.",
  "Unieruchomienie":"Szybkość spada do zera. Sprawdź warunki uwolnienia.",
  "Nieprzytomność":"Postać nie działa i nie jest świadoma otoczenia.",
  "Własny efekt":"Wpisz nazwę i zasady efektu w notatce.",
};

export function removeEffect(state:Session, id:string):Session {
  return {...state,effects:state.effects?.filter(e=>e.id!==id),reminders:state.reminders?.filter(r=>r.effectId!==id)};
}

export function addEffect(state:Session, effect:Effect):Session {
  const prior = state.effects?.find(e=>e.target===effect.target && e.name==="Koncentracja");
  const base = prior && effect.name==="Koncentracja" ? removeEffect(state,prior.id) : state;
  return {...base,effects:[...(base.effects??[]),effect]};
}

// The previous-turn button moves the cursor only. Undo restores an earlier effect state.
export function moveTurn(state:Session, order:Combatant[], direction:1|-1):Session {
  const forward = direction===1;
  const result = (forward ? nextTurnId : prevTurnId)(order,state.turnId);
  const round = Math.max(1,state.round+(result.wrapped?direction:0));
  const moved = {...state,round,turnId:result.turnId};
  const next=forward?actionReminders(state,moved,order):moved;
  return forward ? resolveTurnEffects(state,next,order) : next;
}
