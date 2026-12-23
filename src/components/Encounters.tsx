import {useState} from "react";
import type {Campaign,Session} from "../types";
import {campaignHistory,cleared} from "../lib/encounters";
import {playerList} from "../lib/loot";
import {Modal} from "./Modal";

export function CampaignHistory({campaign}:{campaign:Campaign}){
  const [open,setOpen]=useState(false);
  if(!open) return <button className="ghost" onClick={()=>setOpen(true)}>Historia kampanii</button>;
  const {runs,loot,xp,rounds,damage,healing}=campaignHistory(campaign);
  return <Modal label="Historia kampanii" close={()=>setOpen(false)}>
    <section className="catalog stage-panel">
      <header><h2>Historia kampanii</h2><button onClick={()=>setOpen(false)}>Zamknij</button></header>
      <p>{campaign.name} · zakończone walki</p>
      {!runs.length ? <p>Po zakończeniu pierwszej walki pojawią się tu statystyki i łup.</p> : <>
        <strong>Potyczki {runs.length} · Rundy {rounds} · {xp} PD</strong>
        <p>Obrażenia {damage} PW · Leczenie {healing} PW</p>
        <small>Liczymy faktyczne zmiany PW uczestników, bez tymczasowych PW. Starsze zapisy mogą nie zawierać pełnych statystyk.</small>
        <h3>Skarby kampanii</h3>
        <p>{[...loot.money.map(m=>m.amount+" "+m.coin),...loot.items.map(i=>i.count+" × "+i.name)].join(" · ") || "Brak zdobyczy"}</p>
        <h3>Potyczki</h3>
        {runs.map(({id,name,game,state,xp},i)=><details key={id} className="run-detail">
          <summary>{game} · {name} · #{runs.length-i} · {xp} PD</summary>
          <p>Rundy {state.round} · Fale {state.wave??1} · Obrażenia {state.stats?.damage??"—"} · Leczenie {state.stats?.healing??"—"}</p>
          <p style={{whiteSpace:"pre-line"}}>{playerList({...state,shares:1})}</p>
        </details>)}
      </>}
    </section>
  </Modal>;
}

type Props={state:Session;update:(patch:Partial<Session>)=>void;add:()=>void;end:()=>void};
export function EncounterTools({state,update,add,end}:Props){
  const [open,setOpen]=useState(false);
  const waiting=cleared(state) && state.waves;
  return <>
    <button onClick={()=>setOpen(true)}>{state.waves?"Fala "+(state.wave??1)+" · opcje":"Fale i akcje"}</button>
    {waiting && <div className="wave-banner stage-actions">
      <strong>Fala {state.wave??1} pokonana</strong>
      <button className="start" onClick={add}>Dodaj kolejną falę</button>
      <button onClick={end}>Rozlicz walkę</button>
    </div>}
    {open && <Modal label="Fale i akcje" close={()=>setOpen(false)}>
      <section className="catalog stage-panel">
        <header><h2>Fale i akcje</h2><button onClick={()=>setOpen(false)}>Zamknij</button></header>
        <label className="check-row"><input type="checkbox" checked={!!state.waves} disabled={!!waiting}
          onChange={e=>update({waves:e.target.checked})}/>Walka wielofalowa</label>
        <small>Po pokonaniu fali wybierz kolejnych wrogów w bestiariuszu lub rozlicz walkę. Pierwsza nowa grupa rozpoczyna kolejną rundę.</small>
        <label className="check-row"><input type="checkbox" checked={!!state.lair}
          onChange={e=>update({lair:e.target.checked})}/>Akcja leża przy inicjatywie 20</label>
        <small>Po remisach na 20. Jeśli kolejka minęła już ten moment, przypomnienie pojawi się od następnej rundy.</small>
        <label>Akcje legendarne<select value={state.legendary??""} onChange={e=>update({legendary:e.target.value})}>
          <option value="">Wyłączone</option>
          {state.enemies.filter(a=>a.side==="enemy").map(a=><option value={a.id} key={a.id}>{a.name}</option>)}
        </select></label>
        <small>Przypomnienie na koniec tury innej postaci, dopóki wybrany przeciwnik ma PW.</small>
      </section>
    </Modal>}
  </>;
}
