"use client";

import { useId, useState } from "react";
import DatedCourses from "@/components/DatedCourses";
import Link from "@/components/LocalLink";
import { MunicipalityPicker } from "@/components/municipality/MunicipalityPicker";
import { fmtDate } from "@/components/ResourceList";
import { NextLink, Panel } from "@/components/ui";
import { useMunicipality } from "@/hooks/useMunicipality";
import { useT } from "@/lib/lang-context";
import { generalIsco, PILOT_ISCO } from "@/lib/occupation-journey";
import { CATALOGUE_VERIFIED } from "@/lib/resources";
import { useStore } from "@/lib/store";
import { Catalogue } from "./Catalogue";
import styles from "./resources.module.css";
import { T } from "./texts";

// «On aprendre i a qui preguntar» (/recursos): the employment service of the person's
// municipality, the dated courses of the Generalitat's open data, and the catalogue of public
// resources checked by hand. Everything alphabetical, nothing recommended.
export default function ResourcesScreen() {
  const ids = useId();
  const t = useT(T);
  const { occupation } = useStore();
  // The municipality is kept in this browser only. It is never sent anywhere or counted.
  const [municipality, setMunicipality] = useMunicipality();
  const [nearOnly, setNearOnly] = useState(false);

  const chooseMunicipality = (id: string) => {
    setMunicipality(id);
    if (!id) setNearOnly(false);
  };

  return (
    <Panel
      eyebrow={t.eyebrow}
      title={t.title}
      lede={t.lede}
      foot={
        <>
          <Link className="btn ghost small" href="/manual">
            {t.manual}
          </Link>
          <NextLink href="/rutes">{t.toRoutes}</NextLink>
        </>
      }
    >
      <div className="note teal">
        <b>{t.notAdvice}</b>
        {t.notAdviceText}
      </div>
      <p className="note">
        <b>{t.toolsQ}</b> <Link href="/eines-ia">{t.toolsLink}</Link>
        {t.toolsText}
      </p>
      {t.inCatalan && <p className="muted small">{t.inCatalan}</p>}

      <section aria-labelledby={`${ids}-muni`}>
        <h2 id={`${ids}-muni`} className={styles.h2}>
          {t.muniTitle}
        </h2>
        <MunicipalityPicker value={municipality} onChange={chooseMunicipality} variant="filter" headingLevel={3} />
      </section>

      <section aria-labelledby={`${ids}-dated`}>
        <h2 id={`${ids}-dated`} className={styles.h2}>
          {t.datedTitle}
        </h2>
        <DatedCourses isco={generalIsco(occupation) ?? PILOT_ISCO} headingLevel={3} />
      </section>

      <section aria-labelledby={`${ids}-cat`}>
        <h2 id={`${ids}-cat`} className={styles.h2}>
          {t.catTitle}
        </h2>
        <Catalogue municipality={municipality} nearOnly={nearOnly} onNearOnly={setNearOnly} />
      </section>

      <p className={`muted small ${styles.foot}`}>{t.foot(fmtDate(CATALOGUE_VERIFIED))}</p>
    </Panel>
  );
}
