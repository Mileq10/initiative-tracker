import { useState } from "react";

type Props = {
  temp?: number;
  onDamage?: (amount:number)=>void;
  onEdit?: ()=>void;
  hp: number;
  maxHp: number;
  onChange: (next: number) => void;
  showHp?: boolean;
  showControls?: boolean;
  mode?: "full" | "readout" | "controls";
};

export function HpControls({ temp=0, onDamage, onEdit, hp, maxHp, onChange, showHp = true, showControls = true, mode = "full" }: Props) {
  const [draft, setDraft] = useState("");
  const clamp = (value: number) => Math.max(0, Math.min(maxHp, value));

  function damage(amount:number) {
    if (onDamage) onDamage(amount);
    else onChange(clamp(hp-amount));
  }

  function applyTyped() {
    const raw = draft.trim();
    if (!raw) return;
    const healing = raw.startsWith("+");
    const amount = Math.abs(Number(raw.replace("+", "")));
    if (!Number.isSafeInteger(amount) || amount === 0) return;
    if (healing) onChange(clamp(hp+amount));
    else damage(amount);
    setDraft("");
  }

  if (!showHp) return null;
  if (mode === "controls" && !showControls) return null;

  const readout = (
    <div className="hp-readout">
      <div className="health-value"><span className={hp <= 0 ? "hp-now down" : "hp-now"}>{hp}</span>
      <span className="hp-max"> / {maxHp}</span>
      {temp>0 && <small className="shield"> +{temp} tymcz.</small>}
      <meter aria-label="Punkty wytrzymałości" min={0} max={maxHp} value={hp} low={maxHp*0.25} high={maxHp*0.5} optimum={maxHp}/>
      </div>
    </div>
  );

  if (mode === "readout") return readout;

  return (
    <div className="hp-controls">
      {mode === "full" && readout}
      {showControls && (
        <div className="hp-buttons">
          <button type="button" onClick={() => damage(1)}>
            −1
          </button>
          <button type="button" onClick={() => damage(5)}>
            −5
          </button>
          <button type="button" onClick={() => damage(10)}>
            −10
          </button>
          <button type="button" className="heal" onClick={() => onChange(clamp(hp + 1))}>
            +1
          </button>
          {onEdit && <button className="heal" type="button" onClick={onEdit}>{hp === 0 ? "Przywróć" : "Lecz / PW"}</button>}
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
