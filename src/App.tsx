import {hasDraft,renameFolder} from "./lib/folders";
import { encounterView, stageLabels, type Stage } from "./lib/stages";
import { settlement } from "./lib/loot";
import {Offline} from "./components/Offline";
import {CampaignHistory,EncounterTools} from "./components/Encounters";
import {cleared,reinforce,startRound} from "./lib/encounters";
import { ScreenControl } from "./components/Screen";
import { standardRules } from "./lib/treasure";
import {EffectsEditor, Reminders} from "./components/Effects";
import {moveTurn} from "./lib/effects";
import { AreaDamage, HealthEditor, DeathSaves } from "./components/Health";
import { changeHealth, type HealthChange } from "./lib/health";
import { habitats, matches, nextName, rollBatch } from "./lib/bestiary";
import { Modal } from "./components/Modal";
import { putSession, record, template, travel } from "./lib/history";
import { useLayoutEffect, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { HpControls } from "./components/HpControls";
import { LootPanel } from "./components/LootPanel";
import { MonsterSheet } from "./components/MonsterSheet";
import { NavTree } from "./components/NavTree";
import {
  buildOrder,
  combatOrders,
  dexMod,
  difficultyLabel,
  encounterMultiplier,
  livingThenDead,
  monsterDifficulty,
  nextTurnId,
  randomEncounter,
  rollD20,
  uid,
} from "./lib/combat";
import { creatureLabel, typeLabel } from "./lib/labels";
import { blankGameSession, blankSession, downloadStore, type Store, StoreConflict, parseStoreBackup, saveStore } from "./lib/storage";
import type {
  Campaign,
  Combatant,
  GameSession,
  Monster,
  PartyMember,
  Session,
  Settings,
  Side,
  SideSettings,
  StatKey,
} from "./types";
import { DEFAULT_SETTINGS, PLAYER_COLORS } from "./types";

const STAT_LABELS: Record<StatKey, string> = {
  hp: "Punkty wytrzymałości",
  ac: "Klasa pancerza",
  initBonus: "Premia do inicjatywy",
  level: "Poziom",
};

type EditTarget =
  | { kind: "party"; id: string }
  | { kind: "combatant"; id: string };

export default function App({initial,raw}:{initial:Store;raw:string|null}) {
  const [monsters, setMonsters] = useState<Monster[]>([]);
  const [store, setStore] = useState(initial);
  const lastSaved=useRef(raw);
  const [conflict,setConflict]=useState(false);
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [minCr,setMinCr] = useState("");
  const [maxCr,setMaxCr] = useState("");
  const [habitat,setHabitat] = useState("");
  const [collection,setCollection] = useState("");
  const [quantity,setQuantity] = useState("1");
  const count = Math.min(99, Math.max(1, Math.floor(Number(quantity) || 1)));
  const [rollMode,setRollMode] = useState("individual");
  const [manual,setManual] = useState("10");
  const [sheetId,setSheetId] = useState("");
  const [wide,setWide] = useState(window.innerWidth >= 1200);
  useEffect(()=>{
    function resize(){setWide(window.innerWidth >= 1200)}
    window.addEventListener("resize",resize);
    return ()=>window.removeEventListener("resize",resize);
  },[]);
  const levels = useMemo(()=>Array.from(new Map(monsters.map(m=>[m.cr,m.crLabel]))).sort(([a],[b])=>a-b),[monsters]);
  const [difficultyFilter, setDifficultyFilter] = useState("all");
  const [pendingConfirm, setPendingConfirm] = useState<null | { title: string; confirmLabel: string; onConfirm: () => void }>(null);
  const [selected, setSelected] = useState<Monster | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<"party" | "enemies" | "look">("party");
  const [partyOpen, setPartyOpen] = useState(false);
  const [bestiaryOpen, setBestiaryOpen] = useState(false);
  const [prepBestiaryOpen, setPrepBestiaryOpen] = useState(true);
  const [editTarget, setEditTarget] = useState<EditTarget | null>(null);
  const [partyForm, setPartyForm] = useState({
    name: "",
    maxHp: 20,
    ac: 14,
    initBonus: 2,
    level: 3,
    color: PLAYER_COLORS[0],
    notes: "",
  });
  const [customForm, setCustomForm] = useState({ name: "", hp: 10, ac: 12, dex: 12, npc: false });
  const [joinDraft, setJoinDraft] = useState<Record<string, string>>({});
  const [loadError, setLoadError] = useState("");
  const [navOpen, setNavOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [playedPrompt, setPlayedPrompt] = useState(false);
  const playedDeclined = useRef(false);
  const importInput = useRef<HTMLInputElement>(null);

  const campaign = store.campaigns.find((item) => item.id === store.activeCampaignId) ?? store.campaigns[0];
  const gameSession =
    campaign.sessions.find((item) => item.id === store.activeSessionId) ?? campaign.sessions[0] ?? blankGameSession();
  const session = store.sessions[gameSession.id] ?? blankSession();
  const party = session.roster ?? campaign.party;
  const savedEncounterId = session.encounterId;
  const [saveError, setSaveError] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const settings = store.settings;
  const fight = session.phase === "fight";
  const ended = session.phase === "ended";
  const onBoard = fight || ended;
  const [selectedStage, setSelectedStage] = useState<Stage | null>(null);
  const { stage, view, preparing, initiativeEditor, board, combat } = encounterView(session, selectedStage);

  function navigate(next: Stage) {
    if (next === view) return;
    setSelectedStage(next === stage ? null : next);
    setSheetId("");
    setBestiaryOpen(false);
    setNavOpen(false);
    setToast("");
  }

  useLayoutEffect(() => {
    setSelectedStage(null);
  }, [gameSession.id, session.encounterId, stage]);

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}monsters.json`)
      .then((res) => {
        if (!res.ok) throw new Error("Nie udało się wczytać bestiariusza");
        return res.json() as Promise<Monster[]>;
      })
      .then(setMonsters)
      .catch((error: Error) => setLoadError(error.message));
  }, []);

  useEffect(() => {
    try {
      lastSaved.current=saveStore(store,lastSaved.current);
      setSaveError(false);
    } catch(error) {
      if(error instanceof StoreConflict) setConflict(true);
      else setSaveError(true);
    }
  }, [store]);

  function rewind(direction: "undo" | "redo") {
    setPlayedPrompt(false);
    playedDeclined.current = false;
    setToast("");
    setJoinDraft({});
    setStore(current => putSession(current, gameSession.id, travel(current.sessions[gameSession.id], direction)));
  }

  useEffect(() => {
    if (!board || pendingConfirm || historyOpen || selected || partyOpen || settingsOpen || editTarget || bestiaryOpen || playedPrompt) return;
    function shortcut(event: KeyboardEvent) {
      if (event.repeat || navOpen || document.querySelector("dialog[open],details[open],.card-menu-panel")) return;
      if (event.target instanceof Element && event.target.closest("input,textarea,select,[contenteditable]")) return;
      const key=event.key.toLowerCase();
      if ((event.metaKey || event.ctrlKey) && !event.altKey && key==="z") {
        event.preventDefault();
        rewind(event.shiftKey ? "redo" : "undo");
      } else if (!event.metaKey && !event.ctrlKey && !event.altKey) {
        if (key==="?") setShortcuts(true);
        if (turnsOpen && (key==="n" || key==="p")) {
          event.preventDefault();
          advance(key==="n"?1:-1);
        }
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  });

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  function notify(message: string) {
    setToast(message);
  }

  function exportBackup() {
    downloadStore(store);
    setSettingsOpen(false);
    notify("Rozpoczęto pobieranie kopii JSON");
  }

  async function importBackup(file: File) {
    try {
      const next = parseStoreBackup(await file.text());
      setPendingConfirm({
        title: "Import zastąpi kampanie, potyczki, drużynę, bieżącą walkę i ustawienia. Kontynuować?",
        confirmLabel: "Importuj",
        onConfirm: () => {
          setStore(next);
          setJoinDraft({});
          setPlayedPrompt(false);
          playedDeclined.current = false;
          setSelected(null);
          setEditTarget(null);
          setPartyOpen(false);
          setSettingsOpen(false);
          setBestiaryOpen(false);
          notify("Zaimportowano dane z pliku JSON");
        },
      });
    } catch (error) {
      notify(error instanceof Error ? error.message : "Nie udało się zaimportować pliku");
    }
  }

  const monsterById = useMemo(() => new Map(monsters.map((monster) => [monster.id, monster])), [monsters]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const results = monsters.filter((monster) => {
      if (q && !matches(monster,q)) return false;
      if (collection === "fav" && !store.favorites?.includes(monster.id)) return false;
      if (collection === "recent" && !store.recent?.includes(monster.id)) return false;
      if (habitat === "unknown" && Object.values(habitats).some(names=>names.includes(monster.name))) return false;
      if (habitat && habitat !== "unknown" && !habitats[habitat].includes(monster.name)) return false;
      if (typeFilter !== "all" && monster.type !== typeFilter) return false;
      if ((minCr && monster.cr < Number(minCr)) || (maxCr && monster.cr > Number(maxCr))) return false;
      if (party.length && difficultyFilter !== "all" && monsterDifficulty(monster.xp, party) !== difficultyFilter) return false;
      return true;
    });
    const recent = store.recent ?? [];
    return collection === "recent" ? results.sort((a,b)=>recent.indexOf(a.id)-recent.indexOf(b.id)) : results;
  }, [monsters, query, typeFilter, minCr, maxCr, difficultyFilter, party, habitat, collection, store.favorites, store.recent]);

  const { initiative, order } = useMemo(() => {
    const built = buildOrder(session.enemies, party, session.joined, session.tieOrder).map((combatant) => {
      if (combatant.side === "player") {
        const member = party.find((item) => item.id === combatant.partyId);
        return member
          ? { ...combatant, hp: member.hp, maxHp: member.maxHp, color: member.color, ac: member.ac, notes: member.notes }
          : combatant;
      }
      const enemy = session.enemies.find((item) => item.id === combatant.id);
      return enemy
        ? {
            ...combatant,
            hp: enemy.hp,
            maxHp: enemy.maxHp,
            side: enemy.side,
            color: enemy.side === "npc" ? settings.npcColor : enemy.color,
            notes: enemy.notes,
            loot: enemy.loot,
          }
        : combatant;
    });
    return combatOrders(built);
  }, [session.enemies, party, session.joined, session.tieOrder, settings.npcColor]);


  const waitingPlayers = party.filter((member) => session.joined[member.id] === undefined);
  const joinedCount = party.length - waitingPlayers.length;
  const foes = session.enemies.filter((enemy) => enemy.side !== "npc");
  const livingFoes = foes.filter((enemy) => enemy.hp > 0);
  const enemiesReady = foes.length > 0 && foes.every((enemy) => enemy.initiative !== null) && livingFoes.length > 0;
  const canStart = session.phase === "prep" && livingFoes.length > 0;
  const canBeginTurns = party.length === 0 || joinedCount > 0;
  const turnsOpen = combat && !(session.waves && cleared(session));
  const [rosterOpen,setRosterOpen] = useState(false);

  const difficultyParty =
    joinedCount > 0 && (fight || ended) ? party.filter((member) => session.joined[member.id] !== undefined) : party;
  const rawXp = foes.reduce((sum, enemy) => sum + (enemy.xp ?? 0), 0);
  const adjustedXp = Math.round(rawXp * encounterMultiplier(foes.length, difficultyParty.length));
  const types = useMemo(() => [...new Set(monsters.map((monster) => monster.type))].sort(), [monsters]);
  const activeCombatant = order.find((item) => item.id === session.turnId);

  function patchStore(updater: (current: typeof store) => typeof store) {
    setStore(updater);
  }

  function updateCampaign(patch: Partial<Campaign> | ((current: Campaign) => Campaign)) {
    patchStore((current) => ({
      ...current,
      campaigns: current.campaigns.map((item) => {
        if (item.id !== campaign.id) return item;
        return typeof patch === "function" ? patch(item) : { ...item, ...patch };
      }),
    }));
  }

  function updateSession(patch: Partial<Session> | ((current: Session) => Session)) {
    patchStore((current) => {
      const existing = current.sessions[gameSession.id] ?? blankSession();
      const next = typeof patch === "function" ? patch(existing) : { ...existing, ...patch };
      return putSession(current, gameSession.id, record(existing, next));
    });
  }

  function updateGameSession(patch: Partial<GameSession> | ((current: GameSession) => GameSession)) {
    updateCampaign((current) => ({
      ...current,
      sessions: current.sessions.map((item) => {
        if (item.id !== gameSession.id) return item;
        return typeof patch === "function" ? patch(item) : { ...item, ...patch };
      }),
    }));
  }

  function setParty(updater: (current: PartyMember[]) => PartyMember[]) {
    if (session.roster) {
      updateSession(current => ({...current, roster: updater(current.roster ?? campaign.party)}));
    } else updateCampaign((current) => ({ ...current, party: updater(current.party) }));
  }

  function addMonster(monster: Monster, count: number, asNpc = false) {
    const groupId = rollMode === "shared" ? uid("group") : undefined;
    const start = Number(nextName(monster.name, session.enemies).split(" ").at(-1));
    const added: Combatant[] = Array.from({ length: count }, (_, index) => ({
      id: uid("enemy"), groupId,
      side: asNpc ? "npc" : "enemy",
      name: monster.name + " " + (start + index),
      monsterId: monster.id,
      maxHp: monster.hp,
      hp: monster.hp,
      ac: monster.ac,
      dex: monster.dex,
      initBonus: dexMod(monster.dex),
      initiative: rollMode === "manual" ? Number(manual) : null,
      crLabel: monster.crLabel,
      xp: monster.xp,
      notes: "",
      color: asNpc ? settings.npcColor : undefined,
    }));
    const batch = fight || groupId ? rollBatch(added) : added;
    patchStore(current => ({...current, recent:[monster.id,...(current.recent ?? []).filter(id=>id!==monster.id)].slice(0,20)}));
    updateSession(current=>reinforce(current,batch));
    setQuantity("1");
    setRollMode("individual");
    setSelected(null);
    notify(count === 1 ? `Dodano ${added[0].name}` : `Dodano ${count} × ${monster.name}`);
  }

  function addCustom() {
    if (!customForm.name.trim() || !Number.isSafeInteger(customForm.hp) || customForm.hp<1) return;
    const enemy: Combatant = {
      id: uid("enemy"),
      side: customForm.npc ? "npc" : "enemy",
      name: customForm.name.trim(),
      maxHp: customForm.hp,
      hp: customForm.hp,
      ac: customForm.ac,
      dex: customForm.dex,
      initBonus: dexMod(customForm.dex),
      initiative: fight ? rollD20() + dexMod(customForm.dex) : null,
      notes: "",
      color: customForm.npc ? settings.npcColor : undefined,
    };
    updateSession(current=>reinforce(current,[enemy]));
    setCustomForm({ name: "", hp: 10, ac: 12, dex: 12, npc: false });
    notify(`Dodano ${enemy.name}`);
  }

  function foesCleared(enemies: Combatant[]) {
    const foes = enemies.filter((enemy) => enemy.side !== "npc");
    return foes.length > 0 && foes.every((enemy) => enemy.hp <= 0);
  }

  function encounterAlreadyPlayed() {
    if (savedEncounterId) {
      return Boolean(gameSession.encounters.find((item) => item.id === savedEncounterId)?.played);
    }
    return Boolean(session.played);
  }

  function considerPlayedPrompt(enemies: Combatant[]) {
    if (!foesCleared(enemies)) {
      playedDeclined.current = false;
      return;
    }
    if (encounterAlreadyPlayed() || playedDeclined.current || playedPrompt) return;
    setPlayedPrompt(true);
  }

  function markEncounterPlayed() {
    patchStore(current => putSession(current, gameSession.id, {...current.sessions[gameSession.id], played:true}));
    setPlayedPrompt(false);
  }

  function declinePlayedPrompt() {
    playedDeclined.current = true;
    setPlayedPrompt(false);
  }

  function finishIfWiped(enemies: Combatant[]) {
    if(session.waves) return false;
    const wiped = foesCleared(enemies);
    if (wiped && session.phase === "fight") {
      updateSession((current) => ({
        ...current,
        enemies,
        phase: "ended",
        turnId: null,
      }));
      notify("Wszyscy wrogowie pokonani");
    }
    considerPlayedPrompt(enemies);
    return wiped && session.phase === "fight";
  }

  const [healthId,setHealthId] = useState("");
  const [effectEditor,setEffectEditor] = useState<{actor:string; selected?:string} | null>(null);
  const noticeRef = useRef<HTMLDivElement>(null);
  const [shortcuts,setShortcuts] = useState(false);
  const effectActor=order.find(a=>a.id===effectEditor?.actor);
  const [areaOpen,setAreaOpen] = useState(false);
  const healthActor = order.find(c=>c.id===healthId);
  function canChange(actor:Combatant) {
    const group = actor.side==="player"?settings.party:settings.enemies;
    return group.stats.hp && group.hpControls;
  }
  function applyHealth(changes:HealthChange[]) {
    const next = changeHealth(session,changes);
    updateSession(()=>next);
    if (next.phase !== session.phase) {
      considerPlayedPrompt(next.enemies);
      notify(next.phase==="ended"?"Wszyscy wrogowie pokonani":"Wznowiono walkę");
    }
    setHealthId("");
    setAreaOpen(false);
  }

  function setCombatantHp(actor:Combatant,hp:number) {
    applyHealth([{id:actor.id,hp}]);
  }

  function setEnemyInitiative(id:string, value:number | null) {
    updateSession(current=>{
      const group = current.enemies.find(enemy=>enemy.id===id)?.groupId;
      return {...current,enemies:current.enemies.map(enemy=>
        enemy.id===id || (group && enemy.groupId===group) ? {...enemy,initiative:value}:enemy)};
    });
  }

  function rollEnemy(id: string) {
    const actor = session.enemies.find(enemy=>enemy.id===id);
    if(actor) setEnemyInitiative(id,rollD20()+actor.initBonus);
  }

  function rollEnemies() {
    updateSession((current) => ({
      ...current,
      enemies: rollBatch(current.enemies,true),
    }));
    notify("Wylosowano inicjatywę");
  }

  function joinPlayer(member: PartyMember, value: number) {
    updateSession((current) => {
      const joined = { ...current.joined, [member.id]: value };
      const nextOrder = livingThenDead(buildOrder(current.enemies, party, joined));
      return {
        ...current,
        joined,
        turnId: current.phase === "fight" && current.turnsStarted ? (current.turnId ?? nextOrder.find((item) => item.hp > 0)?.id ?? null) : current.turnId,
      };
    });
    setJoinDraft((draft) => ({ ...draft, [member.id]: "" }));
  }

  function startFight() {
    if (!canStart) return;
    const startTurns = canBeginTurns;
    const runId = uid("run");
    updateSession((current) => {
      const enemies = rollBatch(current.enemies);
      const nextOrder = livingThenDead(buildOrder(enemies, party, current.joined, current.tieOrder));
      const first = nextOrder.find(item => item.hp > 0);
      const next: Session = {
        ...current,
        enemies,
        phase: "fight",
        roster: party,
        encounterId: runId,
        events: ["R1 · Rozpoczęcie potyczki"],
        played: false,
        turnsStarted: startTurns,
        turnId: startTurns ? first?.id ?? null : null,
        round: 1,
      };
      return startTurns ? startRound(next, first) : next;
    });
    setBestiaryOpen(false);
    setJoinDraft({});
    setNavOpen(false);
    notify(startTurns ? "Rozpoczęto walkę" : "Ustal inicjatywę graczy");
  }

  function beginTurns() {
    if (!fight || session.turnsStarted || !canBeginTurns) return;
    const nextOrder = livingThenDead(buildOrder(session.enemies, party, session.joined, session.tieOrder));
    const first=nextOrder.find(item=>item.hp>0);
    updateSession(current=>startRound({...current,turnsStarted:true,turnId:first?.id??null},first));
    setToast("");
  }

  function endFight() {
    if (session.phase !== "fight") return;
    updateSession({ phase: "ended" });
    notify("Walka zakończona");
    if (!encounterAlreadyPlayed() && !playedDeclined.current) setPlayedPrompt(true);
  }

  function returnToPrep() {
    updateSession(() => ({
      ...blankSession(),
      encounterName: session.encounterName,
      enemies: session.enemies.map(enemy => ({
        ...enemy, id: uid("enemy"), hp: enemy.maxHp, initiative: null, loot: undefined, skipped: undefined,
      })),
    }));
    setJoinDraft({});
    setPlayedPrompt(false);
    playedDeclined.current = false;
    notify("Przygotowano nową kopię");
  }

  function beginNewEncounter() {
    updateSession(() => blankSession());
    setJoinDraft({});
    setPlayedPrompt(false);
    playedDeclined.current = false;
    setNavOpen(false);
    notify("Nowa potyczka");
  }

  function requestNewEncounter() {
    if (!hasDraft(session,gameSession)) {
      beginNewEncounter();
      return;
    }
    setPendingConfirm({
      title: "Bieżąca potyczka ma niezapisane zmiany. Utworzyć nową?",
      confirmLabel: "Utwórz nową",
      onConfirm: beginNewEncounter,
    });
  }

  function requestOpenEncounter(campaignId: string, sessionId: string, encounterId: string) {
    if (campaignId === campaign.id && sessionId === gameSession.id && encounterId === savedEncounterId) {
      setNavOpen(false);
      return;
    }
    const target = store.campaigns.find(c=>c.id===campaignId)?.sessions.find(g=>g.id===sessionId);
    if (!target) return;
    if (!hasDraft(store.sessions[sessionId],target)) {
      openEncounter(campaignId, sessionId, encounterId);
      return;
    }
    setPendingConfirm({
      title: `Odrzucić zmiany przygotowania w sesji „${target.name}”?`,
      confirmLabel: "Przełącz",
      onConfirm: () => openEncounter(campaignId, sessionId, encounterId),
    });
  }

  function requestDeleteEncounter(campaignId: string, sessionId: string, encounterId: string) {
    const target = store.campaigns
      .find((item) => item.id === campaignId)
      ?.sessions.find((item) => item.id === sessionId)
      ?.encounters.find((item) => item.id === encounterId);
    if (!target) return;
    setPendingConfirm({
      title: `Usunąć potyczkę „${target.name}”?`,
      confirmLabel: "Usuń",
      onConfirm: () => {
        patchStore((current) => ({
          ...current,
          sessions: current.sessions[sessionId]?.encounterId === encounterId
            ? {...current.sessions, [sessionId]: blankSession()} : current.sessions,
          campaigns: current.campaigns.map((item) =>
            item.id !== campaignId
              ? item
              : {
                  ...item,
                  sessions: item.sessions.map((game) =>
                    game.id !== sessionId ? game : { ...game, encounters: game.encounters.filter((encounter) => encounter.id !== encounterId) },
                  ),
                },
          ),
        }));
        if (campaignId === campaign.id && sessionId === gameSession.id && savedEncounterId === encounterId) {
          setJoinDraft({});
          setPlayedPrompt(false);
          playedDeclined.current = false;
        }
        notify("Usunięto potyczkę");
      },
    });
  }

  function addRandomEnemies() {
    if (party.length === 0) {
      notify("Najpierw ustaw drużynę");
      return;
    }
    const picks = randomEncounter(monsters, party);
    if (picks.length === 0) {
      notify("Nie udało się dobrać wrogów");
      return;
    }
    const added: Combatant[] = [];
    for (const monster of picks) {
      added.push({
        id: uid("enemy"),
        side: "enemy",
        name: nextName(monster.name,[...session.enemies,...added]),
        monsterId: monster.id,
        maxHp: monster.hp,
        hp: monster.hp,
        ac: monster.ac,
        dex: monster.dex,
        initBonus: dexMod(monster.dex),
        initiative: fight ? rollD20() + dexMod(monster.dex) : null,
        crLabel: monster.crLabel,
        xp: monster.xp,
        notes: "",
      });
    }
    updateSession(current=>reinforce(current,added));
    notify(`Dodano ${added.length} losowych wrogów`);
  }

  function advance(direction: 1 | -1) {
    if (!turnsOpen) return;
    updateSession(current=>moveTurn(current,initiative,direction));
  }

  function saveEncounter() {
    const existingId = !onBoard ? savedEncounterId : null;
    const entry = template(session, existingId ?? uid("template"));
    updateGameSession(current => ({
      ...current,
      encounters: existingId ? current.encounters.map(item => item.id === existingId ? entry : item)
        : [entry, ...current.encounters],
    }));
    if (!onBoard) updateSession({ encounterId: entry.id, encounterName: entry.name });
    notify(existingId ? "Zaktualizowano szablon" : "Zapisano szablon");
  }

  function editEncounter() {
    if (!savedEncounterId && session.enemies.length === 0 && !session.encounterName.trim()) return;
    if (onBoard) returnToPrep();
    setPrepBestiaryOpen(true);
    notify("Edycja potyczki");
  }

  function resetEncounter() {
    setPendingConfirm({
      title: "Przygotować nową kopię z pełnymi PW przeciwników? Zapisana rozgrywka pozostanie w katalogu.",
      confirmLabel: "Rozegraj ponownie",
      onConfirm: returnToPrep,
    });
  }

  function addPartyMember() {
    if (!partyForm.name.trim() || !Number.isSafeInteger(partyForm.maxHp) || partyForm.maxHp<1) return;
    const member: PartyMember = {
      id: uid("pc"),
      name: partyForm.name.trim(),
      maxHp: partyForm.maxHp,
      hp: partyForm.maxHp,
      ac: partyForm.ac,
      initBonus: partyForm.initBonus,
      level: partyForm.level,
      color: partyForm.color,
      notes: partyForm.notes,
    };
    setParty((current) => [...current, member]);
    setPartyForm({
      ...partyForm,
      name: "",
      notes: "",
      color: PLAYER_COLORS[(party.length + 1) % PLAYER_COLORS.length],
    });
    notify(`Dodano ${member.name} do drużyny`);
  }

  function addCampaign(name = "") {
    const createdSession = blankGameSession(1);
    const created: Campaign = {
      id: uid("camp"),
      name: name.trim() || `Kampania ${store.campaigns.length + 1}`,
      party: [],
      sessions: [createdSession],
    };
    patchStore((current) => ({
      ...current,
      campaigns: [...current.campaigns, created],
      activeCampaignId: created.id,
      activeSessionId: createdSession.id,
      sessions: { ...current.sessions, [createdSession.id]: blankSession() },
    }));
    notify(`Utworzono ${created.name}`);
  }

  function addGameSession(campaignId: string, name: string) {
    const target = store.campaigns.find((item) => item.id === campaignId);
    if (!target) return;
    const created = blankGameSession(target.sessions.length + 1);
    if (name.trim()) created.name = name.trim();
    patchStore((current) => ({
      ...current,
      campaigns: current.campaigns.map((item) =>
        item.id === campaignId ? { ...item, sessions: [...item.sessions, created] } : item,
      ),
      activeCampaignId: campaignId,
      activeSessionId: created.id,
      sessions: { ...current.sessions, [created.id]: blankSession() },
    }));
    notify(`Utworzono ${created.name}`);
  }

  function selectSession(campaignId: string, sessionId: string) {
    patchStore((current) => ({
      ...current,
      activeCampaignId: campaignId,
      activeSessionId: sessionId,
    }));
  }

  function openEncounter(campaignId: string, sessionId: string, encounterId: string) {
    const targetCampaign = store.campaigns.find((item) => item.id === campaignId);
    const targetSession = targetCampaign?.sessions.find((item) => item.id === sessionId);
    const saved = targetSession?.encounters.find((item) => item.id === encounterId);
    if (!saved) return;
    patchStore((current) => ({
      ...current,
      activeCampaignId: campaignId,
      activeSessionId: sessionId,
    }));
    const enemies: Combatant[] = saved.enemies.map((enemy) => ({
      id: uid("enemy"),
      side: enemy.side === "npc" ? "npc" : "enemy",
      name: enemy.name,
      groupId: enemy.groupId,
      monsterId: enemy.monsterId || undefined,
      maxHp: enemy.maxHp,
      hp: enemy.maxHp,
      ac: enemy.ac,
      dex: enemy.dex,
      initBonus: enemy.initBonus,
      initiative: null,
      crLabel: enemy.crLabel,
      xp: enemy.xp,
      notes: enemy.notes ?? "",
      color: enemy.side === "npc" ? settings.npcColor : undefined,
    }));
    patchStore((current) => ({
      ...current,
      sessions: {
        ...current.sessions,
        [sessionId]: saved.snapshot ?? {
          encounterId: saved.id,
          encounterName: saved.name,
          enemies,
          joined: {},
          phase: "prep",
          turnId: null,
          round: 1,
          turnsStarted: false,
          played: Boolean(saved.played),
        },
      },
    }));
    setJoinDraft({});
    setPlayedPrompt(false);
    playedDeclined.current = false;
    setNavOpen(false);
    notify(`Wczytano ${saved.name}`);
  }

  function statLine(member: PartyMember) {
    const bits: string[] = [];
    if (settings.party.stats.ac) bits.push(`KP ${member.ac}`);
    if (settings.party.stats.initBonus) bits.push(`inic. ${member.initBonus >= 0 ? `+${member.initBonus}` : member.initBonus}`);
    if (settings.party.stats.level) bits.push(`poz. ${member.level}`);
    return bits.join(" · ");
  }

  function toggleSideSettings(group: "party" | "enemies", patch: Partial<SideSettings> | ((current: SideSettings) => SideSettings)) {
    patchStore((current) => {
      const existing = current.settings[group];
      const next = typeof patch === "function" ? patch(existing) : { ...existing, ...patch };
      return { ...current, settings: { ...current.settings, [group]: next } };
    });
  }

  const editingParty = editTarget?.kind === "party" ? party.find((item) => item.id === editTarget.id) : undefined;
  const editingCombatant = editTarget?.kind === "combatant" ? session.enemies.find((item) => item.id === editTarget.id) : undefined;

  const [showDefeated, setShowDefeated] = useState(false);
  const [collapseNav, setCollapseNav] = useState(false);
  function rollingSaves(actor:Combatant) {
    return actor.side==="player" && actor.hp<=0 && session.deathSaves && canChange(actor);
  }
  const defeatedCount = order.filter(item => item.hp <= 0 && !rollingSaves(item)).length;
  const nextId = nextTurnId(initiative, session.turnId).turnId;
  const upcoming = initiative.find(item => item.id === nextId);
  const result = settlement(session);
  const needsFoe = !fight && !livingFoes.length;
  const startAction = needsFoe
    ? <button onClick={() => navigate(0)}>Dodaj przeciwnika</button>
    : !canBeginTurns
      ? <button onClick={() => navigate(1)}>Przejdź do inicjatywy</button>
      : <button className="start" onClick={fight ? beginTurns : startFight}>Rozpocznij walkę</button>;

  useEffect(() => {
    setShowDefeated(false);
    setRosterOpen(false);
    setHistoryOpen(false);
    setHealthId("");
    setAreaOpen(false);
    setEffectEditor(null);
    setSheetId("");
    playedDeclined.current = false;
    setJoinDraft({});
    setPrepBestiaryOpen(true);
    window.scrollTo(0, 0);
  }, [gameSession.id, session.encounterId, stage]);

  useEffect(()=>{
    if (store.autoSheet && wide && turnsOpen) setSheetId(session.turnId ?? "");
  },[store.autoSheet,wide,session.turnId,session.encounterId,turnsOpen]);
  const shown = order.find(c=>c.id===sheetId);
  const card = shown?.monsterId ? monsterById.get(shown.monsterId) : undefined;

  function tieButtons(actor:Combatant) {
    const index = initiative.indexOf(actor);
    return [-1,1].map(delta=>{
      const neighbor = initiative[index+delta];
      if (!neighbor || neighbor.initiative !== actor.initiative) return null;
      return <button key={delta} className="tie" aria-label={actor.name+(delta<0?" wcześniej":" później")} onClick={()=>{
        const ids = initiative.map(c=>c.id);
        [ids[index],ids[index+delta]]=[neighbor.id,actor.id];
        updateSession({tieOrder:ids});
      }}>{delta<0?"↑":"↓"}</button>;
    });
  }

  const bestiary = (
    <section className={`panel bestiary ${!preparing ? "drawer" : ""}`}>
      <div className="section-head spread">
        <div>
          <h2>Bestiariusz</h2>
          {!preparing && !party.length && <p>Dodaj graczy, by ocenić trudność.</p>}
        </div>
        <div className="row-actions">
          <button type="button" onClick={addRandomEnemies} disabled={party.length === 0 || monsters.length === 0}>
            Losowi wrogowie
          </button>
          <button
            type="button"
            className="ghost"
            onClick={() => (!preparing ? setBestiaryOpen(false) : setPrepBestiaryOpen(false))}
          >
            Schowaj
          </button>
        </div>
      </div>
      {loadError && <p className="error">{loadError}</p>}
      <div className="filters">
        <input aria-label="Szukaj w bestiariuszu" placeholder="Szukaj, np. kobold" value={query} onChange={(event) => setQuery(event.target.value)} />
        <select aria-label="Typ stworzenia" value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
          <option value="all">Wszystkie typy</option>
          {types.map((type) => (
            <option key={type} value={type}>
              {typeLabel(type)}
            </option>
          ))}
        </select>
        <select aria-label="Lista stworzeń" value={collection} onChange={e=>setCollection(e.target.value)}>
          <option value="">Wszystkie listy</option><option value="fav">★ Ulubione</option><option value="recent">Ostatnio dodane</option>
        </select>
        <select aria-label="Środowisko" value={habitat} onChange={e=>setHabitat(e.target.value)}>
          <option value="">Środowisko</option>
          {Object.keys(habitats).map(name=><option key={name}>{name}</option>)}
          <option value="unknown">Bez danych</option>
        </select>
        <div className="cr-range">
          <select aria-label="Minimalne SW" value={minCr} onChange={e=>setMinCr(e.target.value)}>
            <option value="">SW od</option>{levels.map(([n,label])=><option key={n} value={n}>{label}</option>)}
          </select>
          <select aria-label="Maksymalne SW" value={maxCr} onChange={e=>setMaxCr(e.target.value)}>
            <option value="">SW do</option>{levels.map(([n,label])=><option key={n} value={n}>{label}</option>)}
          </select>
        </div>
        <select aria-label="Trudność" disabled={!party.length} value={difficultyFilter} onChange={(event) => setDifficultyFilter(event.target.value)}>
          <option value="all">Każda trudność</option>
          <option value="Trywialne">Trywialne</option>
          <option value="Łatwe">Łatwe</option>
          <option value="Średnie">Średnie</option>
          <option value="Trudne">Trudne</option>
          <option value="Śmiertelne">Śmiertelne</option>
        </select>
      </div>
      {habitat && <p className="muted">Środowiska to sugestie MG. Pozostałe stworzenia znajdziesz w „Bez danych”.</p>}
      <div className="batch">
        <label>Liczba<input type="number" min="1" max="99" value={quantity} onBlur={()=>setQuantity(String(count))} onChange={e=>setQuantity(e.target.value)} /></label>
        <label>Inicjatywa<select value={rollMode} onChange={e=>setRollMode(e.target.value)}>
          <option value="individual">Osobna</option><option value="shared">Wspólna</option><option value="manual">Ręczna</option>
        </select></label>
        {rollMode==="manual" && <label>Wynik<input type="number" value={manual} onChange={e=>setManual(e.target.value)} /></label>}
      </div>
      {!filtered.length && <p role="status">Brak wyników. Zmień listę lub filtry.</p>}
      <div className="monster-table-wrap">
        <table className="monster-table">
          <thead>
            <tr>
              <th>Stworzenie</th>
              <th>SW</th>
              {party.length > 0 && <th className="difficulty-cell">Trudność</th>}
              <th>PW</th>
              <th>KP</th>
              <th>Dodaj</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((monster) => (
              <tr key={monster.id}>
                <td>
                  <button className="favorite" aria-label={"Ulubione · "+monster.name} aria-pressed={!!store.favorites?.includes(monster.id)}
                    onClick={()=>patchStore(current=>({...current, favorites:current.favorites?.includes(monster.id)
                      ? current.favorites.filter(id=>id!==monster.id) : [...(current.favorites ?? []),monster.id]}))}>
                    {store.favorites?.includes(monster.id) ? "★" : "☆"}</button>
                  <button type="button" className="linkish" onClick={() => setSelected(monster)}>
                    {monster.name}
                  </button>
                  <small>
                    {creatureLabel(monster.size, monster.type)}
                  </small>
                </td>
                <td>{monster.crLabel}</td>
                {party.length > 0 && <td className="difficulty-cell">{monsterDifficulty(monster.xp, party)}</td>}
                <td>{monster.hp}</td>
                <td>{monster.ac}</td>
                <td>
                  <button type="button" aria-label={`Dodaj ${monster.name}`} disabled={rollMode==="manual" && !manual} onClick={() => addMonster(monster, count)}>
                    +{count}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <form
        className="custom-form"
        onSubmit={(event) => {
          event.preventDefault();
          addCustom();
        }}
      >
        <h3>Własna postać</h3>
        <label>
          Nazwa
          <input
            placeholder="Nazwa"
            value={customForm.name}
            onChange={(event) => setCustomForm({ ...customForm, name: event.target.value })}
          />
        </label>
        <label>
          PW
          <input
            type="number"
            aria-label="PW"
            required min={1} value={customForm.hp}
            onChange={(event) => setCustomForm({ ...customForm, hp: Number(event.target.value) })}
          />
        </label>
        <label>
          KP
          <input
            type="number"
            aria-label="KP"
            value={customForm.ac}
            onChange={(event) => setCustomForm({ ...customForm, ac: Number(event.target.value) })}
          />
        </label>
        <label>
          ZR
          <input
            type="number"
            aria-label="ZR"
            value={customForm.dex}
            onChange={(event) => setCustomForm({ ...customForm, dex: Number(event.target.value) })}
          />
        </label>
        <label className="check-row">
          <input
            type="checkbox"
            checked={customForm.npc}
            onChange={(event) => setCustomForm({ ...customForm, npc: event.target.checked })}
          />
          NPC
        </label>
        <button type="submit">Dodaj</button>
      </form>
    </section>
  );

  return (
    <div className={`app shell ${collapseNav ? "nav-collapsed" : ""} ${onBoard ? "in-fight" : ""} layout-${settings.layout}`}>
      <NavTree
        campaigns={store.campaigns}
        activeCampaignId={campaign.id}
        activeSessionId={gameSession.id}
        live={store.sessions}
        onRename={(cid,sid,name)=>patchStore(current=>({
          ...current,campaigns:renameFolder(current.campaigns,cid,sid,name)
        }))}
        open={navOpen}
        onClose={() => setNavOpen(false)}
        onSelectSession={selectSession}
        onLoadEncounter={requestOpenEncounter}
        onDeleteEncounter={requestDeleteEncounter}
        onAddCampaign={addCampaign}
        onAddSession={addGameSession}
        onNewEncounter={requestNewEncounter}
      />
      <div className="workspace">
      {conflict && <Modal label="Konflikt zapisu" close={()=>{}}>
        <section className="catalog stage-panel">
          <h2>Zapis zmienił się w innej karcie</h2>
          <p>Wstrzymano zapis. Pobierz kopię tej karty przed wczytaniem najnowszych danych.</p>
          <button onClick={exportBackup}>Pobierz kopię tej karty</button>
          <button onClick={()=>location.reload()}>Wczytaj najnowszy zapis</button>
        </section>
      </Modal>}
      {saveError && <p role="alert" className="error">Nie udało się zapisać lokalnie. Wyeksportuj kopię JSON przed zamknięciem strony.</p>}
      {toast && <div className="toast" role="status">{toast}</div>}
      <header className="topbar">
        <button
          type="button"
          className="hamburger nav-toggle"
          aria-label="Kampanie"
          aria-expanded={navOpen || (!onBoard && !collapseNav && window.innerWidth > 980)}
          onClick={() => onBoard || window.innerWidth <= 980 ? setNavOpen(!navOpen) : setCollapseNav(!collapseNav)}
        >
          <span />
          <span />
          <span />
        </button>
        <div className="brand">
          <p className="eyebrow">Dungeons & Dragons</p>
          <h1>Tracker inicjatywy</h1>
          <p className="crumb">
            {campaign.name} <span>/</span> {gameSession.name} <span>/</span> {session.encounterName}
          </p>
        </div>
        <div className="top-actions">
          <CampaignHistory campaign={campaign}/>
          <button type="button" className="ghost" onClick={() => setPartyOpen(true)}>
            Drużyna ({party.length})
          </button>
          <button type="button" className="ghost" onClick={() => setSettingsOpen(true)}>
            Ustawienia
          </button>
          <input
            ref={importInput}
            className="file-input"
            type="file"
            accept="application/json,.json"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void importBackup(file);
            }}
          />
              {fight && <ScreenControl key={gameSession.id+":"+session.encounterId} session={session} order={order}
                save={screen=>patchStore(current=>putSession(current,gameSession.id,{...current.sessions[gameSession.id],screen}))}/>}
          {fight && !preparing && (
            <button
              type="button"
              className="ghost"
              onClick={() => setBestiaryOpen(true)}
            >
              Bestiariusz
            </button>
          )}
        </div>
      </header>

      <Offline fight={fight} backup={exportBackup}/>
      <nav className="steps" aria-label="Etapy potyczki">
        {stageLabels.map((label, index) =>
          <button type="button" key={label} aria-current={index === view ? "page" : undefined}
            onClick={() => navigate(index as Stage)}>{label}</button>)}
      </nav>
      {view !== stage && <div className="stage-status" role="status">
        <span>{ended ? "Walka zakończona" : stage === 2 ? `Runda ${session.round} · ${activeCombatant?.name ?? "Przerwa"}` : stageLabels[stage]}</span>
        <button onClick={() => navigate(stage)}>{["Wróć do przygotowania", "Wróć do inicjatywy", "Wróć do walki", "Wróć do podsumowania"][stage]}</button>
      </div>}
      {fight && turnsOpen && activeCombatant && (
        <div className="turn-banner" aria-live="polite">
          <span className="round-count">Runda {session.round || 1}</span>
          <span>Teraz</span>
          <strong>{activeCombatant.name}</strong>
          {upcoming && <><span>Następny</span><b>{upcoming.name}</b></>}
        </div>
      )}

      {preparing && (
        <section className="party-bar">
          <div className="section-head">
            <h2>{fight ? "Drużyna tej walki" : "Drużyna kampanii"}</h2>

          </div>
          <div className="party-stack">
            {party.length === 0 && <p className="empty">Dodaj graczy w panelu „Drużyna”, by ocenić trudność, lub rozpocznij walkę samymi potworami.</p>}
            {party.map((member) => (
              <article
                key={member.id}
                className={`party-row player ${member.hp <= 0 && settings.party.stats.hp ? "defeated" : ""}`}
                style={{ borderColor: member.color, ["--card-accent" as string]: member.color }}
              >
                <span className="color-dot" style={{ background: member.color }} />
                <div className="party-row-main">
                  <strong>
                    {member.hp <= 0 && settings.party.stats.hp ? "☠ " : ""}
                    {member.name}
                  </strong>
                  {statLine(member) && <small>{statLine(member)}</small>}
                  {member.notes && <small>{member.notes}</small>}
                </div>
                <span className="badge player" style={{ background: member.color }}>
                  Gracz
                </span>
                <HpControls
                  hp={member.hp}
                  maxHp={member.maxHp}
                  showHp={settings.party.stats.hp}
                  showControls={false}
                  onChange={(hp) => setParty((current) => current.map((item) => (item.id === member.id ? { ...item, hp } : item)))}
                />
                <CardMenu>
                  <button type="button" className="ghost" onClick={() => setEditTarget({ kind: "party", id: member.id })}>
                    Edytuj
                  </button>
                </CardMenu>
              </article>
            ))}
          </div>
        </section>
      )}

      {((initiativeEditor && party.length > 0) || (combat && waitingPlayers.length > 0)) && (
        <section className="party-bar conflict-join">
          <div className="section-head spread">
            <div>
              <h2>{combat ? "Gracze poza walką" : "Inicjatywa drużyny"}</h2>
              <p>
                {combat
                  ? "Ci gracze nie są w kolejce. Mogą dołączyć w trakcie walki."
                  : "Wpisz wyniki uczestników lub wybierz „Rzut”."}
              </p>
            </div>
          </div>
          {initiativeEditor && !canBeginTurns && <p className="warn">Dołącz przynajmniej jednego gracza, żeby zacząć tury.</p>}
          <div className="party-stack">
            {(combat ? waitingPlayers : party).map((member) => {
              const joined = session.joined[member.id];
              return (
                <article
                  key={member.id}
                  className={`party-row player ${joined !== undefined ? "joined" : ""}`}
                  style={{ borderColor: member.color, ["--card-accent" as string]: member.color }}
                >
                  <span className="color-dot" style={{ background: member.color }} />
                  <div className="party-row-main">
                    <strong>{member.name}</strong>
                    {statLine(member) && <small>{statLine(member)}</small>}
                  </div>
                  <span className="badge player" style={{ background: member.color }}>
                    Gracz
                  </span>
                  {joined === undefined ? (
                    <div className="join-row">
                      <input
                        type="number"
                        onKeyDown={event => {
                          if (event.key === "Enter" && event.currentTarget.value) joinPlayer(member, Number(event.currentTarget.value));
                        }}
                        aria-label={`Inicjatywa · ${member.name}`}
                        placeholder="Inicjatywa"
                        value={joinDraft[member.id] ?? ""}
                        onChange={(event) => setJoinDraft((draft) => ({ ...draft, [member.id]: event.target.value }))}
                      />
                      <button
                        type="button"
                        disabled={!joinDraft[member.id]?.trim()}
                        onClick={() => {
                          const value = Number(joinDraft[member.id]);
                          if (Number.isFinite(value)) joinPlayer(member, value);
                        }}
                      >
                        Dołącz
                      </button>
                      <button type="button" className="ghost" onClick={() => joinPlayer(member, rollD20() + member.initBonus)}>
                        Rzut
                      </button>
                    </div>
                  ) : (
                    <div className="join-row">
                      <span className="joined-note">Inic. {joined}</span>
                      <button type="button" className="ghost" onClick={() => joinPlayer(member, rollD20() + member.initBonus)}>
                        Przerzut
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      <main className={`layout ${card && wide && onBoard ? "with-sheet":""} ${!preparing || !prepBestiaryOpen ? "fight-layout" : ""}`}>
        {preparing && prepBestiaryOpen && bestiary}

        <section className={`panel encounter ${preparing ? "prep-panel" : ""}`}>
          {preparing ? (
            <>
              <div className="prep-head">
                <h2>Potyczka</h2>
                {!fight && <button type="button" className="start" onClick={startFight} disabled={!canStart}>
                  {canBeginTurns ? "Rozpocznij walkę" : "Przejdź do inicjatywy"}
                </button>}
              </div>
              <div className="prep-toolbar">
                <input
                  aria-label="Nazwa potyczki" className="encounter-name"
                  value={session.encounterName}
                  onChange={(event) => updateSession({ encounterName: event.target.value })}
                  onKeyDown={(event) => {
                    if (event.key !== "Enter") return;
                    event.preventDefault();
                    saveEncounter();
                  }}
                />
                {!fight && <button type="button" onClick={requestNewEncounter}>
                  Dodaj nową potyczkę
                </button>}
                <button type="button" onClick={saveEncounter}>
                  Zapisz szablon
                </button>
              </div>
              <div className="prep-toolbar">
                {!prepBestiaryOpen && (
                  <button type="button" className="ghost" onClick={() => setPrepBestiaryOpen(true)}>
                    Pokaż bestiariusz
                  </button>
                )}
                {!fight && <button type="button" onClick={rollEnemies} disabled={!session.enemies.length}>
                  {enemiesReady ? "Przerzuć inicjatywę" : "Losuj inicjatywę"}
                </button>}
              </div>
            </>
          ) : board ? (
            <div className="queue-heading">
              <h2>{fight ? "Kolejka inicjatywy" : session.encounterName}</h2>
              {fight && <EncounterTools state={session} update={updateSession} add={()=>setBestiaryOpen(true)} end={endFight}/>}
              {ended && cleared(session) && <button onClick={()=>{
                updateSession({phase:"fight",waves:true,played:false,turnId:null});
                setBestiaryOpen(true);
              }}>Kontynuuj kolejną falą</button>}
              {turnsOpen && <button onClick={()=>setAreaOpen(true)}>Obrażenia grupowe</button>}
              {ended && <button onClick={returnToPrep}>Rozegraj ponownie</button>}
              <details className="actions-menu">

                <summary aria-label="Opcje potyczki">•••</summary>
                <div>
                  <button onClick={e=>{e.currentTarget.closest("details")?.removeAttribute("open");setShortcuts(true)}}>Skróty klawiaturowe</button>
                  <label>Nazwa potyczki<input value={session.encounterName}
                    onChange={event => updateSession({encounterName:event.target.value})} /></label>
                  <label className="check-row"><input type="checkbox" checked={!!session.deathSaves}
                    onChange={e=>updateSession({deathSaves:e.target.checked})}/>Rzuty przeciw śmierci graczy</label>
                  {session.deathSaves && (!settings.party.stats.hp || !settings.party.hpControls) &&
                    <small>Włącz widoczność i zmianę PW drużyny w ustawieniach, by śledzić rzuty.</small>}
                  <button onClick={saveEncounter}>Zapisz szablon</button>
                  <button onClick={editEncounter}>Edytuj jako kopię</button>
                  {fight && <button onClick={resetEncounter}>Resetuj potyczkę</button>}
                  {fight && <button className="text-danger" onClick={() => setPendingConfirm({
                    title:"Zakończyć walkę i przejść do podsumowania?", confirmLabel:"Zakończ", onConfirm:endFight,
                  })}>Zakończ walkę</button>}
                </div>
              </details>
            </div>
          ) : initiativeEditor ? (
            <>
              <div className="queue-heading">
                <h2>Kolejka inicjatywy</h2>
                {!fight && session.enemies.length > 0 && <button onClick={rollEnemies}>
                  {enemiesReady ? "Przerzuć inicjatywę" : "Losuj inicjatywę"}
                </button>}
                {stage !== 2 && (needsFoe || canBeginTurns) && startAction}
              </div>
              {needsFoe && <p>Dodaj żywego przeciwnika w przygotowaniu.</p>}
              {session.enemies.some(actor => actor.initiative === null) && <p>Brakujące wyniki przeciwników zostaną wylosowane przy starcie.</p>}
              <ol className="stage-order">
                {[...order, ...session.enemies.filter(actor => actor.initiative === null)].map(actor => {
                  const member = party.find(item => item.id === actor.partyId);
                  return <li key={actor.id}>
                    <input type="number" aria-label={`Inicjatywa · ${actor.name}`} value={actor.initiative ?? ""}
                      onChange={event => {
                        const value = event.target.value;
                        if (!value && (fight || member)) return;
                        if (member) joinPlayer(member, Number(value));
                        else setEnemyInitiative(actor.id, value ? Number(value) : null);
                      }}/>
                    <strong>{actor.name}</strong>
                    {tieButtons(actor)}
                    <button onClick={() => member ? joinPlayer(member, rollD20() + member.initBonus) : rollEnemy(actor.id)}>
                      {actor.groupId ? "Przerzut grupy" : "Rzut"}
                    </button>
                  </li>;
                })}
              </ol>
            </>
          ) : (
            <>
              <div className="queue-heading">
                <h2>{stageLabels[view]} · {ended ? "Walka zakończona" : stage === 2 ? "Walka trwa" : "Przed walką"}</h2>
                {ended ? <button onClick={returnToPrep}>Przygotuj kopię</button>
                  : stage !== 2 ? startAction
                  : <button onClick={() => setPendingConfirm({
                      title:"Zakończyć walkę i przejść do podsumowania?", confirmLabel:"Zakończ", onConfirm:endFight,
                    })}>Zakończ walkę</button>}
              </div>
              {view === 3 ? <>
                <p>Pokonani wrogowie · {result.defeated.length} z {foes.length} · {result.xp} XP</p>
                <p>Losowanie łupu będzie dostępne po zakończeniu walki.</p>
              </> : <>
                {!ended && <p>{needsFoe ? "Najpierw dodaj przeciwnika." : !canBeginTurns ? "Dołącz gracza do kolejki w zakładce Inicjatywa." : "Możesz rozpocząć pierwszą rundę."}</p>}
                <ol className="stage-order">
                  {(view === 0 ? [...party, ...session.enemies] : [...order, ...session.enemies.filter(actor => actor.initiative === null)]).map(actor =>
                    <li key={actor.id}>{view !== 0 && "initiative" in actor && <b>{actor.initiative ?? "—"}</b>}{actor.name}</li>)}
                </ol>
              </>}
            </>
          )}

          {preparing && (
            <>
              <div className="encounter-meta">
                <span>{foes.length} wrogów</span>
                <span>{rawXp} PD</span>
                {party.length > 0 && <span className="difficulty">{difficultyLabel(adjustedXp, difficultyParty)}</span>}
                {foes.length > 0 && livingFoes.length === 0 && <span className="warn">Wrogowie są pokonani. Zresetuj potyczkę albo wróć do przygotowania.</span>}
              </div>
              {livingFoes.length > 0 && !enemiesReady && <p className="prep-note">Brakujące wyniki wrogów wylosujemy automatycznie.</p>}
              {session.enemies.length > 0 && !foes.length && <p className="warn">Do rozpoczęcia walki potrzebujesz wroga.</p>}
            </>
          )}

          {preparing && (
            <div className={`card-stack ${settings.layout === "tiles" ? "tile-grid" : ""}`}>
              {session.enemies.length === 0 && (
                <p className="empty">Dodaj przeciwnika z bestiariusza, aby rozpocząć.</p>
              )}
              {session.enemies.map((enemy) => (
                <CombatCard
                  key={enemy.id}
                  combatant={{ ...enemy, color: enemy.side === "npc" ? settings.npcColor : enemy.color }}
                  active={false}
                  settings={settings}
                  monster={enemy.monsterId ? monsterById.get(enemy.monsterId) : undefined}
                  prep
                  onOpen={(monster) => setSelected(monster)}
                  onHp={(hp) => setCombatantHp(enemy, hp)}
                  onInitiative={value=>setEnemyInitiative(enemy.id,value)}
                  onReroll={() => rollEnemy(enemy.id)}
                  onEdit={() => setEditTarget({ kind: "combatant", id: enemy.id })}
                  onToggleNpc={() =>
                    updateSession((current) => ({
                      ...current,
                      enemies: current.enemies.map((item) =>
                        item.id === enemy.id
                          ? {
                              ...item,
                              side: item.side === "npc" ? "enemy" : "npc",
                              color: item.side === "npc" ? undefined : settings.npcColor,
                            }
                          : item,
                      ),
                    }))
                  }
                  onRemove={fight ? undefined : () =>
                    updateSession((current) => ({
                      ...current,
                      enemies: current.enemies.filter((item) => item.id !== enemy.id),
                    }))
                  }
                />
              ))}
            </div>
          )}

          {preparing && order.length > 0 && (
            <div className="order-preview">
              <h3>Podgląd kolejki</h3>
              <ol>
                {order.map((combatant) => (
                  <li key={combatant.id} className={`${combatant.side} ${combatant.hp <= 0 ? "dead" : ""}`}>
                    <span>{combatant.hp <= 0 ? "☠" : combatant.initiative}</span>
                    <strong>{combatant.name}</strong>
                    <em>{tieButtons(combatant)} {roleLabel(combatant.side)}</em>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {ended && <div hidden={!board}>
              <LootPanel key={session.encounterId} session={session} update={updateSession}
                monsters={monsterById} rules={campaign.lootRules ?? standardRules} saveRules={lootRules=>updateCampaign({lootRules})} />
          </div>}
          {board && (
            <>
            {ended && <>
              <button className="ghost roster-toggle" aria-expanded={rosterOpen} onClick={()=>setRosterOpen(!rosterOpen)}>
                {rosterOpen ? "Ukryj uczestników" : "Uczestnicy i przywracanie postaci"} ({order.length})
              </button>
            </>}
            {(fight || rosterOpen) && <>
            {fight && <div ref={noticeRef}><Reminders state={session} update={next=>updateSession(()=>next)} /></div>}
            <div className="initiative-head" aria-hidden="true">
              <span>Inic.</span>
              <span>Uczestnik</span>
              <span>Typ</span>
              <span>KP</span>
              <span>PW</span>
              <span>Zmień PW</span>
              <span />
            </div>
            <ol className="card-stack initiative-list initiative-table">
              {order.filter(c => ended || showDefeated || c.hp > 0 || rollingSaves(c)).map((combatant) => (
                <li key={combatant.id}>
                  <CombatCard
                    combatant={combatant}
                    active={fight && turnsOpen && session.turnId === combatant.id}
                    row
                    settings={settings}
                    monster={combatant.monsterId ? monsterById.get(combatant.monsterId) : undefined}
                    onOpen={() => setSheetId(combatant.id)}
                    extra={<>
                      {tieButtons(combatant)}
                      {fight && <button className="effect-add" aria-label={"Efekty · "+combatant.name} onClick={()=>setEffectEditor({actor:combatant.id})}>+ Efekt</button>}
                      {session.effects?.filter(e=>e.target===combatant.id).map(e=>
                        <button className="effect-chip" key={e.id} title="Pokaż opis efektu" aria-haspopup="dialog" onClick={()=>setEffectEditor({actor:combatant.id, selected:e.id})}>
                          {e.name==="Własny efekt"?e.note:e.name}{e.timing!=="manual" && e.mode==="duration"?" · "+e.remaining:""}
                        </button>)}
                    </>}
                    temp={session.tempHp?.[combatant.id]}
                    onDamage={damage=>applyHealth([{id:combatant.id,damage}])}
                    onHealth={()=>setHealthId(combatant.id)}
                    onHp={(hp) => setCombatantHp(combatant, hp)}
                    onInitiative={(value) => {
                      if (combatant.side === "player" && combatant.partyId && value !== null) {
                        const member = party.find((item) => item.id === combatant.partyId);
                        if (member) joinPlayer(member, value);
                        return;
                      }
                      setEnemyInitiative(combatant.id,value);
                    }}
                    onReroll={() => {
                      if (combatant.side === "player" && combatant.partyId) {
                        const member = party.find((item) => item.id === combatant.partyId);
                        if (member) joinPlayer(member, rollD20() + member.initBonus);
                        return;
                      }
                      rollEnemy(combatant.id);
                    }}
                    onEdit={() => {
                      if (combatant.side === "player" && combatant.partyId) setEditTarget({ kind: "party", id: combatant.partyId });
                      else setEditTarget({ kind: "combatant", id: combatant.id });
                    }}
                  />
                  {rollingSaves(combatant) &&
                    <DeathSaves actor={combatant} session={session} update={updateSession} />}
                </li>
              ))}
            </ol>
            </>}
            {fight && defeatedCount > 0 && <button className="ghost fallen" aria-expanded={showDefeated}
              onClick={() => setShowDefeated(!showDefeated)}>{showDefeated ? "▾" : "▸"} Pokonani ({defeatedCount})</button>}
            {historyOpen && (
              <Modal label="Historia walki" close={() => setHistoryOpen(false)}>
              <section className="event-log catalog">
                <button onClick={() => setHistoryOpen(false)}>Zamknij</button>
                <h3>Historia walki</h3>
                <ol>{session.events?.map((event, i) => <li key={i}>{event}</li>)}</ol>
              </section>
              </Modal>
            )}
            <div className="queue-footer">
              <div className="row-actions">
                <button disabled={!session.undo?.length} onClick={() => rewind("undo")}>Cofnij</button>
                <button disabled={!session.redo?.length} onClick={() => rewind("redo")}>Ponów</button>
                <button aria-expanded={historyOpen} onClick={() => setHistoryOpen(!historyOpen)}>Historia</button>
              </div>
              {turnsOpen && !!session.reminders?.length && <button className="notice-jump" onClick={()=>noticeRef.current?.scrollIntoView({block:"center"})}>
                Przypomnienia ({session.reminders.length})
              </button>}
              {turnsOpen && <>
                <div className="queue-footer-turns">
                  <button type="button" className="ghost" onClick={() => advance(-1)} disabled={!turnsOpen}>
                    Poprzednia tura
                  </button>
                  <button type="button" className="start" onClick={() => advance(1)} disabled={!turnsOpen}>
                    Następna tura
                  </button>
                </div>
              </>}
            </div>
            </>
          )}
        </section>
        {onBoard && shown && card && <MonsterSheet key={shown.id} actor={shown.name} inline={wide} monster={card}
          current={{hp:settings.enemies.stats.hp?shown.hp:undefined, maxHp:shown.maxHp,
            ac:settings.enemies.stats.ac?shown.ac:undefined,temp:session.tempHp?.[shown.id]}}
          notes={shown.notes} onNotes={notes=>updateSession({enemies:session.enemies.map(c=>c.id===shown.id?{...c,notes}:c)})}
          onClose={()=>setSheetId("")} onAdd={n=>addMonster(card,n)} />}
      </main>

      {onBoard && bestiaryOpen && (
        <Modal label="Bestiariusz" close={() => setBestiaryOpen(false)}>
          <div onClick={(event) => event.stopPropagation()}>{bestiary}</div>
        </Modal>
      )}



      {shortcuts && <Modal label="Skróty klawiaturowe" close={()=>setShortcuts(false)}>
        <section className="catalog"><header><h2>Skróty</h2><button onClick={()=>setShortcuts(false)}>Zamknij</button></header>
          <p>N — następna tura · P — poprzednia tura</p><p>Ctrl / ⌘ + Z — cofnij · dodaj Shift, aby ponowić</p>
          <p>? — lista skrótów · Esc — zamknij okno</p>
          <small>Poprzednia tura przesuwa tylko kolejkę. Użyj cofania, aby odtworzyć wygasły efekt.</small>
        </section></Modal>}
      {effectActor && <EffectsEditor selected={effectEditor?.selected} state={session} actor={effectActor} order={order} close={()=>setEffectEditor(null)} update={next=>updateSession(()=>next)} />}
      {healthActor && <HealthEditor actor={healthActor} temp={session.tempHp?.[healthId]??0} close={()=>setHealthId("")} apply={applyHealth}/>}
      {areaOpen && <AreaDamage targets={order.filter(c=>c.hp>0 && canChange(c))} session={session} close={()=>setAreaOpen(false)} apply={applyHealth}/>}
      {pendingConfirm && (
        <Modal label="Potwierdzenie" close={() => setPendingConfirm(null)}>
          <div className="confirm-dialog" aria-labelledby="pending-confirm-title">
            <p id="pending-confirm-title">{pendingConfirm.title}</p>
            <div className="confirm-actions">
              <button type="button" className="ghost" onClick={() => setPendingConfirm(null)}>
                Anuluj
              </button>
              <button
                type="button"
                className="start"
                onClick={() => {
                  const action = pendingConfirm.onConfirm;
                  setPendingConfirm(null);
                  action();
                }}
              >
                {pendingConfirm.confirmLabel}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {playedPrompt && (
        <Modal label="Oznaczenie wyniku" close={() => declinePlayedPrompt()}>
          <div className="confirm-dialog" aria-labelledby="played-prompt-title">
            <p id="played-prompt-title">Czy oznaczyć potyczkę jako rozegraną?</p>
            <div className="confirm-actions">
              <button type="button" className="ghost" onClick={declinePlayedPrompt}>
                Nie
              </button>
              <button type="button" className="start" onClick={markEncounterPlayed}>
                Tak
              </button>
            </div>
          </div>
        </Modal>
      )}

      {selected && (
        <MonsterSheet
          monster={selected}
          onClose={() => setSelected(null)}
          onAdd={(count) => addMonster(selected, count)}
          onAddNpc={(count) => addMonster(selected, count, true)}
        />
      )}

      {partyOpen && (
        <Modal label="Drużyna" close={() => setPartyOpen(false)}>
          <aside className="catalog" onClick={(event) => event.stopPropagation()}>
            <header>
              <h2>Drużyna · {onBoard ? "tylko ta walka" : campaign.name}</h2>
              <button type="button" className="ghost" onClick={() => setPartyOpen(false)}>
                Zamknij
              </button>
            </header>
            <form
              className="add-card"
              onSubmit={(event) => {
                event.preventDefault();
                addPartyMember();
              }}
            >
              <strong>Dodaj gracza</strong>
              <input
                placeholder="Imię postaci"
                value={partyForm.name}
                onChange={(event) => setPartyForm({ ...partyForm, name: event.target.value })}
              />
              <div className="mini-grid">
                <label>
                  PW
                  <input
                    type="number"
                    required min={1} value={partyForm.maxHp}
                    onChange={(event) => setPartyForm({ ...partyForm, maxHp: Number(event.target.value) })}
                  />
                </label>
                <label>
                  KP
                  <input
                    type="number"
                    value={partyForm.ac}
                    onChange={(event) => setPartyForm({ ...partyForm, ac: Number(event.target.value) })}
                  />
                </label>
                <label>
                  Inic.
                  <input
                    type="number"
                    value={partyForm.initBonus}
                    onChange={(event) => setPartyForm({ ...partyForm, initBonus: Number(event.target.value) })}
                  />
                </label>
                <label>
                  Poz.
                  <input
                    type="number"
                    value={partyForm.level}
                    onChange={(event) => setPartyForm({ ...partyForm, level: Number(event.target.value) })}
                  />
                </label>
              </div>
              <label>
                Kolor
                <input
                  type="color"
                  value={partyForm.color}
                  onChange={(event) => setPartyForm({ ...partyForm, color: event.target.value })}
                />
              </label>
              <label>
                Opis
                <textarea
                  value={partyForm.notes}
                  onChange={(event) => setPartyForm({ ...partyForm, notes: event.target.value })}
                />
              </label>
              <button type="submit">{onBoard ? "Dodaj do tej walki" : "Dodaj do kampanii"}</button>
            </form>
          </aside>
        </Modal>
      )}

      {settingsOpen && (
        <Modal label="Ustawienia" close={() => setSettingsOpen(false)}>
          <aside className="catalog" onClick={(event) => event.stopPropagation()}>
            <header>
              <h2>Ustawienia</h2>
              <button type="button" className="ghost" onClick={() => setSettingsOpen(false)}>
                Zamknij
              </button>
            </header>
            <div className="row-actions">
              <button onClick={exportBackup}>Eksportuj JSON</button>
              <button onClick={() => {setSettingsOpen(false); importInput.current?.click();}}>Importuj JSON</button>
            </div>
            <label className="check-row"><input type="checkbox" checked={!!store.autoSheet}
              onChange={e=>patchStore(current=>({...current,autoSheet:e.target.checked}))}/>Automatycznie pokazuj kartę w turze potwora na szerokim ekranie</label>
            <p className="muted">Dane są przechowywane lokalnie w tej przeglądarce.</p>
            <div className="tabs">
              <button type="button" className={settingsTab === "party" ? "start" : "ghost"} onClick={() => setSettingsTab("party")}>
                Drużyna
              </button>
              <button type="button" className={settingsTab === "enemies" ? "start" : "ghost"} onClick={() => setSettingsTab("enemies")}>
                Wrogowie
              </button>
              <button type="button" className={settingsTab === "look" ? "start" : "ghost"} onClick={() => setSettingsTab("look")}>
                Wygląd
              </button>
            </div>
            {settingsTab === "look" ? (
              <div className="settings-list">
                <p className="muted">Wybierz układ kart uczestników walki.</p>
                <label className="check-row">
                  <input
                    type="radio"
                    name="layout"
                    checked={settings.layout === "list"}
                    onChange={() =>
                      patchStore((current) => ({
                        ...current,
                        settings: { ...current.settings, layout: "list" },
                      }))
                    }
                  />
                  Lista — karty jedna pod drugą
                </label>
                <label className="check-row">
                  <input
                    type="radio"
                    name="layout"
                    checked={settings.layout === "tiles"}
                    onChange={() =>
                      patchStore((current) => ({
                        ...current,
                        settings: { ...current.settings, layout: "tiles" },
                      }))
                    }
                  />
                  Kafelki — kwadratowe karty obok siebie
                </label>
              </div>
            ) : (
              <>
                <p className="muted">
                  {settingsTab === "party"
                    ? "Domyślnie drużyna nie pokazuje PW ani przycisków obrażeń."
                    : "Ustawienia kart wrogów i NPC w potyczce."}
                </p>
                <div className="settings-list">
                  {(Object.keys(STAT_LABELS) as StatKey[])
                    .filter((key) => settingsTab === "party" || key !== "level")
                    .map((key) => (
                      <label key={key} className="check-row">
                        <input
                          type="checkbox"
                          checked={settings[settingsTab].stats[key]}
                          onChange={(event) =>
                            toggleSideSettings(settingsTab, (current) => ({
                              ...current,
                              stats: { ...current.stats, [key]: event.target.checked },
                            }))
                          }
                        />
                        {STAT_LABELS[key]}
                      </label>
                    ))}
                  <label className="check-row">
                    <input
                      type="checkbox"
                      checked={settings[settingsTab].hpControls}
                      onChange={(event) => toggleSideSettings(settingsTab, { hpControls: event.target.checked })}
                    />
                    Dodawanie i odejmowanie PW
                  </label>
                  {settingsTab === "enemies" && (
                    <label>
                      Kolor NPC
                      <input
                        type="color"
                        value={settings.npcColor}
                        onChange={(event) =>
                          patchStore((current) => ({
                            ...current,
                            settings: { ...current.settings, npcColor: event.target.value },
                          }))
                        }
                      />
                    </label>
                  )}
                </div>
              </>
            )}
            <button
              type="button"
              className="ghost"
              onClick={() => patchStore((current) => ({ ...current, settings: DEFAULT_SETTINGS }))}
            >
              Przywróć domyślne
            </button>
          </aside>
        </Modal>
      )}

      {(editingParty || editingCombatant) && (
        <Modal label="Edycja postaci" close={() => setEditTarget(null)}>
          <aside className="catalog" onClick={(event) => event.stopPropagation()}>
            <header>
              <h2>Edycja postaci</h2>
              <button type="button" className="ghost" onClick={() => setEditTarget(null)}>
                Zamknij
              </button>
            </header>
            {editingParty && (
              <EditForm
                name={editingParty.name}
                maxHp={editingParty.maxHp}
                hp={editingParty.hp}
                ac={editingParty.ac}
                initBonus={editingParty.initBonus}
                notes={editingParty.notes}
                color={editingParty.color}
                level={editingParty.level}
                onChange={(patch) =>
                  setParty((current) =>
                    current.map((item) =>
                      item.id === editingParty.id
                        ? {
                            ...item,
                            ...patch,
                            hp: Math.min(patch.hp ?? item.hp, patch.maxHp ?? item.maxHp),
                          }
                        : item,
                    ),
                  )
                }
              />
            )}
            {editingCombatant && (
              <>
                <EditForm
                  name={editingCombatant.name}
                  maxHp={editingCombatant.maxHp}
                  hp={editingCombatant.hp}
                  ac={editingCombatant.ac}
                  initBonus={editingCombatant.initBonus}
                  notes={editingCombatant.notes ?? ""}
                  onChange={(patch) => {
                    const nextHp = Math.min(patch.hp ?? editingCombatant.hp, patch.maxHp ?? editingCombatant.maxHp);
                    const enemies = session.enemies.map((item) =>
                      item.id === editingCombatant.id ? { ...item, ...patch, hp: nextHp } : item,
                    );
                    if ((patch.hp !== undefined || patch.maxHp !== undefined) && finishIfWiped(enemies)) return;
                    updateSession((current) => ({
                      ...current,
                      enemies: current.enemies.map((item) =>
                        item.id === editingCombatant.id
                          ? {
                              ...item,
                              ...patch,
                              hp: Math.min(patch.hp ?? item.hp, patch.maxHp ?? item.maxHp),
                            }
                          : item,
                      ),
                    }));
                    if (!session.waves && (patch.hp !== undefined || patch.maxHp !== undefined)) considerPlayedPrompt(enemies);
                  }}
                />
                <label className="check-row">
                  <input
                    type="checkbox"
                    checked={editingCombatant.side === "npc"}
                    onChange={() =>
                      updateSession((current) => ({
                        ...current,
                        enemies: current.enemies.map((item) =>
                          item.id === editingCombatant.id
                            ? {
                                ...item,
                                side: item.side === "npc" ? "enemy" : "npc",
                                color: item.side === "npc" ? undefined : settings.npcColor,
                              }
                            : item,
                        ),
                      }))
                    }
                  />
                  Ta postać jest NPC
                </label>
              </>
            )}
          </aside>
        </Modal>
      )}
      </div>
    </div>
  );
}

function CardMenu({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    function onPointer(event: MouseEvent) {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
    }
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, [menuOpen]);

  return (
    <div className="card-menu" ref={menuRef}>
      <button
        type="button"
        className="hamburger"
        aria-label="Ustawienia postaci"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((open) => !open)}
      >
        <span />
        <span />
        <span />
      </button>
      {menuOpen && (
        <div
          className="card-menu-panel"
          onClick={() => setMenuOpen(false)}
        >
          {children}
        </div>
      )}
    </div>
  );
}

function roleLabel(side: Side) {
  if (side === "player") return "Gracz";
  if (side === "npc") return "NPC";
  return "Wróg";
}

function EditForm({
  name,
  maxHp,
  hp,
  ac,
  initBonus,
  notes,
  color,
  level,
  onChange,
}: {
  name: string;
  maxHp: number;
  hp: number;
  ac: number;
  initBonus: number;
  notes: string;
  color?: string;
  level?: number;
  onChange: (patch: Partial<{ name: string; maxHp: number; hp: number; ac: number; initBonus: number; notes: string; color: string; level: number }>) => void;
}) {
  return (
    <div className="edit-form">
      <label>
        Nazwa
        <input value={name} onChange={(event) => onChange({ name: event.target.value })} />
      </label>
      <div className="mini-grid">
        <label>
          Max PW
          <input type="number" min={1} value={maxHp} onChange={e=>{if(e.target.validity.valid && Number.isSafeInteger(e.target.valueAsNumber)) onChange({maxHp:e.target.valueAsNumber})}} />
        </label>
        <label>
          Aktualne PW
          <input type="number" min={0} max={maxHp} value={hp} onChange={e=>{if(e.target.validity.valid && Number.isSafeInteger(e.target.valueAsNumber)) onChange({hp:e.target.valueAsNumber})}} />
        </label>
        <label>
          KP
          <input type="number" value={ac} onChange={(event) => onChange({ ac: Number(event.target.value) })} />
        </label>
        <label>
          Premia inic.
          <input type="number" value={initBonus} onChange={(event) => onChange({ initBonus: Number(event.target.value) })} />
        </label>
        {level !== undefined && (
          <label>
            Poziom
            <input type="number" value={level} onChange={(event) => onChange({ level: Number(event.target.value) })} />
          </label>
        )}
        {color && (
          <label>
            Kolor
            <input type="color" value={color} onChange={(event) => onChange({ color: event.target.value })} />
          </label>
        )}
      </div>
      <label>
        Opis
        <textarea value={notes} onChange={(event) => onChange({ notes: event.target.value })} />
      </label>
    </div>
  );
}

function CombatCard({
  temp, onDamage, onHealth,
  extra,
  combatant,
  active,
  settings,
  monster,
  prep = false,
  row = false,
  onOpen,
  onHp,
  onInitiative,
  onReroll,
  onEdit,
  onToggleNpc,
  onRemove,
}: {
  combatant: Combatant;
  active: boolean;
  settings: Settings;
  monster?: Monster;
  temp?:number;
  onDamage?:(amount:number)=>void;
  onHealth?:()=>void;
  extra?: ReactNode;
  prep?: boolean;
  row?: boolean;
  onOpen: (monster: Monster) => void;
  onHp: (hp: number) => void;
  onInitiative: (value: number | null) => void;
  onReroll: () => void;
  onEdit: () => void;
  onToggleNpc?: () => void;
  onRemove?: () => void;
}) {
  const dead = combatant.hp <= 0;
  const group = combatant.side === "player" ? settings.party : settings.enemies;
  const showHp = group.stats.hp;
  const showAc = group.stats.ac;
  const showInitBonus = group.stats.initBonus;
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    function onPointer(event: MouseEvent) {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
    }
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, [menuOpen]);

  const tools = (
    <>
      <input
        type="number"
        aria-label="Inicjatywa"
        value={combatant.initiative ?? ""}
        onChange={(event) => {
          const value = event.target.value;
          if ((!row && onRemove) || value !== "") onInitiative(value === "" ? null : Number(value));
        }}
      />
      <button type="button" className="ghost" onClick={onReroll}>
        {combatant.groupId ? "Przerzut grupy" : "Przerzut"}
      </button>
      <button
        type="button"
        className="ghost"
        onClick={() => {
          setMenuOpen(false);
          onEdit();
        }}
      >
        Edytuj
      </button>
      {prep && onToggleNpc && (
        <label className="check-row">
          <input
            type="checkbox"
            checked={combatant.side === "npc"}
            onChange={onToggleNpc}
          />
          NPC
        </label>
      )}
      {onRemove && (
        <button type="button" className="text-danger" onClick={onRemove}>
          Usuń
        </button>
      )}
    </>
  );

  return (
    <article
      className={`combat-card ${row ? "combat-row" : ""} ${prep ? "prep-card" : ""} ${combatant.side} ${active ? "active" : ""} ${dead ? "defeated" : ""}`}
      style={{
        ...(!row && combatant.color ? { borderColor: combatant.color } : {}),
        ["--card-accent" as string]: combatant.color || (combatant.side === "player" ? "var(--ally)" : combatant.side === "npc" ? "var(--npc)" : "var(--enemy)"),
      }}
    >
      {active && !row && <span className="turn-flag">Tura</span>}
      {row ? (
        <>
          <div className="init-badge">{dead ? "☠" : (combatant.initiative ?? "—")}</div>
          <div className="combat-identity">
            <div className="combat-name">
              {monster ? (
                <button type="button" className="linkish" onClick={() => onOpen(monster)}>
                  {combatant.name}
                </button>
              ) : (
                <strong>{combatant.name}</strong>
              )}
              {active && <span className="turn-flag">Tura</span>}
              {extra}
            </div>
            {combatant.notes && <small>{combatant.notes}</small>}
          </div>
          <span
            className={`badge ${combatant.side}`}
            style={combatant.color ? { background: combatant.color } : undefined}
          >
            {roleLabel(combatant.side)}
          </span>
          <span className="stat-cell ac-cell">{showAc ? combatant.ac : "—"}</span>
          {showHp ? (
            <HpControls hp={combatant.hp} maxHp={combatant.maxHp} showHp={showHp} temp={temp} mode="readout" onChange={onHp} />
          ) : (
            <span className="stat-cell missing-hp">—</span>
          )}
          <div className="hp-change">
            <HpControls
              hp={combatant.hp}
              maxHp={combatant.maxHp}
              showHp={showHp}
              showControls={group.hpControls}
              mode="controls" onDamage={onDamage} onEdit={onHealth}
              onChange={onHp}
            />
          </div>
          <div className="card-menu" ref={menuRef}>
            <button
              type="button"
              className="hamburger"
              aria-label="Ustawienia postaci"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
            >
              <span />
              <span />
              <span />
            </button>
            {menuOpen && <div className="card-menu-panel">{tools}</div>}
          </div>
        </>
      ) : (
        <>
          <div className="combat-top">
            <div className="init-badge">{dead ? "☠" : (combatant.initiative ?? "—")}</div>
            <div className="combat-identity">
              {monster ? (
                <button type="button" className="linkish" onClick={() => onOpen(monster)}>
                  {combatant.name}
                </button>
              ) : (
                <strong>{combatant.name}</strong>
              )}
              <p className="muted">
                {showAc ? `KP ${combatant.ac}` : ""}
                {showInitBonus ? `${showAc ? " · " : ""}inic. ${combatant.initBonus >= 0 ? `+${combatant.initBonus}` : combatant.initBonus}` : ""}
                {prep && combatant.crLabel ? ` · SW ${combatant.crLabel}` : ""}
              </p>
              {combatant.notes && <small>{combatant.notes}</small>}
            </div>
            <span
              className={`badge ${combatant.side}`}
              style={combatant.color ? { background: combatant.color } : undefined}
            >
              {roleLabel(combatant.side)}
            </span>
            <div className="card-menu" ref={menuRef}>
              <button
                type="button"
                className="hamburger"
                aria-label="Ustawienia postaci"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((open) => !open)}
              >
                <span />
                <span />
                <span />
              </button>
              {menuOpen && <div className="card-menu-panel">{tools}</div>}
            </div>
          </div>
          <HpControls
            hp={combatant.hp}
            maxHp={combatant.maxHp}
            showHp={showHp}
            showControls={false}
            onChange={onHp}
          />
        </>
      )}
    </article>
  );
}
