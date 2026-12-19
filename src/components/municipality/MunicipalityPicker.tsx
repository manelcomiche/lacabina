"use client";

import { useId } from "react";
import { caLang } from "@/components/ResourceList";
import { Icon } from "@/components/ui";
import { messages } from "@/lib/i18n";
import { useLang, useT } from "@/lib/lang-context";
import { EMPLOYMENT_SERVICES, OUTSIDE_AMB, RESOURCE_BY_ID, SERVICE_BY_ID, type EmploymentService } from "@/lib/resources";
import styles from "./municipality.module.css";

// «On vius?» and the employment service of that municipality, wherever the person is asked: the
// resources page, a route's resources and the passport's flight plan. The choice stays in this
// browser (hooks/useMunicipality.ts): it is never sent anywhere or counted. The services' names
// and details stay as checked on their official (Catalan) pages, marked lang="ca" on English pages.

const T = messages({
  ca: {
    whereLive: "On vius?",
    pickMuni: "Tria un municipi de l'àrea metropolitana",
    otherMuni: "Un altre municipi de Catalunya",
    private: " El municipi es queda en aquest navegador. No s'envia enlloc i no es compta en cap estadística.",
    privateShort: "El municipi es queda en aquest navegador. No s'envia enlloc.",
    newTab: " (pestanya nova)",
    phone: "Telèfon: ",
    outsideBefore: "Molts ajuntaments i consells comarcals tenen servei local d'ocupació. A la província de Barcelona, la ",
    outsideAfter: " agrupa les seves ofertes.",
    socBefore: "A tot Catalunya també pots anar a l'Oficina de Treball del SOC que et correspon: ",
    socLink: "troba-la pel codi postal",
  },
  en: {
    whereLive: "Where do you live?",
    pickMuni: "Choose a municipality in the metropolitan area",
    otherMuni: "Another municipality in Catalonia",
    private: " Your municipality stays in this browser. It is not sent anywhere and is not counted in any statistics.",
    privateShort: "The municipality stays in this browser. It is not sent anywhere.",
    newTab: " (new tab)",
    phone: "Phone: ",
    outsideBefore: "Many town councils and county councils have a local employment service. In the province of Barcelona, the ",
    outsideAfter: " (a network of local employment services) brings their job offers together.",
    socBefore: "Anywhere in Catalonia you can also go to your SOC Oficina de Treball (the Catalan public employment service's job centre): ",
    socLink: "find it by postcode",
  },
});

/**
 * How the choice looks where it sits: `field` on its own (a route's resources), `filter` next to
 * the filters of /recursos (its label like theirs, its card in the type of the resource cards),
 * `compact` inside a list of options (the flight plan, which lists the service itself).
 */
type Variant = "field" | "filter" | "compact";

const LOOK: Record<Variant, { label: string; select: string; note: string; lock: number }> = {
  field: { label: styles.fieldLabel, select: styles.select, note: styles.fieldNote, lock: 13 },
  filter: { label: styles.filterLabel, select: styles.select, note: `muted small ${styles.filterNote}`, lock: 13 },
  compact: { label: styles.compactLabel, select: styles.compactSelect, note: `${styles.compactNote} muted`, lock: 12 },
};

/** The local employment service of an AMB municipality, or null (none chosen, or outside the AMB). */
export function serviceFor(municipality: string): EmploymentService | null {
  return municipality && municipality !== OUTSIDE_AMB ? (SERVICE_BY_ID[municipality] ?? null) : null;
}

type SelectProps = { value: string; onChange: (id: string) => void; variant: Variant };

/** «On vius?»: the AMB municipalities with a local employment service, or another one of Catalonia. */
export function MunicipalitySelect({ value, onChange, variant }: SelectProps) {
  const id = useId();
  const t = useT(T);
  const look = LOOK[variant];
  return (
    <>
      <label htmlFor={`${id}-sel`} className={look.label}>
        {t.whereLive}
      </label>
      <select id={`${id}-sel`} className={look.select} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{t.pickMuni}</option>
        {EMPLOYMENT_SERVICES.map((m) => (
          <option key={m.id} value={m.id}>
            {m.name}
          </option>
        ))}
        <option value={OUTSIDE_AMB}>{t.otherMuni}</option>
      </select>
      <p className={look.note}>
        <Icon name="lock" size={look.lock} />
        {variant === "compact" ? ` ${t.privateShort}` : t.private}
      </p>
    </>
  );
}

/** The service of the chosen municipality, checked by hand on its official page (or where to look outside the AMB), and the SOC. */
function EmploymentServiceCard({ municipality, variant, headingLevel }: { municipality: string; variant: "field" | "filter"; headingLevel: 3 | 4 }) {
  const t = useT(T);
  const ca = caLang(useLang());
  const H = `h${headingLevel}` as "h3" | "h4";
  const service = serviceFor(municipality);
  const soc = RESOURCE_BY_ID["soc-oficines"];
  const xaloc = RESOURCE_BY_ID["xaloc"];
  const card = variant === "filter" ? `${styles.card} ${styles.filterCard}` : styles.card;
  return (
    <>
      <div aria-live="polite">
        {service && (
          <div className={card}>
            <H className={styles.title}>
              <a href={service.url} target="_blank" rel="noreferrer">
                <span lang={ca}>{service.service}</span>
                <span className="sr-only">{t.newTab}</span>
                <Icon name="link" size={14} />
              </a>
            </H>
            <p className={styles.town}>{service.name}</p>
            <p className={styles.text} lang={ca}>
              {service.offers}
            </p>
            {service.phone && (
              <p className={styles.text}>
                {t.phone}
                <a href={`tel:${service.phone.replace(/\s|\(.*\)/g, "")}`}>{service.phone}</a>
              </p>
            )}
            {service.note && (
              <p className={styles.note} lang={ca}>
                {service.note}
              </p>
            )}
          </div>
        )}
        {municipality === OUTSIDE_AMB && xaloc && (
          <div className={card}>
            <p className={styles.text}>
              {t.outsideBefore}
              <a href={xaloc.url} target="_blank" rel="noreferrer">
                Xarxa Xaloc<span className="sr-only">{t.newTab}</span>
              </a>
              {t.outsideAfter}
            </p>
          </div>
        )}
      </div>
      {soc && (
        <p className={variant === "filter" ? `small ${styles.filterSoc}` : styles.soc}>
          {t.socBefore}
          <a href={soc.url} target="_blank" rel="noreferrer">
            {t.socLink}
            <span className="sr-only">{t.newTab}</span>
          </a>
          .
        </p>
      )}
    </>
  );
}

type PickerProps = { value: string; onChange: (id: string) => void; variant: "field" | "filter"; headingLevel: 3 | 4 };

/** «On vius?» and the employment service of that municipality, with the SOC for anywhere in Catalonia. */
export function MunicipalityPicker({ value, onChange, variant, headingLevel }: PickerProps) {
  const body = (
    <>
      <MunicipalitySelect value={value} onChange={onChange} variant={variant} />
      <EmploymentServiceCard municipality={value} variant={variant} headingLevel={headingLevel} />
    </>
  );
  return variant === "field" ? <div className={styles.field}>{body}</div> : body;
}
