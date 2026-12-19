"use client";

import { familiesFor, familyByIdFor, type FamilyId } from "@/lib/flights";
import { useLang, useT } from "@/lib/lang-context";
import styles from "./simulator.module.css";
import { T } from "./texts";

// Flights and the tower/prompt games come in families of occupations (lib/flights/).
// The default is the family of the person's occupation (familyForIsco), or the
// pilot family (administration) when there is none; `?familia=<id>`, `?isco=<code>` or
// `?f=<flight>` choose another one. Changing it is a detail, so it sits behind a disclosure.
export function FamilyPicker({ value, onChange, disabled }: { value: FamilyId; onChange: (f: FamilyId) => void; disabled?: boolean }) {
  const t = useT(T);
  const lang = useLang();
  const fam = familyByIdFor(lang)[value];
  return (
    <details className={`disclosure ${styles.familyBox}`}>
      <summary>
        {t.situationsOf} <b>{fam.name}</b> <span className="muted">{t.changeIt}</span>
      </summary>
      <div className={styles.picker}>
        <label htmlFor="vol-familia">{t.practiseWith}</label>
        <select id="vol-familia" value={value} disabled={disabled} aria-describedby="vol-familia-ex" onChange={(e) => onChange(e.target.value as FamilyId)}>
          {familiesFor(lang).map((f) => (
            <option key={f.id} value={f.id}>
              {f.name}
            </option>
          ))}
        </select>
        <small id="vol-familia-ex">{t.forExample(fam.examples)}</small>
      </div>
    </details>
  );
}
