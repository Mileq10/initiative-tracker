import {useState} from "react";
import type {Combatant,Effect,Session} from "../types";
import {addEffect,descriptions,removeEffect} from "../lib/effects";
import {uid} from "../lib/combat";
import {Modal} from "./Modal";

type Props={state:Session;update:(next:Session)=>void};
export function EffectsEditor({actor,order,state,update,close}:Props & {actor:Combatant;order:Combatant[];close:()=>void}) {
  const [name,setName]=useState("Koncentracja");
  const [source,setSource]=useState(state.turnId??actor.id);
  const [note,setNote]=useState("");
  const [anchor,setAnchor]=useState(actor.id);
  const [mode,setMode]=useState<Effect["mode"]>("duration");
  const [timing,setTiming]=useState<Effect["timing"]>("manual");
  const [remaining,setRemaining]=useState("1");
  const options=order.map(a=><option key={a.id} value={a.id}>{a.name}</option>);
  const who=(id:string)=>order.find(a=>a.id===id)?.name;
  return <Modal label={"Efekty · "+actor.name} close={close}>
    <form className="catalog health-form" onSubmit={e=>{
      e.preventDefault();
      update(addEffect(state,{id:uid("effect"),target:actor.id,name,source,note,anchor,timing,mode,remaining:timing!=="manual" && mode==="duration" ? Number(remaining) : 1}));
      close();
    }}>
      <header><h2>{actor.name} · Efekty</h2><button type="button" onClick={close}>Zamknij</button></header>
      {state.effects?.filter(item=>item.target===actor.id).map(item=>
        <div className="effect-detail" key={item.id}>
          <button type="button" onClick={()=>update(removeEffect(state,item.id))}>Usuń</button>
          <strong>{item.name} · {who(item.source)}</strong>
          <p>{descriptions[item.name]} {item.note}</p>
          <small>{item.timing==="manual"?"Do usunięcia":(item.timing==="start"?"Początek":"Koniec")+" tury · "+who(item.anchor)+" · "+
            (item.mode==="duration"?"pozostało "+item.remaining:item.mode==="save"?"rzut obronny":"efekt okresowy")}</small>
        </div>)}
      <label>Stan<select value={name} onChange={e=>setName(e.target.value)}>{Object.keys(descriptions).map(key=><option key={key}>{key}</option>)}</select></label>
      <small>{descriptions[name]}</small>
      <label>Źródło<select value={source} onChange={e=>setSource(e.target.value)}>{options}</select></label>
      <label>Notatka MG<input value={note} required={name==="Własny efekt"} placeholder="Np. Ogień, 1k6" onChange={e=>setNote(e.target.value)} /></label>
      <label>Moment rozpatrzenia<select value={timing} onChange={e=>setTiming(e.target.value as Effect["timing"])}>
        <option value="manual">Usuń ręcznie</option><option value="start">Początek tury</option><option value="end">Koniec tury</option>
      </select></label>
      {timing!=="manual" && <>
        <label>Czyja tura<select value={anchor} onChange={e=>setAnchor(e.target.value)}>{options}</select></label>
        <label>Działanie<select value={mode} onChange={e=>setMode(e.target.value as Effect["mode"])}>
          <option value="duration">Automatyczne wygaśnięcie</option><option value="save">Rzut obronny</option><option value="periodic">Przypomnienie okresowe</option>
        </select></label>
        {mode==="duration" && <label>Liczba wystąpień<input type="number" min={1} required value={remaining} onChange={e=>setRemaining(e.target.value)}/></label>}
      </>}
      <button className="start">Dodaj efekt</button>
    </form>
  </Modal>;
}

export function Reminders({state,update}:Props) {
  if(!state.reminders?.length) return null;
  return <section className="reminders" aria-live="polite">
    {state.reminders.map((r,i)=><div key={i} className="row-actions">
      <strong>{r.text}</strong>
      <button onClick={()=>update({...state,reminders:state.reminders?.filter((_,j)=>j!==i)})}>Rozpatrzono</button>
      {r.effectId && <button onClick={()=>update(removeEffect(state,r.effectId!))}>Zakończ efekt</button>}
    </div>)}
  </section>;
}
