import {useEffect, useRef, useState} from "react";
import type {PartyMember, SavedEncounter, Session} from "../types";
import {carryOptions, preparedEncounters, type CarrySelection} from "../lib/nextEncounter";
import {Modal} from "./Modal";

type Props = {
  state: Session;
  party: PartyMember[];
  entries: SavedEncounter[];
  onNext: (entry: SavedEncounter | null, selection: CarrySelection)=>void;
  replay: ()=>void;
};

export function NextEncounter({state,party,entries,onNext,replay}: Props) {
  const menu = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open,setOpen]=useState(false);
  const [pending,setPending]=useState<{entry:SavedEncounter|null; selection:CarrySelection}|null>(null);
  const templates=preparedEncounters(entries);
  const {shields,effects}=carryOptions(state,party);

  useEffect(()=>{
    if (!open) return;
    function outside(e:PointerEvent) {
      if (!menu.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown",outside);
    return ()=>document.removeEventListener("pointerdown",outside);
  },[open]);

  function choose(entry:SavedEncounter|null) {
    setOpen(false);
    const selection={shields:shields.map(s=>s.id),effects:[]};
    if (shields.length || effects.length) setPending({entry,selection});
    else onNext(entry,selection);
  }

  function option(kind:keyof CarrySelection,id:string,label:string) {
    if (!pending) return null;
    const values=pending.selection[kind];
    return <label className="check-row" key={id}>
      <input type="checkbox" checked={values.includes(id)} onChange={e=>{
        const updated=e.target.checked ? [...values,id] : values.filter(value=>value!==id);
        setPending({...pending,selection:{...pending.selection,[kind]:updated}});
      }}/>{label}
    </label>;
  }
  return <div className="next-encounter">
    <button className="ghost" onClick={replay}>Rozegraj ponownie</button>
    <div className="next-choice" ref={menu}
      onBlur={e=>{if(e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false);}}
      onKeyDown={e=>{if(e.key==="Escape"){setOpen(false);trigger.current?.focus();}}}>
      <button className="start" onClick={()=>choose(null)}>Następna walka →</button>
      <button className="start" aria-label="Wybierz potyczkę" title="Wybierz potyczkę"
        ref={trigger} aria-expanded={open} onClick={()=>setOpen(!open)}>▾</button>
      {open && <div className="next-list" role="group" aria-label="Wybierz potyczkę">
        <button onClick={()=>choose(null)}>+ Nowa potyczka</button>
        <strong>Przygotowane w tej sesji</strong>
        {templates.length===0 && <p>Brak szablonów. Zapisz potyczkę w Przygotowaniu.</p>}
        {templates.map(entry=><button key={entry.id} onClick={()=>choose(entry)}>
          {entry.name}
          <small>Wrogowie: {entry.enemies.filter(e=>e.side!=="npc").length} · {new Date(entry.savedAt).toLocaleString("pl-PL")}</small>
        </button>)}
      </div>}
    </div>
    {pending && <Modal label="Następna walka" close={()=>setPending(null)}>
      <section className="catalog health-form next-carry">
        <h2>{pending.entry?.name ?? "Nowa potyczka"}</h2>
        <p>Drużyna zachowa aktualne PW. Zaznacz, co nadal obowiązuje.</p>
        {!!shields.length && <strong>Tymczasowe PW</strong>}
        {shields.map(s=>option("shields",s.id,s.name+" · "+s.hp+" tymcz. PW"))}
        {!!effects.length && <strong>Efekty drużyny</strong>}
        {effects.map(({effect:e,name,manual})=>option("effects",e.id,
          [name,e.name,e.note,manual ? "poprzedni uczestnik nie przechodzi dalej — usuń ręcznie" :
            e.timing!=="manual" && e.mode==="duration" ? "pozostało "+e.remaining : ""].filter(Boolean).join(" · ")))}
        <div className="confirm-actions">
          <button onClick={()=>setPending(null)}>Anuluj</button>
          <button className="start" onClick={()=>onNext(pending.entry,pending.selection)}>Przygotuj walkę</button>
        </div>
      </section>
    </Modal>}
  </div>;
}
