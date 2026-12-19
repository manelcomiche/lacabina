"use client";

import DatedCourses from "@/components/DatedCourses";
import { MunicipalityPicker } from "@/components/municipality/MunicipalityPicker";
import ResourceList from "@/components/ResourceList";
import { useT } from "@/lib/lang-context";
import s from "./routes.module.css";
import { T } from "./texts";

type Props = {
  /** ISCO code of the route's destination, for the courses and the catalogue. */
  isco: string | null;
  /** The occupation the routes start from, for the dated courses when the destination has no code. */
  from: string;
  /** The skills the route lacks, in Catalan (the catalogue's words). */
  lacks: string[];
  municipality: string;
  onMunicipality: (id: string) => void;
};

/** «Recursos»: where to learn what the route lacks, from the local employment service to the public catalogue. */
export function ResourcesTab({ isco, from, lacks, municipality, onMunicipality }: Props) {
  const t = useT(T);
  return (
    <>
      <h3 className={s.h3}>{t.resService}</h3>
      <MunicipalityPicker value={municipality} onChange={onMunicipality} variant="field" headingLevel={4} />
      <h3 className={s.h3}>{t.resDated}</h3>
      <DatedCourses isco={isco ?? from} headingLevel={4} />
      <h3 className={s.h3}>{t.resCatalogue}</h3>
      <ResourceList isco={isco} skills={lacks} headingLevel={4} />
    </>
  );
}
