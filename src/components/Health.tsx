import {useState} from "react";
import type {Combatant,Session} from "../types";
import {damagePreview,type HealthChange} from "../lib/health";
import {Modal} from "./Modal";

type Props={close:()=>void; apply:(changes:HealthChange[])=>void};
export function HealthEditor({actor,temp,close,apply}:Props & {actor:Combatant;temp:number}) {
  const [hp,setHp]=useState(String(actor.hp));
  const [shield,setShield]=useState(String(temp));
  const [heal,setHeal]=useState("");
  const finalHp=Math.min(actor.maxHp,Number(hp)+Number(heal));
  return <Modal label={"PW · "+actor.name} close={close}>
    <form className="catalog health-form" onSubmit={e=>{e.preventDefault();apply([{id:actor.id,hp:finalHp,temp:Number(shield)}]);}}>
      <header><h2>{actor.name}</h2><button type="button" onClick={close}>Zamknij</button></header>
      <label>Aktualne PW<input type="number" min="0" max={actor.maxHp} required value={hp} onChange={e=>setHp(e.target.value)}/></label>
      <label>Tymczasowe PW<input type="number" min="0" max={Number.MAX_SAFE_INTEGER} required value={shield} onChange={e=>setShield(e.target.value)}/></label>
      <label>Leczenie<input type="number" min="0" value={heal} placeholder="0" onChange={e=>setHeal(e.target.value)}/></label>
      <strong>Po zmianie · {finalHp}/{actor.maxHp} PW + {Number(shield)} tymcz.</strong>
      {actor.hp===0 && <button type="button" onClick={()=>apply([{id:actor.id,hp:1}])}>Przywróć z 1 PW</button>}
      <button className="start">Zastosuj</button>
    </form>
  </Modal>;
}

export function AreaDamage({targets,session,close,apply}:Props & {targets:Combatant[];session:Session}) {
  const [amount,setAmount]=useState("");
  const [chosen,setChosen]=useState<Record<string,string>>({});
  const changes = targets.filter(t=>chosen[t.id]).map(t=>({
    id:t.id, damage:Math.floor(Number(amount)*Number(chosen[t.id])),
  }));
  return <Modal label="Obrażenia grupowe" close={close}>
    <form className="catalog health-form" onSubmit={e=>{e.preventDefault();apply(changes);}}>
      <header><h2>Obrażenia grupowe</h2><button type="button" onClick={close}>Zamknij</button></header>
      <label>Obrażenia<input type="number" required min={1} value={amount} onChange={e=>setAmount(e.target.value)}/></label>
      <div className="row-actions">
        <button type="button" onClick={()=>setChosen(Object.fromEntries(targets.filter(a=>a.side==="enemy").map(a=>[a.id,"1"])))}>Wszyscy wrogowie</button>
        <button type="button" onClick={()=>setChosen({})}>Wyczyść</button>
      </div>
      {!targets.length && <p>Włącz widoczność i zmianę PW w ustawieniach drużyny lub wrogów.</p>}
      {targets.map(actor=>{
        const temp=session.tempHp?.[actor.id]??0;
        const damage=changes.find(c=>c.id===actor.id)?.damage??0;
        const result=damagePreview(actor.hp,temp,damage);
        return <div key={actor.id} className="damage-target">
          <label className="check-row"><input type="checkbox" checked={!!chosen[actor.id]} onChange={e=>setChosen({...chosen,[actor.id]:e.target.checked?"1":""})}/>{actor.name}</label>
          {chosen[actor.id] && <><select aria-label={"Obrażenia · "+actor.name} value={chosen[actor.id]} onChange={e=>setChosen({...chosen,[actor.id]:e.target.value})}>
            <option value="1">Pełne</option><option value="0.5">Połowa</option><option value="0">Brak</option>
          </select><small>{actor.hp} → {result.hp} PW{temp>0 && ` · tymcz. ${temp} → ${result.temp}`}</small></>}
        </div>;
      })}
      <button className="start" disabled={!changes.some(c=>(c.damage??0)>0)}>Zastosuj obrażenia ({changes.length})</button>
    </form>
  </Modal>;
}

export function DeathSaves({actor,session,update}:{actor:Combatant;session:Session;update:(patch:Partial<Session>)=>void}) {
  const score=session.saves?.[actor.id]??{success:0,failure:0};
  const result=score.success>=3?"Stabilizacja":score.failure>=3?"Śmierć":"Rzuty przeciw śmierci";
  function mark(success:number,failure:number) {
    update({saves:{...session.saves,[actor.id]:{success,failure}}});
  }
  return <div className="row-actions saves"><strong>{result}</strong>
    <button disabled={Math.max(score.success,score.failure)>=3} onClick={()=>mark(score.success+1,score.failure)}>Sukces {score.success}/3</button>
    <button disabled={Math.max(score.success,score.failure)>=3} onClick={()=>mark(score.success,score.failure+1)}>Porażka {score.failure}/3</button>
    <button onClick={()=>mark(0,0)}>Wyzeruj</button>
  </div>;
}
