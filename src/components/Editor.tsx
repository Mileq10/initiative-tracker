import {useEffect,useState} from "react";
import App from "../App";
import {downloadText,loadStore,parseStoreBackup,saveStore,storedText,type Store} from "../lib/storage";

type Access = "checking" | "busy" | "unavailable" | {raw:string|null;initial?:Store};

export function Editor(){
  const [access,setAccess]=useState<Access>("checking");
  useEffect(()=>{
    let disposed=false;
    let unlock:(()=>void)|undefined;
    function enter(){
      if(disposed) return;
      try {
        const raw=storedText();
        try {setAccess({raw,initial:loadStore(raw)})}
        catch {setAccess({raw})}
      } catch {setAccess("unavailable")}
    }
    function release(){disposed=true;unlock?.()}
    function restore(e:PageTransitionEvent){if(e.persisted) location.reload()}
    window.addEventListener("pagehide",release);
    window.addEventListener("pageshow",restore);
    // React development mode replays effects. Never request a lock for a discarded mount.
    queueMicrotask(()=>{
      if(disposed) return;
      if(!navigator.locks){enter();return}
      void navigator.locks.request("dnd-tracker-v2-editor",{ifAvailable:true},lock=>{
        if(disposed) return;
        if(!lock){setAccess("busy");return}
        enter();
        return new Promise<void>(resolve=>{unlock=resolve});
      }).catch(()=>{if(!disposed) setAccess("unavailable")});
    });
    return ()=>{
      release();
      window.removeEventListener("pagehide",release);
      window.removeEventListener("pageshow",restore);
    };
  },[]);
  if(typeof access==="object" && access.initial) return <App initial={access.initial} raw={access.raw}/>;
  if(access==="checking") return <p role="status">Wczytywanie kampanii…</p>;
  return <main className="storage-panel">
    <h1>Tracker inicjatywy</h1>
    {access==="busy" ? <>
      <h2>Inna karta MG jest otwarta</h2>
      <p>Kontynuuj w pierwszej karcie albo zamknij ją i spróbuj ponownie. Drugi ekran otworzysz w trakcie walki przyciskiem „Ekran graczy”.</p>
    </> : access==="unavailable" ?
      <p role="alert">Brak dostępu do pamięci przeglądarki. Sprawdź ustawienia danych witryny. Zapis jest wstrzymany.</p> :
      <Recovery raw={access.raw}/>}
    <button onClick={()=>location.reload()}>Spróbuj ponownie</button>
  </main>;
}

function Recovery({raw}:{raw:string|null}){
  const [backup,setBackup]=useState<Store>();
  const [error,setError]=useState("");
  async function read(file:File){
    setError("");
    setBackup(undefined);
    try {setBackup(parseStoreBackup(await file.text()))}
    catch {setError("Nie można wczytać tej kopii. Wybierz inny plik JSON.")}
  }
  function restore(){
    if(!backup) return;
    try {
      saveStore(backup,raw);
      location.reload();
    } catch {setError("Zapis się zmienił lub nie ma miejsca na kopię. Nie zastąpiono danych.")}
  }
  return <>
    <h2>Zapis lokalny wymaga odzyskania</h2>
    <p role="alert">Nie udało się odczytać kampanii. Automatyczny zapis jest wstrzymany. Oryginał pozostał w przeglądarce.</p>
    {raw!==null && <button onClick={()=>downloadText(raw,"tracker-oryginal")}>Pobierz oryginalny zapis</button>}
    <label>Wybierz poprawną kopię JSON
      <input type="file" accept=".json,application/json" onChange={e=>{const file=e.target.files?.[0];if(file) void read(file)}}/>
    </label>
    {backup && <>
      <p>Kampanie w kopii — {backup.campaigns.map(c=>c.name).join(", ")}. Przywrócenie zastąpi lokalny zapis.</p>
      <button className="start" onClick={restore}>Zastąp zapis wybraną kopią</button>
    </>}
    {error && <p role="alert">{error}</p>}
  </>;
}
