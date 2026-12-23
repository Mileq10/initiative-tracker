import {useEffect, useState} from "react";
import type {Session} from "../types";
import {playerList, totals} from "../lib/loot";
import {Modal} from "./Modal";

export function RewardTotals({session,split}:{session:Session;split:(n:number)=>void}) {
  const {money,items,people}=totals(session);
  const [preview,setPreview]=useState(false);
  const [message,setMessage]=useState("");
  const text=playerList(session);
  useEffect(()=>setMessage(""),[text]);
  const hasLoot=money.length>0 || items.length>0;
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setMessage("Skopiowano łup drużyny");
    } catch {
      setMessage("Zaznacz i skopiuj listę ręcznie.");
      setPreview(true);
    }
  }
  return <section className="party-rewards">
    <h3>Łup drużyny</h3>
    {!hasLoot && <p className="muted">Tutaj zobaczysz sumę łupu z przeciwników, skarbca i nagród MG.</p>}
    {!!items.length && <ul>{items.map(item=><li key={item.name}><span>{item.name}</span><b>× {item.count}</b></li>)}</ul>}
    {!!money.length && <>
      <label className="split-rewards">Podział na osoby
        <input key={people} type="number" defaultValue={people} min={1} max={999}
          onKeyDown={e=>{if(e.key==="Enter") e.currentTarget.blur();}}
          onBlur={e=>{
            const n=Number(e.target.value);
            if (n>0 && n<=999 && Number.isInteger(n) && n!==people) split(n);
            else e.target.value=String(people);
          }}/>
      </label>
      <table><thead><tr><th>Razem</th><th>Na osobę</th><th>Reszta</th></tr></thead>
        <tbody>{money.map(m=><tr key={m.coin}><td>{m.amount} {m.coin}</td><td>{m.each} {m.coin}</td><td>{m.remainder} {m.coin}</td></tr>)}</tbody>
      </table>
      <small>Bez wymiany nominałów</small>
    </>}
    {hasLoot && <div className="reward-controls">
      <button className="start" onClick={copy}>Kopiuj łup</button>
      <button onClick={()=>setPreview(true)}>Podgląd dla graczy</button>
    </div>}
    {message && <small role="status">{message}</small>}
    {preview && <Modal label="Podgląd dla graczy" close={()=>setPreview(false)}>
      <section className="catalog health-form">
        <header><h2>Podgląd dla graczy</h2><button onClick={()=>setPreview(false)}>Zamknij</button></header>
        <textarea readOnly aria-label="Lista zdobyczy" rows={10} value={text} onFocus={e=>e.target.select()}/>
        <button className="start" onClick={copy}>Kopiuj łup</button>
        {message && <small role="status">{message}</small>}
      </section>
    </Modal>}
  </section>;
}
