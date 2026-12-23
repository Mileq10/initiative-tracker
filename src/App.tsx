import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { HpControls } from "./components/HpControls";
import { LootPanel } from "./components/LootPanel";
import { MonsterSheet } from "./components/MonsterSheet";
import { NavTree } from "./components/NavTree";
import {
  buildOrder,
  dexMod,
  difficultyLabel,
  encounterMultiplier,
  livingThenDead,
  monsterDifficulty,
  nextTurnId,
  prevTurnId,
  randomEncounter,
  rollD20,
  uid,
} from "./lib/combat";
import { sizeLabel, typeLabel } from "./lib/labels";
import { rollLoot } from "./lib/loot";
import { blankGameSession, blankSession, loadStore, saveStore } from "./lib/storage";
import type {
  Campaign,
  Combatant,
  GameSession,
  Monster,
  PartyMember,
  SavedEncounter,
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

export default function App() {
  const [monsters, setMonsters] = useState<Monster[]>([]);
  const [store, setStore] = useState(() => loadStore());
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [crFilter, setCrFilter] = useState("all");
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

  const campaign = store.campaigns.find((item) => item.id === store.activeCampaignId) ?? store.campaigns[0];
  const gameSession =
    campaign.sessions.find((item) => item.id === store.activeSessionId) ?? campaign.sessions[0] ?? blankGameSession();
  const party = campaign.party;
  const session = store.sessions[gameSession.id] ?? blankSession();
  const savedEncounterId =
    session.encounterId && gameSession.encounters.some((item) => item.id === session.encounterId)
      ? session.encounterId
      : (gameSession.encounters.find((item) => item.name === session.encounterName)?.id ?? null);
  const settings = store.settings;
  const fight = session.phase === "fight";
  const ended = session.phase === "ended";
  const onBoard = fight || ended;

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}monsters.json`)
      .then((res) => {
        if (!res.ok) throw new Error("Nie udało się wczytać glosariusza");
        return res.json() as Promise<Monster[]>;
      })
      .then(setMonsters)
      .catch((error: Error) => setLoadError(error.message));
  }, []);

  useEffect(() => saveStore(store), [store]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  function notify(message: string) {
    setToast(message);
  }

  const monsterById = useMemo(() => new Map(monsters.map((monster) => [monster.id, monster])), [monsters]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return monsters.filter((monster) => {
      if (q && !monster.name.toLowerCase().includes(q) && !typeLabel(monster.type).includes(q)) return false;
      if (typeFilter !== "all" && monster.type !== typeFilter) return false;
      if (crFilter === "low" && monster.cr > 1) return false;
      if (crFilter === "mid" && (monster.cr < 2 || monster.cr > 5)) return false;
      if (crFilter === "high" && (monster.cr < 6 || monster.cr > 10)) return false;
      if (crFilter === "epic" && monster.cr < 11) return false;
      if (difficultyFilter !== "all" && monsterDifficulty(monster.xp, party) !== difficultyFilter) return false;
      return true;
    });
  }, [monsters, query, typeFilter, crFilter, difficultyFilter, party]);

  const order = useMemo(() => {
    const built = buildOrder(session.enemies, party, session.joined).map((combatant) => {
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
    return livingThenDead(built);
  }, [session.enemies, party, session.joined, settings.npcColor]);

  const waitingPlayers = party.filter((member) => session.joined[member.id] === undefined);
  const joinedCount = party.length - waitingPlayers.length;
  const foes = session.enemies.filter((enemy) => enemy.side !== "npc");
  const livingFoes = foes.filter((enemy) => enemy.hp > 0);
  const enemiesReady = foes.length > 0 && foes.every((enemy) => enemy.initiative !== null) && livingFoes.length > 0;
  const canStart = session.phase === "prep" && enemiesReady;
  const canBeginTurns = party.length === 0 || joinedCount > 0;
  const turnsOpen = fight && Boolean(session.turnsStarted);
  const lootReady = ended;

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
      return { ...current, sessions: { ...current.sessions, [gameSession.id]: next } };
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
    updateCampaign((current) => ({ ...current, party: updater(current.party) }));
  }

  function addMonster(monster: Monster, count: number, asNpc = false) {
    const start = session.enemies.filter((enemy) => enemy.monsterId === monster.id).length;
    const added: Combatant[] = Array.from({ length: count }, (_, index) => ({
      id: uid("enemy"),
      side: asNpc ? "npc" : "enemy",
      name: count === 1 && start === 0 ? monster.name : `${monster.name} ${start + index + 1}`,
      monsterId: monster.id,
      maxHp: monster.hp,
      hp: monster.hp,
      ac: monster.ac,
      dex: monster.dex,
      initBonus: dexMod(monster.dex),
      initiative: null,
      crLabel: monster.crLabel,
      xp: monster.xp,
      notes: "",
      color: asNpc ? settings.npcColor : undefined,
    }));
    updateSession((current) => ({ ...current, enemies: [...current.enemies, ...added] }));
    setSelected(null);
    notify(count === 1 ? `Dodano ${added[0].name}` : `Dodano ${count} × ${monster.name}`);
  }

  function addCustom() {
    if (!customForm.name.trim()) return;
    const enemy: Combatant = {
      id: uid("enemy"),
      side: customForm.npc ? "npc" : "enemy",
      name: customForm.name.trim(),
      maxHp: customForm.hp,
      hp: customForm.hp,
      ac: customForm.ac,
      dex: customForm.dex,
      initBonus: dexMod(customForm.dex),
      initiative: null,
      notes: "",
      color: customForm.npc ? settings.npcColor : undefined,
    };
    updateSession((current) => ({ ...current, enemies: [...current.enemies, enemy] }));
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
    if (savedEncounterId) {
      updateGameSession((current) => ({
        ...current,
        encounters: current.encounters.map((item) => (item.id === savedEncounterId ? { ...item, played: true } : item)),
      }));
    }
    updateSession({ played: true });
    setPlayedPrompt(false);
  }

  function declinePlayedPrompt() {
    playedDeclined.current = true;
    setPlayedPrompt(false);
  }

  function finishIfWiped(enemies: Combatant[]) {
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

  function setCombatantHp(combatant: Combatant, hp: number) {
    if (combatant.side === "player" && combatant.partyId) {
      setParty((current) => current.map((member) => (member.id === combatant.partyId ? { ...member, hp } : member)));
      return;
    }
    const enemies = session.enemies.map((enemy) => (enemy.id === combatant.id ? { ...enemy, hp } : enemy));
    if (finishIfWiped(enemies)) return;
    updateSession((current) => ({
      ...current,
      enemies: current.enemies.map((enemy) => (enemy.id === combatant.id ? { ...enemy, hp } : enemy)),
    }));
  }

  function rollEnemy(id: string) {
    updateSession((current) => ({
      ...current,
      enemies: current.enemies.map((enemy) =>
        enemy.id === id ? { ...enemy, initiative: rollD20() + enemy.initBonus } : enemy,
      ),
    }));
  }

  function rollEnemies() {
    updateSession((current) => ({
      ...current,
      enemies: current.enemies.map((enemy) => ({
        ...enemy,
        initiative: rollD20() + enemy.initBonus,
      })),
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
    const solo = party.length === 0;
    updateSession((current) => {
      const enemies = current.enemies.map((enemy) =>
        enemy.side === "npc" && enemy.initiative === null ? { ...enemy, initiative: rollD20() + enemy.initBonus } : enemy,
      );
      const nextOrder = livingThenDead(buildOrder(enemies, party, {}));
      return {
        ...current,
        enemies,
        phase: "fight",
        joined: {},
        turnsStarted: solo,
        turnId: solo ? (nextOrder.find((item) => item.hp > 0)?.id ?? null) : null,
        round: 1,
      };
    });
    setBestiaryOpen(false);
    setJoinDraft({});
    notify("Konflikt rozpoczęty");
  }

  function beginTurns() {
    if (!fight || session.turnsStarted || !canBeginTurns) return;
    const nextOrder = livingThenDead(buildOrder(session.enemies, party, session.joined));
    updateSession({
      turnsStarted: true,
      turnId: nextOrder.find((item) => item.hp > 0)?.id ?? null,
    });
    notify(joinedCount === 1 ? "Walka z jednym graczem" : `W walce ${joinedCount} graczy`);
  }

  function endFight() {
    if (session.phase !== "fight") return;
    updateSession({ phase: "ended" });
    notify("Walka zakończona");
    if (!encounterAlreadyPlayed() && !playedDeclined.current) setPlayedPrompt(true);
  }

  function returnToPrep() {
    setParty((current) => current.map((member) => ({ ...member, hp: member.maxHp })));
    updateSession((current) => ({
      ...current,
      phase: "prep",
      turnId: null,
      joined: {},
      round: 1,
      turnsStarted: false,
      enemies: current.enemies.map((enemy) => ({
        ...enemy,
        hp: enemy.maxHp,
        initiative: null,
        loot: undefined,
      })),
    }));
    setJoinDraft({});
    setPlayedPrompt(false);
    playedDeclined.current = false;
    notify("Wrócono do przygotowania");
  }

  function encounterDirty() {
    const saved = savedEncounterId ? gameSession.encounters.find((item) => item.id === savedEncounterId) : undefined;
    if (!saved) {
      return session.enemies.length > 0 || (session.encounterName.trim() !== "" && session.encounterName !== "Nowa potyczka");
    }
    if (saved.name !== session.encounterName) return true;
    if (saved.enemies.length !== session.enemies.length) return true;
    return saved.enemies.some((enemy, index) => {
      const current = session.enemies[index];
      return !current || enemy.name !== current.name || enemy.maxHp !== current.maxHp || (enemy.side ?? "enemy") !== current.side;
    });
  }

  function beginNewEncounter() {
    updateSession(blankSession());
    setJoinDraft({});
    setPlayedPrompt(false);
    playedDeclined.current = false;
    setNavOpen(false);
    notify("Nowa potyczka");
  }

  function requestNewEncounter() {
    if (!encounterDirty()) {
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
      openEncounter(campaignId, sessionId, encounterId);
      return;
    }
    if (!encounterDirty() && session.phase === "prep") {
      openEncounter(campaignId, sessionId, encounterId);
      return;
    }
    setPendingConfirm({
      title: "Przełączenie potyczki porzuci niezapisany stan bieżącej walki albo przygotowania. Kontynuować?",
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
          updateSession(blankSession());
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
    const addedCounts = new Map<string, number>();
    const added: Combatant[] = picks.map((monster) => {
      const next = (addedCounts.get(monster.id) ?? 0) + 1;
      addedCounts.set(monster.id, next);
      const existing = session.enemies.filter((enemy) => enemy.monsterId === monster.id).length;
      const total = picks.filter((item) => item.id === monster.id).length + existing;
      const index = existing + next;
      return {
        id: uid("enemy"),
        side: "enemy",
        name: total === 1 ? monster.name : `${monster.name} ${index}`,
        monsterId: monster.id,
        maxHp: monster.hp,
        hp: monster.hp,
        ac: monster.ac,
        dex: monster.dex,
        initBonus: dexMod(monster.dex),
        initiative: null,
        crLabel: monster.crLabel,
        xp: monster.xp,
        notes: "",
      };
    });
    updateSession((current) => ({ ...current, enemies: [...current.enemies, ...added] }));
    notify(`Dodano ${added.length} losowych wrogów`);
  }

  function assignLoot(enemyId: string, dexterity: number | null) {
    updateSession((current) => ({
      ...current,
      enemies: current.enemies.map((enemy) =>
        enemy.id === enemyId && enemy.side !== "npc" && !enemy.loot
          ? { ...enemy, loot: rollLoot(enemy.crLabel, dexterity) }
          : enemy,
      ),
    }));
  }

  function advance(direction: 1 | -1) {
    if (!turnsOpen) return;
    const result = direction === 1 ? nextTurnId(order, session.turnId) : prevTurnId(order, session.turnId);
    updateSession((current) => ({
      ...current,
      turnId: result.turnId,
      round: result.wrapped ? Math.max(1, (current.round || 1) + direction) : current.round || 1,
    }));
  }

  function encounterSnapshot(id: string): SavedEncounter {
    return {
      id,
      name: session.encounterName.trim() || "Potyczka bez nazwy",
      savedAt: new Date().toISOString(),
      enemies: session.enemies.map((enemy) => ({
        monsterId: enemy.monsterId ?? "",
        name: enemy.name,
        maxHp: enemy.maxHp,
        ac: enemy.ac,
        dex: enemy.dex,
        initBonus: enemy.initBonus,
        crLabel: enemy.crLabel,
        xp: enemy.xp,
        side: enemy.side,
        notes: enemy.notes,
      })),
    };
  }

  function saveEncounter() {
    const existingId = savedEncounterId;
    const existing = existingId ? gameSession.encounters.find((item) => item.id === existingId) : undefined;
    const entry = {
      ...encounterSnapshot(existingId ?? uid("fight")),
      played: Boolean(existing?.played || session.played),
    };
    updateGameSession((current) => {
      const index = current.encounters.findIndex((item) => item.id === entry.id);
      if (index === -1) return { ...current, encounters: [entry, ...current.encounters] };
      return {
        ...current,
        encounters: current.encounters.map((item) => (item.id === entry.id ? entry : item)),
      };
    });
    updateSession({ encounterId: entry.id, encounterName: entry.name });
    notify(existingId ? "Zaktualizowano potyczkę" : "Zapisano potyczkę");
  }

  function editEncounter() {
    if (!savedEncounterId && session.enemies.length === 0 && !session.encounterName.trim()) return;
    if (onBoard) returnToPrep();
    setPrepBestiaryOpen(true);
    notify("Edycja potyczki");
  }

  function resetEncounter() {
    setParty((current) => current.map((member) => ({ ...member, hp: member.maxHp })));
    updateSession((current) => ({
      ...current,
      phase: "prep",
      joined: {},
      turnId: null,
      round: 1,
      turnsStarted: false,
      enemies: current.enemies.map((enemy) => ({
        ...enemy,
        hp: enemy.maxHp,
        initiative: null,
        loot: undefined,
      })),
    }));
    setJoinDraft({});
    setPlayedPrompt(false);
    playedDeclined.current = false;
    notify("Zresetowano potyczkę");
  }

  function addPartyMember() {
    if (!partyForm.name.trim()) return;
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

  function selectCampaign(id: string) {
    const next = store.campaigns.find((item) => item.id === id);
    if (!next) return;
    patchStore((current) => ({
      ...current,
      activeCampaignId: id,
      activeSessionId: next.sessions[0]?.id ?? current.activeSessionId,
    }));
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
        [sessionId]: {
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

  const bestiary = (
    <section className={`panel bestiary ${onBoard ? "drawer" : ""}`}>
      <div className="section-head spread">
        <div>
          <h2>Glosariusz</h2>
          <p>Kliknij nazwę, żeby zobaczyć kartę. Możesz dodać postać jako wroga albo NPC.</p>
        </div>
        <div className="row-actions">
          <button type="button" onClick={addRandomEnemies} disabled={party.length === 0 || monsters.length === 0}>
            Losowi wrogowie
          </button>
          <button
            type="button"
            className="ghost"
            onClick={() => (onBoard ? setBestiaryOpen(false) : setPrepBestiaryOpen(false))}
          >
            Schowaj
          </button>
        </div>
      </div>
      {loadError && <p className="error">{loadError}</p>}
      <div className="filters">
        <input placeholder="Szukaj, np. kobold" value={query} onChange={(event) => setQuery(event.target.value)} />
        <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
          <option value="all">Wszystkie typy</option>
          {types.map((type) => (
            <option key={type} value={type}>
              {typeLabel(type)}
            </option>
          ))}
        </select>
        <select value={crFilter} onChange={(event) => setCrFilter(event.target.value)}>
          <option value="all">Każde SW</option>
          <option value="low">SW 0–1</option>
          <option value="mid">SW 2–5</option>
          <option value="high">SW 6–10</option>
          <option value="epic">SW 11+</option>
        </select>
        <select value={difficultyFilter} onChange={(event) => setDifficultyFilter(event.target.value)}>
          <option value="all">Każda trudność</option>
          <option value="Trywialne">Trywialne</option>
          <option value="Łatwe">Łatwe</option>
          <option value="Średnie">Średnie</option>
          <option value="Trudne">Trudne</option>
          <option value="Śmiertelne">Śmiertelne</option>
        </select>
      </div>
      <div className="monster-table-wrap">
        <table className="monster-table">
          <thead>
            <tr>
              <th>Nazwa</th>
              <th>SW</th>
              <th>Trudność</th>
              <th>PW</th>
              <th>KP</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((monster) => (
              <tr key={monster.id}>
                <td>
                  <button type="button" className="linkish" onClick={() => setSelected(monster)}>
                    {monster.name}
                  </button>
                  <small>
                    {sizeLabel(monster.size)} {typeLabel(monster.type)}
                  </small>
                </td>
                <td>{monster.crLabel}</td>
                <td>{monsterDifficulty(monster.xp, party)}</td>
                <td>{monster.hp}</td>
                <td>{monster.ac}</td>
                <td className="row-actions">
                  <button type="button" onClick={() => addMonster(monster, 1)}>
                    +1
                  </button>
                  <button type="button" className="ghost" onClick={() => addMonster(monster, 1, true)}>
                    NPC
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
            value={customForm.hp}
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
    <div className={`app shell ${onBoard ? "in-fight" : ""} layout-${settings.layout}`}>
      <NavTree
        campaigns={store.campaigns}
        activeCampaignId={campaign.id}
        activeSessionId={gameSession.id}
        activeEncounterId={savedEncounterId}
        activeEncounterName={session.encounterName}
        open={navOpen}
        onClose={() => setNavOpen(false)}
        onSelectCampaign={selectCampaign}
        onSelectSession={selectSession}
        onLoadEncounter={requestOpenEncounter}
        onDeleteEncounter={requestDeleteEncounter}
        onAddCampaign={addCampaign}
        onAddSession={addGameSession}
        activeEncounterPlayed={
          savedEncounterId
            ? Boolean(gameSession.encounters.find((item) => item.id === savedEncounterId)?.played)
            : Boolean(session.played)
        }
        onNewEncounter={requestNewEncounter}
      />
      <div className="workspace">
      <header className="topbar">
        <button
          type="button"
          className="hamburger nav-toggle"
          aria-label="Foldery kampanii"
          aria-expanded={navOpen}
          onClick={() => setNavOpen((open) => !open)}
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
          <span className={`phase-pill ${session.phase}`}>
            {fight
              ? `Konflikt · runda ${session.round || 1}`
              : ended
                ? `Walka zakończona · runda ${session.round || 1}`
                : "Przygotowanie"}
          </span>
          <button type="button" className="ghost" onClick={() => setPartyOpen(true)}>
            Drużyna ({party.length})
          </button>
          <button type="button" className="ghost" onClick={() => setSettingsOpen(true)}>
            Ustawienia
          </button>
          {(onBoard || !prepBestiaryOpen) && (
            <button
              type="button"
              className="ghost"
              onClick={() => (onBoard ? setBestiaryOpen(true) : setPrepBestiaryOpen(true))}
            >
              Glosariusz
            </button>
          )}
        </div>
      </header>

      {fight && turnsOpen && activeCombatant && (
        <div className="turn-banner">
          <span className="round-count">Runda {session.round || 1}</span>
          <span>Tura</span>
          <strong>{activeCombatant.name}</strong>
        </div>
      )}

      {ended && (
        <div className="turn-banner ended-banner">
          <span className="round-count">Runda {session.round || 1}</span>
          <span>Koniec</span>
          <strong>Walka zakończona</strong>
        </div>
      )}

      {!onBoard && (
        <section className="party-bar">
          <div className="section-head">
            <h2>Drużyna kampanii</h2>
            <p>Gracze zostają w kampanii. Ich inicjatywę uzupełnisz dopiero przy wejściu do konfliktu.</p>
          </div>
          <div className="party-stack">
            {party.length === 0 && <p className="empty">Dodaj graczy w panelu Drużyna — zostaną przy tej kampanii.</p>}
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
                  showControls={settings.party.hpControls}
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

      {fight && (!session.turnsStarted || waitingPlayers.length > 0) && (
        <section className="party-bar conflict-join">
          <div className="section-head spread">
            <div>
              <h2>{session.turnsStarted ? "Gracze poza walką" : "Inicjatywa drużyny"}</h2>
              <p>
                {session.turnsStarted
                  ? "Ci gracze nie są w kolejce. Mogą dołączyć w trakcie walki."
                  : "Dołącz graczy, którzy biorą udział. Wystarczy jeden. Inicjatywa nie przechodzi z poprzedniej potyczki."}
              </p>
            </div>
            {!session.turnsStarted && (
              <button type="button" className="start" onClick={beginTurns} disabled={!canBeginTurns}>
                Rozpocznij tury
              </button>
            )}
          </div>
          {!session.turnsStarted && !canBeginTurns && <p className="warn">Dołącz przynajmniej jednego gracza, żeby zacząć tury.</p>}
          <div className="party-stack">
            {(session.turnsStarted ? waitingPlayers : party).map((member) => {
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
                        placeholder="Inicjatywa"
                        value={joinDraft[member.id] ?? ""}
                        onChange={(event) => setJoinDraft((draft) => ({ ...draft, [member.id]: event.target.value }))}
                      />
                      <button
                        type="button"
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

      <main className={`layout ${onBoard || !prepBestiaryOpen ? "fight-layout" : ""}`}>
        {!onBoard && prepBestiaryOpen && bestiary}

        <section className="panel encounter">
          <div className="section-head spread">
            <div>
              <h2>
                {fight ? (
                  <>
                    Kolejka inicjatywy <span className="round-inline">· Runda {session.round || 1}</span>
                  </>
                ) : ended ? (
                  `Walka zakończona · runda ${session.round || 1}`
                ) : (
                  "Przygotowanie potyczki"
                )}
              </h2>
              {!onBoard && (
                <input
                  className="encounter-name"
                  value={session.encounterName}
                  onChange={(event) => updateSession({ encounterName: event.target.value })}
                  onKeyDown={(event) => {
                    if (event.key !== "Enter") return;
                    event.preventDefault();
                    saveEncounter();
                  }}
                />
              )}
            </div>
            <div className="encounter-tools">
              {onBoard && (
                <input
                  className="encounter-name"
                  value={session.encounterName}
                  onChange={(event) => updateSession({ encounterName: event.target.value })}
                  onKeyDown={(event) => {
                    if (event.key !== "Enter") return;
                    event.preventDefault();
                    saveEncounter();
                  }}
                />
              )}
              {!onBoard && (
                <button
                  type="button"
                  className="ghost"
                  onClick={requestNewEncounter}
                >
                  Dodaj nową potyczkę
                </button>
              )}
              {!onBoard && !prepBestiaryOpen && (
                <button type="button" className="ghost" onClick={() => setPrepBestiaryOpen(true)}>
                  Pokaż glosariusz
                </button>
              )}
              <button type="button" className="ghost" onClick={saveEncounter}>
                Zapisz potyczkę
              </button>
              <button
                type="button"
                className="ghost"
                onClick={editEncounter}
                disabled={!savedEncounterId && session.enemies.length === 0 && session.encounterName.trim() === ""}
              >
                Edytuj potyczkę
              </button>
              <button
                type="button"
                className="ghost"
                onClick={resetEncounter}
                disabled={session.enemies.length === 0 && party.length === 0}
              >
                Resetuj potyczkę
              </button>
              {!onBoard && (
                <>
                  <button type="button" onClick={rollEnemies} disabled={session.enemies.length === 0}>
                    Losuj inicjatywę
                  </button>
                  <button type="button" className="start" onClick={startFight} disabled={!canStart}>
                    Start konfliktu
                  </button>
                </>
              )}
              {ended && (
                <button
                  type="button"
                  className="ghost"
                  onClick={returnToPrep}
                >
                  Wróć do przygotowania
                </button>
              )}
            </div>
          </div>

          {!onBoard && (
            <div className="encounter-meta">
              <span>{foes.length} wrogów</span>
              <span>{rawXp} PD</span>
              <span>{difficultyLabel(adjustedXp, difficultyParty)}</span>
              {foes.length > 0 && livingFoes.length === 0 && <span className="warn">Wrogowie są pokonani. Zresetuj potyczkę albo wróć do przygotowania.</span>}
              {livingFoes.length > 0 && foes.some((enemy) => enemy.initiative === null) && <span className="warn">Najpierw wylosuj inicjatywę wrogów. NPC mogą wejść bez własnego rzutu.</span>}
              {enemiesReady && <span>Po starcie do walki może wejść jeden gracz albo część drużyny.</span>}
            </div>
          )}

          {!onBoard && (
            <div className={`card-stack ${settings.layout === "tiles" ? "tile-grid" : ""}`}>
              {session.enemies.length === 0 && (
                <p className="empty">Pusta potyczka. Zapisz ją teraz i uzupełnij przeciwników później albo dodaj ich z glosariusza.</p>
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
                  onInitiative={(value) =>
                    updateSession((current) => ({
                      ...current,
                      enemies: current.enemies.map((item) => (item.id === enemy.id ? { ...item, initiative: value } : item)),
                    }))
                  }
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
                  onRemove={() =>
                    updateSession((current) => ({
                      ...current,
                      enemies: current.enemies.filter((item) => item.id !== enemy.id),
                    }))
                  }
                  lootReady={lootReady && enemy.side !== "npc" && enemy.hp <= 0}
                  onLootSkip={() => assignLoot(enemy.id, null)}
                  onLootRoll={(dexterity) => assignLoot(enemy.id, dexterity)}
                />
              ))}
            </div>
          )}

          {!onBoard && order.length > 0 && (
            <div className="order-preview">
              <h3>Podgląd kolejki</h3>
              <ol>
                {order.map((combatant) => (
                  <li key={combatant.id} className={`${combatant.side} ${combatant.hp <= 0 ? "dead" : ""}`}>
                    <span>{combatant.hp <= 0 ? "☠" : combatant.initiative}</span>
                    <strong>{combatant.name}</strong>
                    <em>{roleLabel(combatant.side)}</em>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {onBoard && (
            <>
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
              {order.map((combatant) => (
                <li key={combatant.id}>
                  <CombatCard
                    combatant={combatant}
                    active={fight && turnsOpen && session.turnId === combatant.id}
                    row
                    settings={settings}
                    monster={combatant.monsterId ? monsterById.get(combatant.monsterId) : undefined}
                    onOpen={(monster) => setSelected(monster)}
                    onHp={(hp) => setCombatantHp(combatant, hp)}
                    onInitiative={(value) => {
                      if (combatant.side === "player" && combatant.partyId && value !== null) {
                        const member = party.find((item) => item.id === combatant.partyId);
                        if (member) joinPlayer(member, value);
                        return;
                      }
                      updateSession((current) => ({
                        ...current,
                        enemies: current.enemies.map((item) =>
                          item.id === combatant.id ? { ...item, initiative: value } : item,
                        ),
                      }));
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
                    lootReady={lootReady && combatant.side !== "npc" && combatant.side !== "player" && combatant.hp <= 0}
                    onLootSkip={() => assignLoot(combatant.id, null)}
                    onLootRoll={(dexterity) => assignLoot(combatant.id, dexterity)}
                  />
                </li>
              ))}
            </ol>
            {fight && (
              <div className="queue-footer">
                <button type="button" className="ghost" onClick={endFight}>
                  Zakończ walkę
                </button>
                <div className="queue-footer-turns">
                  <span className="round-count">Runda {session.round || 1}</span>
                  <button type="button" className="ghost" onClick={() => advance(-1)} disabled={!turnsOpen}>
                    Poprzednia tura
                  </button>
                  <button type="button" className="start" onClick={() => advance(1)} disabled={!turnsOpen}>
                    Następna tura
                  </button>
                </div>
              </div>
            )}
            </>
          )}
        </section>
      </main>

      {onBoard && bestiaryOpen && (
        <div className="sheet-backdrop" onClick={() => setBestiaryOpen(false)}>
          <div onClick={(event) => event.stopPropagation()}>{bestiary}</div>
        </div>
      )}

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}

      {pendingConfirm && (
        <div className="sheet-backdrop">
          <div className="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="pending-confirm-title">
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
        </div>
      )}

      {playedPrompt && (
        <div className="sheet-backdrop">
          <div className="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="played-prompt-title">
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
        </div>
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
        <div className="sheet-backdrop" onClick={() => setPartyOpen(false)}>
          <aside className="catalog" onClick={(event) => event.stopPropagation()}>
            <header>
              <h2>Drużyna · {campaign.name}</h2>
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
                    value={partyForm.maxHp}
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
              <button type="submit">Dodaj do kampanii</button>
            </form>
          </aside>
        </div>
      )}

      {settingsOpen && (
        <div className="sheet-backdrop" onClick={() => setSettingsOpen(false)}>
          <aside className="catalog" onClick={(event) => event.stopPropagation()}>
            <header>
              <h2>Ustawienia</h2>
              <button type="button" className="ghost" onClick={() => setSettingsOpen(false)}>
                Zamknij
              </button>
            </header>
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
        </div>
      )}

      {(editingParty || editingCombatant) && (
        <div className="sheet-backdrop" onClick={() => setEditTarget(null)}>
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
                    if (patch.hp !== undefined || patch.maxHp !== undefined) considerPlayedPrompt(enemies);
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
        </div>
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
          <input type="number" value={maxHp} onChange={(event) => onChange({ maxHp: Number(event.target.value) })} />
        </label>
        <label>
          Aktualne PW
          <input type="number" value={hp} onChange={(event) => onChange({ hp: Number(event.target.value) })} />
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
  lootReady = false,
  onLootSkip,
  onLootRoll,
}: {
  combatant: Combatant;
  active: boolean;
  settings: Settings;
  monster?: Monster;
  prep?: boolean;
  row?: boolean;
  onOpen: (monster: Monster) => void;
  onHp: (hp: number) => void;
  onInitiative: (value: number | null) => void;
  onReroll: () => void;
  onEdit: () => void;
  onToggleNpc?: () => void;
  onRemove?: () => void;
  lootReady?: boolean;
  onLootSkip?: () => void;
  onLootRoll?: (dexterity: number) => void;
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
          onInitiative(value === "" ? null : Number(value));
        }}
      />
      <button type="button" className="ghost" onClick={onReroll}>
        Przerzut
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
      className={`combat-card ${row ? "combat-row" : ""} ${combatant.side} ${active ? "active" : ""} ${dead ? "defeated" : ""} ${lootReady ? "lootable" : ""}`}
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
            </div>
            {combatant.notes && <small>{combatant.notes}</small>}
          </div>
          <span
            className={`badge ${combatant.side}`}
            style={combatant.color ? { background: combatant.color } : undefined}
          >
            {roleLabel(combatant.side)}
          </span>
          <span className="stat-cell">{showAc ? combatant.ac : "—"}</span>
          {showHp ? (
            <HpControls hp={combatant.hp} maxHp={combatant.maxHp} showHp={showHp} mode="readout" onChange={onHp} />
          ) : (
            <span className="stat-cell">—</span>
          )}
          <div className="hp-change">
            <HpControls
              hp={combatant.hp}
              maxHp={combatant.maxHp}
              showHp={showHp}
              showControls={group.hpControls}
              mode="controls"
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
          {lootReady && onLootSkip && onLootRoll && (
            <LootPanel loot={combatant.loot} onSkip={onLootSkip} onRoll={onLootRoll} />
          )}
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
            showControls={group.hpControls}
            onChange={onHp}
          />
          {lootReady && onLootSkip && onLootRoll && (
            <LootPanel loot={combatant.loot} onSkip={onLootSkip} onRoll={onLootRoll} />
          )}
        </>
      )}
    </article>
  );
}
