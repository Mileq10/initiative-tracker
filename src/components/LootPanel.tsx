import { useState } from "react";
import { qualityLabel } from "../lib/loot";
import type { LootResult } from "../types";

type Props = {
  loot?: LootResult;
  onSkip: () => void;
  onRoll: (dexterity: number) => void;
};

export function LootPanel({ loot, onSkip, onRoll }: Props) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");

  if (loot) {
    return (
      <div className="loot-panel loot-result">
        <strong>{loot.label}</strong>
        <em>{qualityLabel(loot.quality)}</em>
        {loot.dexterity !== null && <small>Zręczność {loot.dexterity}</small>}
        <p className="loot-desc">{loot.detail}</p>
      </div>
    );
  }

  if (!open) {
    return (
      <div className="loot-panel">
        <button type="button" onClick={() => setOpen(true)}>
          Łup
        </button>
      </div>
    );
  }

  const dexterity = Number(draft);
  const canRoll = draft.trim() !== "" && Number.isFinite(dexterity);

  return (
    <div className="loot-panel">
      <label>
        Rzut zręczności
        <input
          type="number"
          inputMode="numeric"
          placeholder="Wynik"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter" || !canRoll) return;
            event.preventDefault();
            onRoll(dexterity);
          }}
        />
      </label>
      <button type="button" className="start" disabled={!canRoll} onClick={() => onRoll(dexterity)}>
        Losuj
      </button>
      <button type="button" className="ghost" onClick={onSkip}>
        Pomiń
      </button>
      <small>Poniżej 10: słabszy · 10–14: zwykły · 15+: lepszy. Pomiń daje najsłabszy łup z tieru.</small>
    </div>
  );
}
