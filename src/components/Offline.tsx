import {useEffect,useRef,useState} from "react";

type InstallEvent=Event & {prompt:()=>Promise<void>};
export function Offline({fight,backup}:{fight:boolean;backup:()=>void}){
  const [ready,setReady]=useState(false);
  const [online,setOnline]=useState(navigator.onLine);
  const [error,setError]=useState(false);
  const [busy,setBusy]=useState(false);
  const [waiting,setWaiting]=useState<ServiceWorker|null>(null);
  const [installer,setInstaller]=useState<InstallEvent|null>(null);
  const updating=useRef(false);
  const playing=useRef(fight);
  playing.current=fight;

  useEffect(()=>{
    if(!import.meta.env.PROD || !("serviceWorker" in navigator)) return;
    const sw=navigator.serviceWorker;
    let registration:ServiceWorkerRegistration|undefined;
    let disposed=false;
    function status(){sw.controller?.postMessage("status")}
    function refresh(){
      if(updating.current && !playing.current) location.reload();
      else status();
    }
    function check(){
      setOnline(navigator.onLine);
      status();
      if(navigator.onLine) registration?.update().catch(()=>{});
    }
    function receive(event:MessageEvent){
      if(typeof event.data?.ready==="boolean") setReady(event.data.ready);
      if(event.data?.busy){setBusy(true);updating.current=false}
    }
    function install(event:Event){event.preventDefault();setInstaller(event as InstallEvent)}
    function watch(){
      const worker=registration?.installing;
      const inspect=()=>{
        if(disposed) return;
        setWaiting(registration?.waiting??null);
        if(worker?.state==="redundant" && !sw.controller) setError(true);
      };
      worker?.addEventListener("statechange",inspect);
      inspect();
    }
    sw.addEventListener("controllerchange",refresh);
    sw.addEventListener("message",receive);
    window.addEventListener("online",check);
    window.addEventListener("offline",check);
    window.addEventListener("beforeinstallprompt",install);
    status();
    sw.register(import.meta.env.BASE_URL+"sw.js",{updateViaCache:"none"}).then(reg=>{
      if(disposed) return;
      registration=reg;
      reg.addEventListener("updatefound",watch);
      watch();
      status();
    }).catch(()=>setError(true));
    return ()=>{
      disposed=true;
      registration?.removeEventListener("updatefound",watch);
      sw.removeEventListener("controllerchange",refresh);
      sw.removeEventListener("message",receive);
      window.removeEventListener("online",check);
      window.removeEventListener("offline",check);
      window.removeEventListener("beforeinstallprompt",install);
    };
  },[]);
  if(!import.meta.env.PROD) return null;
  const supported="serviceWorker" in navigator;
  return <div className="offline-bar">
    <span role="status">{!online && "Bez sieci · "}{ready?"Gotowe offline":error || !supported?"Tryb offline niedostępny":"Przygotowanie offline…"}</span>
    <span>Dane lokalne</span>
    <button className="ghost" onClick={backup}>Kopia JSON</button>
    {installer && <button onClick={()=>{void installer.prompt();setInstaller(null)}}>Zainstaluj</button>}
    {waiting && (fight ? <span>Aktualizacja po walce</span> :
      <button onClick={()=>{updating.current=true;setBusy(false);waiting.postMessage("activate")}}>Zastosuj aktualizację</button>)}
    {busy && <span>Zamknij pozostałe okna trackera i ponów próbę.</span>}
  </div>;
}
