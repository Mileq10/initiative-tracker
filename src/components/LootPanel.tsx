import { useState, useLayoutEffect } from "react";
import type { Combatant, LootResult, LootRules, Monster, Session } from "../types";
import { challengeRating, coins, distribute, groupTest, rollHoard, validHoardCr, normalizeReward, qualityLabel, rewardName, settlement } from "../lib/loot";
import { Modal } from "./Modal";
import { profiles, treasure } from "../lib/treasure";
import { LootRulesEditor } from "./LootRulesEditor";
import { RewardTotals } from "./RewardTotals";
import "./loot.css";

type Props = {
  session: Session;
  monsters: Map<string, Monster>;
  rules: LootRules;
  saveRules: (rules: LootRules) => void;
  update: (patch: Partial<Session>) => void;
};

type Editor = { value?: LootResult; save: (result: LootResult) => void };

function RewardEditor({ editor, close }: { editor: Editor; close: () => void }) {
  const initial = editor.value && normalizeReward(editor.value);
  const [kind, setKind] = useState(initial?.kind === "coin" ? "coin" : "item");
  const [label, setLabel] = useState(initial?.kind === "empty" ? "" : initial?.label ?? "");
  const [quantity, setQuantity] = useState(String(initial?.quantity ?? 1));
  const [detail, setDetail] = useState(initial?.detail ?? "");
  const title = initial ? "Edytuj nagrodę" : "Dodaj nagrodę";
  return <Modal label={title} close={close}>
    <form className="catalog health-form" onSubmit={event => {
      event.preventDefault();
      if (!label.trim()) return;
      editor.save({
        quality:"normal", dexterity:null, ...initial, kind:kind === "coin" ? "coin" : "item",
        label:label.trim(), quantity:Number(quantity), detail:detail.trim(), edited:true, locked:true,
      });
      close();
    }}>
      <header><h2>{title}</h2><button type="button" onClick={close}>Anuluj</button></header>
      <label>Rodzaj nagrody<select value={kind} onChange={event => {
        setKind(event.target.value);
        setLabel(event.target.value === "coin" ? "sz" : "");
        setDetail("");
      }}><option value="item">Przedmiot</option><option value="coin">Monety</option></select></label>
      {kind === "coin" ? <label>Nominał<select value={label} onChange={e=>setLabel(e.target.value)}>
        {coins.map((coin,i)=><option key={coin} value={coin}>{["Miedź","Srebro","Elektron","Złoto","Platyna"][i]} ({coin})</option>)}
      </select></label> : <label>Nazwa przedmiotu<input required value={label} maxLength={150} onChange={e=>setLabel(e.target.value)}/></label>}
      <label>Liczba sztuk<input type="number" min={1} max={1000000000} required value={quantity} onChange={e=>setQuantity(e.target.value)}/></label>
      <label>Opis dla MG<textarea value={detail} onChange={e=>setDetail(e.target.value)} /></label>
      <small>Ręcznie wpisane nagrody są chronione przed przerzutem.</small>
      <button className="start" disabled={!label.trim()}>Zapisz nagrodę</button>
    </form>
  </Modal>;
}

type RowProps = {
  title: string;
  value?: LootResult;
  change: (value: LootResult) => void;
  edit: (editor: Editor) => void;
  reroll?: () => void;
  invalidRoll?: boolean;
  remove?: () => void;
  children?: React.ReactNode;
};

function RewardRow({title, value, change, edit, reroll, invalidRoll, remove, children}: RowProps) {
  return <article className="reward-row" aria-label={title}>
    <div className="reward-info">
      <small>{title}</small>
      {value && <>
        <strong>{rewardName(value)}</strong>
        <small>{value.edited ? "Nagroda MG" : qualityLabel(value.quality)}
          {value.dexterity != null && " · "+(value.test || "Zręczność")+" "+value.dexterity}</small>
        {value.detail && <p>{value.detail}</p>}
      </>}
    </div>
    <div className="reward-controls">
      {value && reroll && <>
        <button aria-pressed={!!value.locked} onClick={()=>change({...value, locked:!value.locked})}>{value.locked ? "Odblokuj" : "Zablokuj"}</button>
        <button disabled={value.locked || invalidRoll} onClick={reroll}>Przerzuć</button>
      </>}
      <button onClick={()=>edit({value, save:change})}>{value ? "Edytuj" : "Wpisz łup"}</button>
      {remove && <button className="text-danger" onClick={remove}>Usuń</button>}
    </div>
    {children}
  </article>;
}

