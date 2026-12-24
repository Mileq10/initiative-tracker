import { useEffect, useState } from "react";
import type { Campaign, Session } from "../types";
import {hasDraft,matchesFolder,searchFolders} from "../lib/folders";
import {Modal} from "./Modal";

type Props = {
  campaigns: Campaign[];
  live: Record<string,Session>;
  activeCampaignId: string;
  activeSessionId: string;
  open: boolean;
  onClose: () => void;
  onSelectSession: (campaignId: string, sessionId: string) => void;
  onLoadEncounter: (campaignId: string, sessionId: string, encounterId: string) => void;
  onDeleteEncounter: (campaignId: string, sessionId: string, encounterId: string) => void;
  onAddCampaign: (name: string) => void;
  onAddSession: (campaignId: string, name: string) => void;
  onRename: (campaignId:string,sessionId:string|undefined,name:string)=>void;
  onNewEncounter: () => void;
};

type Editor = {title:string; value:string; save:(value:string)=>void; creating?:boolean};

export function NavTree({
  campaigns,live,activeCampaignId,activeSessionId,open,onClose,onSelectSession,
  onLoadEncounter,onDeleteEncounter,onAddCampaign,onAddSession,onRename,onNewEncounter,
}: Props) {
  const [query,setQuery] = useState("");
  const [editor,setEditor] = useState<Editor | null>(null);
  const [expanded,setExpanded] = useState<Record<string,boolean>>({});
  const [searchOpen,setSearchOpen] = useState<Record<string,boolean>>({});
  const searching = Boolean(query.trim());
  const folders = searchFolders(campaigns,live,query);

  useEffect(()=>{
    setExpanded(current=>({...current,[activeCampaignId]:true,[activeSessionId]:true}));
    setQuery("");
  },[activeCampaignId,activeSessionId]);

  function isOpen(id:string) {
    return searching ? searchOpen[id] !== false : !!expanded[id];
  }
  function toggle(id:string) {
    const next = !isOpen(id);
    (searching ? setSearchOpen : setExpanded)(current=>({...current,[id]:next}));
  }
  function rename(name:string,campaignId:string,sessionId?:string) {
    const title = sessionId ? "Zmień nazwę sesji" : "Zmień nazwę kampanii";
    return <button className="folder-icon" aria-label={title+" · "+name} title={title}
      onClick={()=>setEditor({title,value:name,save:value=>onRename(campaignId,sessionId,value)})}>✎</button>;
  }
  function select(cid:string,sid:string) {
    setExpanded(current=>({...current,[cid]:true,[sid]:true}));
    setQuery("");
    onSelectSession(cid,sid);
    onClose();
  }

  return <>
    {open && <button className="nav-backdrop" aria-label="Zamknij kampanie" onClick={onClose}/>}
    <aside aria-label="Kampanie i sesje" className={`nav-tree ${open ? "open" : ""}`}
      onKeyDown={e=>{if(e.key==="Escape" && open && !query) onClose();}}>
      <div className="nav-tree-head">
        <h2>Kampanie</h2>
        <button className="ghost nav-close" onClick={onClose}>Zamknij</button>
      </div>
      <input type="search" aria-label="Szukaj kampanii, sesji lub potyczki" placeholder="Szukaj w kampaniach…"
        value={query} onChange={e=>{setQuery(e.target.value);setSearchOpen({});}}/>
      <div className="nav-folders">
        {!folders.length && <p className="nav-empty" role="status">Brak wyników. Spróbuj innej nazwy.</p>}
        {folders.map(c=>{
          const active=c.id===activeCampaignId;
          return <section key={c.id} className={active?"nav-folder active":"nav-folder"}>
            <div className="folder-row">
              <button className="folder-name" aria-expanded={isOpen(c.id)} onClick={()=>toggle(c.id)}>
                <span aria-hidden="true">{isOpen(c.id)?"▾":"▸"}</span>{c.name}
              </button>
              {rename(c.name,c.id)}
            </div>
            {isOpen(c.id) && <div className="nav-children">
              {c.sessions.map(game=>{
                const current=active && game.id===activeSessionId;
                const state=live[game.id];
                const draft=state && !state.encounterId && hasDraft(state,game);
                return <section key={game.id} className={current?"nav-folder session active":"nav-folder session"}>
                  <div className="folder-row">
                    <button className="folder-icon" aria-expanded={isOpen(game.id)}
                      aria-label={(isOpen(game.id)?"Zwiń ":"Rozwiń ")+game.name} onClick={()=>toggle(game.id)}>
                      {isOpen(game.id)?"▾":"▸"}
                    </button>
                    <button className="folder-name" aria-current={current?"true":undefined}
                      onClick={()=>select(c.id,game.id)}>{game.name}</button>
                    {rename(game.name,c.id,game.id)}
                  </div>
                  {isOpen(game.id) && <div className="nav-children">
                    {draft && (!searching || [c.name,game.name,state.encounterName].some(name=>matchesFolder(name,query))) &&
                      <button className={current?"nav-leaf current":"nav-leaf"} onClick={()=>select(c.id,game.id)}>
                        {state.encounterName || "Nowa potyczka"}<small>Przygotowanie</small>
                      </button>}
                    {game.encounters.map(entry=>{
                      const selected=state?.encounterId===entry.id;
                      const snapshot=entry.snapshot;
                      const status=!snapshot?"Szablon":snapshot.phase==="ended"?"Wynik":snapshot.turnsStarted?"Walka":"Inicjatywa";
                      return <div key={entry.id} className="nav-leaf-row">
                        <button className={`nav-leaf ${current && selected?"current":""} ${entry.played?"played":""}`}
                          aria-current={current && selected?"page":undefined}
                          onClick={()=>selected ? select(c.id,game.id) : onLoadEncounter(c.id,game.id,entry.id)}>
                          {selected ? state.encounterName || entry.name : entry.name}
                          <small>{status}{snapshot ? " · R"+snapshot.round+" · "+new Date(entry.savedAt).toLocaleDateString("pl-PL") : ""}</small>
                        </button>
                        <button className="nav-delete" aria-label={"Usuń "+entry.name} title="Usuń potyczkę"
                          onClick={()=>onDeleteEncounter(c.id,game.id,entry.id)}>×</button>
                      </div>;
                    })}
                    {current && !draft && !state?.encounterId && !searching &&
                      <button className="nav-leaf current" onClick={()=>select(c.id,game.id)}>Nowa potyczka<small>Przygotowanie</small></button>}
                    {!current && !draft && !game.encounters.length && <p className="nav-empty">Brak potyczek</p>}
                    {current && (draft || state?.encounterId) && <button className="folder-add" onClick={onNewEncounter}>+ Nowa potyczka</button>}
                  </div>}
                </section>;
              })}
              <button className="folder-add" onClick={()=>setEditor({title:"Nowa sesja",value:"",creating:true,
                save:value=>onAddSession(c.id,value)})}>+ Nowa sesja</button>
            </div>}
          </section>;
        })}
      </div>
      <button onClick={()=>setEditor({title:"Nowa kampania",value:"",creating:true,save:onAddCampaign})}>+ Nowa kampania</button>
    </aside>
    {editor && <Modal label={editor.title} close={()=>setEditor(null)}>
      <form className="confirm-dialog folder-editor" onSubmit={e=>{
        e.preventDefault();
        if (!editor.creating && !editor.value.trim()) return;
        editor.save(editor.value.trim());
        setEditor(null);
        setQuery("");
        if (editor.creating) onClose();
      }}>
        <h2>{editor.title}</h2>
        <label>Nazwa<input autoFocus onFocus={e=>e.target.select()} value={editor.value}
          placeholder={editor.creating?"Pusta nazwa nada kolejny numer":undefined}
          onChange={e=>setEditor({...editor,value:e.target.value})}/></label>
        <div className="confirm-actions">
          <button type="button" onClick={()=>setEditor(null)}>Anuluj</button>
          <button className="start" disabled={!editor.creating && !editor.value.trim()}>{editor.creating?"Utwórz":"Zapisz"}</button>
        </div>
      </form>
    </Modal>}
  </>;
}
