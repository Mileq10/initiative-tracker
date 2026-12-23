import { useState } from "react";

type Props = {
  hp: number;
  maxHp: number;
  onChange: (next: number) => void;
  showHp?: boolean;
  showControls?: boolean;
  mode?: "full" | "readout" | "controls";
};

export function HpControls({ hp, maxHp, onChange, showHp = true, showControls = true, mode = "full" }: Props) {
  const [draft, setDraft] = useState("");
  const clamp = (value: number) => Math.max(0, Math.min(maxHp, value));

  function applyTyped() {
    const raw = draft.trim();
    if (!raw) return;
    const healing = raw.startsWith("+");
    const amount = Math.abs(Number(raw.replace("+", "")));
    if (!Number.isFinite(amount) || amount === 0) return;
    onChange(clamp(healing ? hp + amount : hp - amount));
    setDraft("");
  }

  if (!showHp) return null;
  if (mode === "controls" && !showControls) return null;

  const readout = (
    <div className="hp-readout">
      <span className={hp <= 0 ? "hp-now down" : "hp-now"}>{hp}</span>
      <span className="hp-max">/ {maxHp}</span>
    </div>
  );

  if (mode === "readout") return readout;

  return (
    <div className="hp-controls">
      {mode === "full" && readout}
      {showControls && (
        <div className="hp-buttons">
          <button type="button" onClick={() => onChange(clamp(hp - 1))}>
            −1
          </button>
          <button type="button" onClick={() => onChange(clamp(hp - 5))}>
            −5
          </button>
          <button type="button" onClick={() => onChange(clamp(hp - 10))}>
            −10
          </button>
          <button type="button" className="heal" onClick={() => onChange(clamp(hp + 1))}>
            +1
          </button>
          <input
            className="hp-custom"
            type="text"
            inputMode="numeric"
            placeholder="obrażenia"
            aria-label="Obrażenia, plus leczy"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Enter") return;
              event.preventDefault();
              applyTyped();
            }}
          />
        </div>
      )}
    </div>
  );
}
