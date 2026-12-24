import {useState} from "react";
import type {Combatant,Effect,Session} from "../types";
import {conditions,rulesFor} from "../lib/conditions";
import {addEffect,removeEffect} from "../lib/effects";
import {uid} from "../lib/combat";
import {Modal} from "./Modal";

type Props={state:Session;update:(next:Session)=>void};
function Rules({name}: {name:string}) {
  const lines=rulesFor(name);
  if (!lines.length) return null;
  return <div className="condition-rules">
    <ul>{lines.map(line=><li key={line}>{line}</li>)}</ul>
    <small>D&D 5e · SRD 5.1 · 2014</small>
  </div>;
}

export function EffectsEditor({actor,order,state,update,close,selected}:Props & {selected?:string;actor:Combatant;order:Combatant[];close:()=>void}) {
  const [name,setName]=useState("Koncentracja");
  const [source,setSource]=useState(state.turnId??actor.id);
  const [note,setNote]=useState("");
  const [anchor,setAnchor]=useState(actor.id);
  const [mode,setMode]=useState<Effect["mode"]>("duration");
  const [timing,setTiming]=useState<Effect["timing"]>("manual");
  const [remaining,setRemaining]=useState("1");
  const active=state.effects?.filter(item=>item.target===actor.id) ?? [];
  active.sort((a,b)=>Number(b.id===selected)-Number(a.id===selected));
  const options=order.map(a=><option key={a.id} value={a.id}>{a.name}</option>);
  const who=(id:string)=>order.find(a=>a.id===id)?.name;
  return <Modal label={"Efekty · "+actor.name} close={close}>
    <form className="catalog health-form" onSubmit={e=>{
      e.preventDefault();
      update(addEffect(state,{id:uid("effect"),target:actor.id,name,source,note,anchor,timing,mode,remaining:timing!=="manual" && mode==="duration" ? Number(remaining) : 1}));
      close();
    }}>
      <header><h2>{actor.name} · Efekty</h2><button type="button" onClick={close}>Zamknij</button></header>
      {active.map(item=>
        <details className="effect-detail" key={item.id} open={item.id===selected}>
          <summary>{item.name} · {who(item.source) ?? "Nieznane źródło"}</summary>
          {item.note && <p><b>Notatka MG</b> · {item.note}</p>}
          <Rules name={item.name}/>
          <div className="row-actions">
            <small>{item.timing==="manual"?"Do usunięcia":(item.timing==="start"?"Początek":"Koniec")+" tury · "+who(item.anchor)+" · "+
              (item.mode==="duration"?"pozostało "+item.remaining:item.mode==="save"?"rzut obronny":"efekt okresowy")}</small>
            <button type="button" onClick={()=>update(removeEffect(state,item.id))}>Usuń</button>
          </div>
        </details>)}
      <h3>Nowy efekt</h3>
      <label>Stan<select value={name} onChange={e=>setName(e.target.value)}>
        {[...Object.keys(conditions), "Własny efekt"].map(key=><option key={key}>{key}</option>)}
      </select></label>
      {name==="Własny efekt" ? <small>Wpisz nazwę i zasady efektu w notatce MG.</small> :
        <details className="condition-preview" key={name} open={name!=="Koncentracja"}>
          <summary>Opis efektu · {name}</summary>
          <Rules name={name}/>
        </details>}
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
