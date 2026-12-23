import { useMemo, useState } from "react";
import type { Campaign } from "../types";

type Props = {
  campaigns: Campaign[];
  activeCampaignId: string;
  activeSessionId: string;
  activeEncounterId: string | null;
  activeEncounterName: string;
  activeEncounterPlayed: boolean;
  open: boolean;
  onClose: () => void;
  onSelectCampaign: (id: string) => void;
  onSelectSession: (campaignId: string, sessionId: string) => void;
  onLoadEncounter: (campaignId: string, sessionId: string, encounterId: string) => void;
  onDeleteEncounter: (campaignId: string, sessionId: string, encounterId: string) => void;
  onAddCampaign: (name: string) => void;
  onAddSession: (campaignId: string, name: string) => void;
  onNewEncounter: () => void;
};

export function NavTree({
  campaigns,
  activeCampaignId,
  activeSessionId,
  activeEncounterId,
  activeEncounterName,
  activeEncounterPlayed,
  open,
  onClose,
  onSelectCampaign,
  onSelectSession,
  onLoadEncounter,
  onDeleteEncounter,
  onAddCampaign,
  onAddSession,
  onNewEncounter,
}: Props) {
  const [campaignName, setCampaignName] = useState("");
  const [sessionName, setSessionName] = useState("");
  const [openCampaigns, setOpenCampaigns] = useState<Record<string, boolean>>({});
  const [openSessions, setOpenSessions] = useState<Record<string, boolean>>({});

  const expandedCampaigns = useMemo(() => {
    const next = { ...openCampaigns };
    if (next[activeCampaignId] === undefined) next[activeCampaignId] = true;
    return next;
  }, [openCampaigns, activeCampaignId]);

  const expandedSessions = useMemo(() => {
    const next = { ...openSessions };
    if (next[activeSessionId] === undefined) next[activeSessionId] = true;
    return next;
  }, [openSessions, activeSessionId]);

  return (
    <>
      {open && <button type="button" className="nav-backdrop" aria-label="Zamknij kampanie" onClick={onClose} />}
      <aside className={`nav-tree ${open ? "open" : ""}`}>
        <div className="nav-tree-head">
          <div>

            <h2>Kampanie</h2>
          </div>
          <button type="button" className="ghost nav-close" onClick={onClose}>
            Zamknij
          </button>
        </div>

        <div className="nav-folders">
          {campaigns.map((campaign) => {
            const campaignOpen = expandedCampaigns[campaign.id] ?? campaign.id === activeCampaignId;
            return (
              <section key={campaign.id} className={`nav-folder ${campaign.id === activeCampaignId ? "active" : ""}`}>
                <button
                  type="button"
                  className="nav-folder-toggle"
                  onClick={() => {
                    setOpenCampaigns((current) => ({ ...current, [campaign.id]: !campaignOpen }));
                    onSelectCampaign(campaign.id);
                  }}
                >
                  <span className="nav-caret">{campaignOpen ? "▾" : "▸"}</span>
                  <span>{campaign.name}</span>
                </button>
                {campaignOpen && (
                  <div className="nav-children">
                    {campaign.sessions.map((session) => {
                      const sessionOpen = expandedSessions[session.id] ?? session.id === activeSessionId;
                      return (
                        <section
                          key={session.id}
                          className={`nav-folder session ${session.id === activeSessionId ? "active" : ""}`}
                        >
                          <button
                            type="button"
                            className="nav-folder-toggle"
                            onClick={() => {
                              setOpenSessions((current) => ({ ...current, [session.id]: !sessionOpen }));
                              onSelectSession(campaign.id, session.id);
                            }}
                          >
                            <span className="nav-caret">{sessionOpen ? "▾" : "▸"}</span>
                            <span>{session.name}</span>
                          </button>
                          {sessionOpen && (
                            <div className="nav-children">
                              {session.id === activeSessionId &&
                                !session.encounters.some((encounter) => encounter.id === activeEncounterId) && (
                                  <button type="button" className={`nav-leaf current ${activeEncounterPlayed ? "played" : ""}`} onClick={onNewEncounter}>
                                    {activeEncounterName || "Nowa potyczka"}
                                  </button>
                                )}
                              {session.id === activeSessionId &&
                                session.encounters.some((encounter) => encounter.id === activeEncounterId) && (
                                  <button type="button" className="nav-leaf" onClick={onNewEncounter}>
                                    Nowa potyczka
                                  </button>
                                )}
                              {session.encounters.map((encounter) => (
                                <div key={encounter.id} className="nav-leaf-row">
                                  <button
                                    type="button"
                                    className={`nav-leaf ${session.id === activeSessionId && encounter.id === activeEncounterId ? "current" : ""} ${encounter.played ? "played" : ""}`}
                                    onClick={() => onLoadEncounter(campaign.id, session.id, encounter.id)}
                                  >
                                    {encounter.name}
                                    <small style={{display:"block"}}>
                                      {encounter.snapshot
                                        ? (encounter.snapshot.phase === "ended" ? "Zobacz wynik" : "Wznów") + " · R" + encounter.snapshot.round + " · " + new Date(encounter.savedAt).toLocaleTimeString("pl-PL")
                                        : "Szablon"}
                                    </small>
                                  </button>
                                  <button
                                    type="button"
                                    className="nav-delete"
                                    aria-label={`Usuń ${encounter.name}`}
                                    onClick={() => onDeleteEncounter(campaign.id, session.id, encounter.id)}
                                  >
                                    ×
                                  </button>
                                </div>
                              ))}
                              {session.encounters.length === 0 && (
                                <p className="nav-empty">Brak zapisanych potyczek</p>
                              )}
                            </div>
                          )}
                        </section>
                      );
                    })}
                    <form
                      className="nav-add"
                      onSubmit={(event) => {
                        event.preventDefault();
                        onAddSession(campaign.id, sessionName);
                        setSessionName("");
                      }}
                    >
                      <input
                        aria-label="Nowa sesja" placeholder="Nowa sesja"
                        value={campaign.id === activeCampaignId ? sessionName : ""}
                        onChange={(event) => setSessionName(event.target.value)}
                        onFocus={() => onSelectCampaign(campaign.id)}
                      />
                      <button type="submit">Dodaj</button>
                    </form>
                  </div>
                )}
              </section>
            );
          })}
        </div>

        <form
          className="nav-add"
          onSubmit={(event) => {
            event.preventDefault();
            onAddCampaign(campaignName);
            setCampaignName("");
            onClose();
          }}
        >
          <input
            aria-label="Nowa kampania" placeholder="Nowa kampania"
            value={campaignName}
            onChange={(event) => setCampaignName(event.target.value)}
          />
          <button type="submit">Utwórz</button>
        </form>
      </aside>
    </>
  );
}
