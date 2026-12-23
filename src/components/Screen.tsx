import {useLayoutEffect,useState} from "react";
import type {Combatant,Session} from "../types";
import {publicView,type PublicView} from "../lib/screen";
import {Modal} from "./Modal";
import "./stage4.css";

export function PlayerScreen({channel}:{channel:string}) {
  const [view,setView]=useState<PublicView>(null);
  useLayoutEffect(()=>{
    document.title="Kolejka drużyny";
    const bus=new BroadcastChannel(channel);
    let timer:number;
    function clear(){setView(null)}
    function request(){bus.postMessage("ready")}
    bus.onmessage=({data})=>{
      if(data==="ready") return;
      clearTimeout(timer);
      setView(data);
      timer=window.setTimeout(clear,9000);
    };
    request();
    const poll=setInterval(request,3000);
    window.addEventListener("pagehide",clear);
    window.addEventListener("pageshow",request);
    return ()=>{
      clearInterval(poll);clearTimeout(timer);bus.close();
      window.removeEventListener("pagehide",clear);
      window.removeEventListener("pageshow",request);
    };
  },[channel]);
  return <main className="tv">
    <p className="eyebrow">Kolejka drużyny</p>
    {!view?.rows.length ? <h1>Oczekiwanie na mistrza gry</h1> : <>
      <h1>Runda {view.round}</h1>
      <ol>{view.rows.map((row,i)=><li key={i} aria-current={row.active?"step":undefined}>
        <b>{row.active?"Teraz":i+1}</b>
        <div><strong>{row.name}</strong>{!!row.effects.length && <small>{row.effects.join(" · ")}</small>}</div>
        <span>{row.health}</span>
      </li>)}</ol>
    </>}
  </main>;
}

export function ScreenControl({session,order,save}:{session:Session;order:Combatant[];save:(value:NonNullable<Session["screen"]>)=>void}) {
  const [open,setOpen]=useState(false);
  const [channel]=useState(()=>"players-"+crypto.randomUUID());
  const [live,setLive]=useState(false);
  const [drafts,setDrafts]=useState<Record<string,string>>({});
  function close(){setDrafts({});setOpen(false)}
  const screen=session.screen??{actors:{},effects:[]};
  const view=publicView(session,order);
  const hasDraft=order.some(a=>drafts[a.id]!==undefined && drafts[a.id]!== (screen.actors[a.id]?.alias??""));
  const [bus,setBus]=useState<BroadcastChannel>();
  useLayoutEffect(()=>{
    const connection=new BroadcastChannel(channel);
    setBus(connection);
    const stop=()=>connection.postMessage(null);
    window.addEventListener("pagehide",stop);
    return ()=>{stop();connection.close();window.removeEventListener("pagehide",stop)};
  },[channel]);
  useLayoutEffect(()=>{
    if(!bus) return;
    const send=()=>bus.postMessage(live?view:null);
    bus.onmessage=e=>{if(e.data==="ready") send()};
    send();
  },[bus,live,view]);
  return <>
    <button onClick={()=>setOpen(true)}>{live?"Ekran graczy · na żywo":"Ekran graczy"}</button>
    {open && <Modal label="Ekran graczy" close={close}>
      <section className="catalog stage-panel">
        <header><h2>Ekran graczy</h2><button onClick={close}>Zamknij</button></header>
        <p>Zaznacz widoczne postacie i efekty. Pseudonim zmieni się dopiero po zapisaniu. Zamknięcie okna odrzuci niezapisane zmiany nazw.</p>
        <div className="stage-actions">
          <button disabled={hasDraft} onClick={()=>save({...screen,actors:Object.fromEntries(order.map(a=>[a.id,{visible:a.side==="player",alias:screen.actors[a.id]?.alias??""}]))})}>Pokaż tylko drużynę</button>
          {live && <button onClick={()=>setLive(false)}>Wstrzymaj</button>}
          <a className="stage-link" href={"#"+channel} target="_blank" rel="noopener" onClick={()=>setLive(true)}>Otwórz ekran graczy</a>
          {!live && <button onClick={()=>setLive(true)}>Wznów transmisję</button>}
        </div>
        <small>Na ekranie pojawi się {view?.rows.length??0} z {order.length} postaci. Nowi uczestnicy są ukryci.</small>
        {order.map(actor=>{
          const rule=screen.actors[actor.id]??{visible:false,alias:""};
          const update=(patch:Partial<typeof rule>)=>save({...screen,actors:{...screen.actors,[actor.id]:{...rule,...patch}}});
          const draft=drafts[actor.id]??rule.alias;
          const dirty=draft!==rule.alias;
          function commit(alias:string){
            update({alias});
            setDrafts(current=>{
              const next={...current};
              delete next[actor.id];
              return next;
            });
          }
          return <div className="screen-line" key={actor.id}>
            <label className="check-row"><input type="checkbox" disabled={dirty && !rule.visible} checked={rule.visible} onChange={e=>update({visible:e.target.checked})}/>{actor.name}</label>
            <small>Nazwa dla graczy · {rule.alias || actor.name}</small>
            <form className="stage-actions alias-form" onSubmit={event=>{
              event.preventDefault();
              if(dirty && draft.trim()) commit(draft.trim());
            }}>
              <input aria-label={"Pseudonim · "+actor.name} placeholder="Pseudonim" value={draft}
                onChange={e=>setDrafts({...drafts,[actor.id]:e.target.value})}/>
              {dirty && <>
                <button className="start" disabled={!draft.trim()}>Zapisz pseudonim</button>
                <button type="button" onClick={()=>setDrafts({...drafts,[actor.id]:rule.alias})}>Anuluj</button>
              </>}
              {rule.alias && !dirty && <button type="button" onClick={()=>commit("")}>Pokaż prawdziwą nazwę</button>}
            </form>
            {session.effects?.filter(e=>e.target===actor.id).map(effect=><label className="check-row" key={effect.id}>
              <input type="checkbox" checked={screen.effects.includes(effect.id)} onChange={e=>save({...screen,effects:e.target.checked?[...screen.effects,effect.id]:screen.effects.filter(id=>id!==effect.id)})}/>
              Pokaż efekt · {effect.name}
            </label>)}
          </div>;
        })}
      </section>
    </Modal>}
  </>;
}