export function LootPanel({session, update, monsters, rules, saveRules}: Props) {
  const [editingRules,setEditingRules] = useState(false);
  const [mode,setMode] = useState("Szybki");
  const [test,setTest] = useState("Zręczność");
  const [custom,setCustom] = useState("");
  const [scores,setScores] = useState<Record<string,string>>({});
  const [editor,setEditor] = useState<Editor | null>(null);
  const {defeated,surviving,xp} = settlement(session);
  const {hoard = [], rewards = []} = session;
  const savedCr=session.hoardCr ?? String(Math.max(0,...defeated.map(a=>challengeRating(a.crLabel))));
  const [cr,setCr] = useState(savedCr);
  useLayoutEffect(()=>setCr(savedCr),[savedCr]);
  const testName = test === "Własny test" ? custom.trim() : test;
  const available = defeated.filter(a=>!a.skipped && !a.loot?.locked);
  const missing = available.filter(a=>!a.loot).length;
  const searching = mode === "Przeszukiwanie";
  const vault = mode === "Skarbiec";

  function changeActor(actor:Combatant, patch:Partial<Combatant>) {
    update({enemies:session.enemies.map(a=>a.id===actor.id ? {...a,...patch} : a)});
  }
  function draw(actor:Combatant, score:number|null, ability?:string) {
    return {...treasure(actor, monsters.get(actor.monsterId ?? ""), score, rules), test:score===null ? undefined : ability || "Zręczność"};
  }
  const testFor=(actor:Combatant)=>groupTest(actor,scores,searching?testName:undefined);
  const invalidGroup=available.some(actor=>!testFor(actor));
  function rollGroup(reroll:boolean) {
    if(invalidGroup) return;
    const enemies = distribute(session.enemies,reroll,actor=>{
      const {score,ability}=testFor(actor)!;
      return draw(actor,score,ability);
    });
    update({enemies});
  }

  function replace(list:LootResult[], index:number, value:LootResult) {
    return list.map((item,i)=>index===i ? value : item);
  }
  return <section className="rewards" aria-label="Rozliczenie walki">
    <div className="reward-stats">
      <div><small>Rundy</small><strong>{session.round}</strong></div>
      <div><small>Pokonani wrogowie</small><strong>{defeated.length}</strong></div>
      <div><small>Pozostali przy życiu</small><strong>{surviving.length}</strong></div>
      <div><small>Zdobyte PD</small><strong>{xp}</strong></div>
    </div>
    {!!surviving.length && <p className="muted">Bez nagród za żywych wrogów · {surviving.map(a=>a.name).join(", ")}</p>}
    {defeated.some(a=>a.xp===undefined) && <p className="muted">Suma pomija przeciwników bez przypisanych PD.</p>}
    <div className="loot-grid">
      <div className="loot-source">
        <div className="loot-head">
          <h2>Łup</h2>
          <button onClick={()=>setEditingRules(true)}>Tabele · {profiles[rules.profile].label}</button>
        </div>
        <div className="loot-modes">{["Szybki","Przeszukiwanie","Skarbiec"].map(m=>
          <button key={m} aria-pressed={mode===m} onClick={()=>setMode(m)}>{m}{m==="Skarbiec" && hoard.length>0 ? " ("+hoard.length+")":""}</button>)}</div>
        {vault ? <>
          <p>Wspólna nagroda za obóz, loch lub bossa. Skarbiec dodaje się do łupu wrogów.</p>
          <div className="reward-controls">
            <label>SW skarbca<input type="number" min="0" max="30" step="any" value={cr} onChange={e=>setCr(e.target.value)}/></label>
            <button className="start" disabled={!validHoardCr(cr) || (hoard.length>0 && hoard.every(h=>h.locked))} onClick={()=>update(rollHoard(hoard,cr))}>
              {hoard.length ? "Przerzuć odblokowane" : "Losuj skarbiec"}
            </button>
          </div>
          {!!hoard.length && <p className="muted">Usunięcie skarbca można cofnąć. Zablokowane nagrody są chronione.
            <button disabled={hoard.some(item=>item.locked)} onClick={()=>update({hoard:[],hoardCr:undefined})}>Usuń skarbiec</button>
          </p>}
          {hoard.map((value,i)=>{
            const change=(item:LootResult)=>update({hoard:replace(hoard,i,item)});
            return <RewardRow key={i} title={"Skarbiec "+(i+1)} value={value} change={change} edit={setEditor}
              invalidRoll={!validHoardCr(cr)} reroll={()=>update(rollHoard(hoard,cr,i))}/>;
          })}
        </> : <>
          {searching ? <>
            <div className="reward-controls">
              <label>Test przeszukiwania<select value={test} onChange={e=>setTest(e.target.value)}>
                {["Zręczność","Śledztwo","Percepcja","Własny test"].map(name=><option key={name}>{name}</option>)}
              </select></label>
              {test==="Własny test" && <label>Nazwa testu<input value={custom} onChange={e=>setCustom(e.target.value)}/></label>}
            </div>
            <p className="muted">Bez testu lub poniżej 10 · słabszy łup. 10–14 · zwykły. Od 15 · lepszy. „Losuj brakujące” używa wpisanych wyników. Puste pole oznacza brak testu.</p>
          </> : <p className="muted">Losowanie bez testu korzysta z puli słabszych nagród. Przerzut zachowuje wynik testu.</p>}
          {invalidGroup && <p role="alert">Uzupełnij nazwę testu i sprawdź, czy wyniki są liczbami całkowitymi.</p>}
          {defeated.length ? <div className="reward-controls">
            <button className="start" disabled={!missing || invalidGroup} onClick={()=>rollGroup(false)}>Losuj brakujące ({missing})</button>
            <button disabled={invalidGroup || !available.some(a=>a.loot)} onClick={()=>rollGroup(true)}>Przerzuć odblokowane</button>
          </div> : <p>Brak pokonanych wrogów. Możesz dodać nagrodę MG lub skarbiec.</p>}
          {defeated.map(actor=>{
            if (actor.skipped) return <div key={actor.id} className="reward-row"><span>{actor.name} · pominięto</span>
              <button onClick={()=>changeActor(actor,{skipped:false})}>Przywróć do losowania</button></div>;
            const score=scores[actor.id]??"";
            const change=(loot:LootResult)=>changeActor(actor,{loot});
            return <RewardRow key={actor.id} title={actor.name} value={actor.loot} change={change} edit={setEditor}
              reroll={()=>change(draw(actor,actor.loot?.dexterity??null,actor.loot?.test))}>
              {!actor.loot?.locked && <div className="reward-controls search-actions">
                {searching && <>
                  <label>Wynik<input type="number" aria-label={"Wynik · "+actor.name} value={score}
                    onChange={e=>setScores({...scores,[actor.id]:e.target.value})}/></label>
                  <button disabled={!score || !testName || !Number.isSafeInteger(Number(score))} onClick={()=>change(draw(actor,Number(score),testName))}>Losuj z testem</button>
                </>}
                {(searching || !actor.loot) && <button onClick={()=>change(draw(actor,null))}>Bez testu</button>}
                <button className="ghost" onClick={()=>changeActor(actor,{skipped:true,loot:undefined})}>Pomiń przeciwnika</button>
              </div>}
            </RewardRow>;
          })}
        </>}
      </div>
      <aside className="reward-summary">
        <RewardTotals session={session} split={shares=>update({shares})} />
        <h3>Nagrody MG</h3>
        <button onClick={()=>setEditor({save:value=>update({rewards:[...rewards,value]})})}>Dodaj nagrodę</button>
        {rewards.map((value,i)=><RewardRow key={i} title={"Nagroda "+(i+1)} value={value} edit={setEditor}
          change={item=>update({rewards:replace(rewards,i,item)})}
          remove={()=>update({rewards:rewards.filter((_,index)=>index!==i)})}/>)}
      </aside>
    </div>
    {editingRules && <LootRulesEditor rules={rules} save={saveRules} close={()=>setEditingRules(false)} />}
    {editor && <RewardEditor editor={editor} close={()=>setEditor(null)}/>}
  </section>;
}
