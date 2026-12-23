import type { Monster } from "../types";
import { formatMod } from "../types";
import { sizeLabel, typeLabel } from "../lib/labels";

type Props = {
  monster: Monster;
  onClose: () => void;
  onAdd: (count: number) => void;
  onAddNpc?: (count: number) => void;
};

const SENSE_PL: Record<string, string> = {
  darkvision: "widzenie w ciemności",
  blindsight: "ślepowidzenie",
  tremorsense: "wyczuwanie drgań",
  truesight: "prawdziwe widzenie",
  passive_perception: "pasywna percepcja",
};

function senseText(senses: Monster["senses"]): string {
  return Object.entries(senses)
    .map(([key, value]) => `${SENSE_PL[key] ?? key.replaceAll("_", " ")} ${value}`)
    .join(", ");
}

export function MonsterSheet({ monster, onClose, onAdd, onAddNpc }: Props) {
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <article className="monster-sheet" onClick={(event) => event.stopPropagation()}>
        <header>
          <div>
            <p className="eyebrow">Karta przeciwnika</p>
            <h2>{monster.name}</h2>
            <p className="muted">
              {sizeLabel(monster.size)} {typeLabel(monster.type)}
              {monster.subtype ? ` (${monster.subtype})` : ""}, {monster.alignment || "bez charakteru"}
            </p>
          </div>
          <button type="button" className="ghost" onClick={onClose}>
            Zamknij
          </button>
        </header>

        <div className="stat-pills">
          <div>
            <span>KP</span>
            <strong>{monster.ac}</strong>
          </div>
          <div>
            <span>PW</span>
            <strong>
              {monster.hp}
              <small> {monster.hitDice}</small>
            </strong>
          </div>
          <div>
            <span>SW</span>
            <strong>
              {monster.crLabel}
              <small> {monster.xp} PD</small>
            </strong>
          </div>
          <div>
            <span>Szybkość</span>
            <strong className="small-strong">{monster.speed}</strong>
          </div>
        </div>

        <div className="abilities">
          {(
            [
              ["S", monster.str],
              ["ZR", monster.dex],
              ["KON", monster.con],
              ["INT", monster.int],
              ["MDR", monster.wis],
              ["CHA", monster.cha],
            ] as const
          ).map(([label, score]) => (
            <div key={label}>
              <span>{label}</span>
              <strong>{score}</strong>
              <em>{formatMod(score)}</em>
            </div>
          ))}
        </div>

        <dl className="sheet-meta">
          {monster.vulnerabilities.length > 0 && (
            <>
              <dt>Podatności</dt>
              <dd>{monster.vulnerabilities.join(", ")}</dd>
            </>
          )}
          {monster.resistances.length > 0 && (
            <>
              <dt>Odporności</dt>
              <dd>{monster.resistances.join(", ")}</dd>
            </>
          )}
          {monster.immunities.length > 0 && (
            <>
              <dt>Niepodatności</dt>
              <dd>{monster.immunities.join(", ")}</dd>
            </>
          )}
          {monster.conditionImmunities.length > 0 && (
            <>
              <dt>Odporność na stany</dt>
              <dd>{monster.conditionImmunities.join(", ")}</dd>
            </>
          )}
          <dt>Zmysły</dt>
          <dd>{senseText(monster.senses) || "—"}</dd>
          <dt>Języki</dt>
          <dd>{monster.languages || "—"}</dd>
        </dl>

        <SheetBlock title="Cechy" items={monster.traits} />
        <SheetBlock title="Akcje" items={monster.actions} />
        <SheetBlock title="Reakcje" items={monster.reactions} />
        <SheetBlock title="Akcje legendarne" items={monster.legendary} />

        <footer className="sheet-actions">
          <button type="button" onClick={() => onAdd(1)}>
            Dodaj 1
          </button>
          <button type="button" onClick={() => onAdd(4)}>
            Dodaj 4
          </button>
          {onAddNpc && (
            <button type="button" className="ghost" onClick={() => onAddNpc(1)}>
              Dodaj jako NPC
            </button>
          )}
        </footer>
      </article>
    </div>
  );
}

function SheetBlock({ title, items }: { title: string; items: { name: string; desc: string }[] }) {
  if (items.length === 0) return null;
  return (
    <section className="sheet-block">
      <h3>{title}</h3>
      {items.map((item) => (
        <p key={item.name}>
          <strong>{item.name}.</strong> {item.desc}
        </p>
      ))}
    </section>
  );
}
