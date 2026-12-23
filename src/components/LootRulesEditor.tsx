import {useState} from "react";
import type {LootRules} from "../types";
import {TYPE_PL} from "../lib/labels";
import {profiles, validEntry} from "../lib/treasure";
import {Modal} from "./Modal";

type Props={rules:LootRules; close:()=>void; save:(value:LootRules)=>void};
type Table=LootRules["tables"][number];

export function LootRulesEditor({rules,close,save}:Props) {
  const [profile,setProfile]=useState(rules.profile);
  const [tables,setTables]=useState(rules.tables);
  function patch(index:number,fields:Partial<Table>) {
    setTables(tables.map((t,i)=>index===i?{...t,...fields}:t));
  }
  const cleaned=tables.map(t=>({...t,entries:t.entries.map(s=>s.trim()).filter(Boolean)}));
  const invalid=cleaned.some(t=>!t.entries.length || !t.entries.every(validEntry));
  const duplicate=tables.some((t,i)=>tables.findIndex(v=>v.scope===t.scope && v.quality===t.quality)!==i);
  return <Modal label="Tabele kampanii" close={close}>
    <form className="catalog health-form" onSubmit={e=>{e.preventDefault();save({profile,tables:cleaned});close();}}>
      <header><h2>Tabele kampanii</h2><button type="button" onClick={close}>Anuluj</button></header>
      <label>Hojność kampanii<select value={profile} onChange={e=>setProfile(e.target.value as LootRules["profile"])}>
        {Object.entries(profiles).map(([id,p])=><option key={id} value={id}>{p.label}</option>)}
      </select></label>
      <small>Profil zmienia szanse i ilość łupu w domyślnych tabelach stworzeń. Zapisane wyniki pozostają bez zmian.</small>
      <h3>Własne tabele MG</h3>
      <small>Wpisz jeden wynik w wierszu, np. „11 sz”, „2 × Perła” lub „-” dla pustego wyniku. Każdy wiersz ma równą szansę. Tabela typu ma pierwszeństwo przed ogólną. Własne wyniki zastępują domyślne.</small>
      {tables.map((table,i)=><fieldset key={i} className="custom-loot">
        <legend>Tabela {i+1}</legend>
        <label>Typ stworzenia<select value={table.scope} onChange={e=>patch(i,{scope:e.target.value})}>
          <option value="all">Wszystkie typy</option>
          {Object.entries(TYPE_PL).map(([type,label])=><option value={type} key={type}>{label}</option>)}
        </select></label>
        <label>Jakość<select value={table.quality} onChange={e=>patch(i,{quality:e.target.value as Table["quality"]})}>
          <option value="any">Dowolna</option><option value="weak">Słabsza</option>
          <option value="normal">Zwykła</option><option value="good">Lepsza</option>
        </select></label>
        <label>Wyniki<textarea rows={4} value={table.entries.join("\n")} onChange={e=>patch(i,{entries:e.target.value.split("\n")})}/></label>
        <button type="button" onClick={()=>setTables(tables.filter((_,index)=>index!==i))}>Usuń tabelę</button>
      </fieldset>)}
      <button type="button" onClick={()=>setTables([...tables,{scope:"all",quality:"any",entries:[""]}])}>Dodaj tabelę</button>
      {invalid && <small>Uzupełnij każdą tabelę. Limit wiersza to 150 znaków i od 1 do 1 000 000 sztuk.</small>}
      {duplicate && <small>Wybierz inną parę typu i jakości dla powtarzających się tabel.</small>}
      <button className="start" disabled={invalid || duplicate}>Zapisz ustawienia łupu</button>
    </form>
  </Modal>;
}
