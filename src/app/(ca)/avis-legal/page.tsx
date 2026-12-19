import { connection } from "next/server";
import Link from "@/components/LocalLink";
import { BackLink, Panel } from "@/components/ui";
import { LEGAL_UPDATED, OWNER, ownerNif } from "@/lib/legal";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Avís legal",
  description: "Titular de LaCabina, condicions d'ús, propietat intel·lectual i responsabilitat.",
  path: "/avis-legal",
  lang: "ca",
});

export default async function AvisLegal() {
  await connection();
  const nif = ownerNif();
  return (
    <Panel eyebrow="Informació legal" title="Avís legal" lede={`Darrera actualització: ${LEGAL_UPDATED}.`} className="legal" foot={<BackLink href="/" />}>
      <h2>Titular</h2>
      <p>
        LaCabina (lacabina.cat) és un projecte de {OWNER.name}
        {nif && `, NIF ${nif}`}, amb residència a {OWNER.town}. Contacte:{" "}
        <a href={`mailto:${OWNER.email}`}>{OWNER.email}</a>.
      </p>

      <h2>Què és aquest web</h2>
      <p>
        Una versió beta, gratuïta i sense registre, de l&apos;eina que es desenvolupa dins la Compra Pública Innovadora 2026 de Citilab (Fundació pel Foment de la
        Societat del Coneixement, Cornellà de Llobregat), amb el suport de Citilab. Serveix per entendre com la IA canvia les tasques d&apos;una feina i per practicar-hi.
      </p>

      <h2>Condicions d&apos;ús</h2>
      <ul>
        <li>La informació és orientativa. No és assessorament laboral, jurídic ni psicològic, i no substitueix els serveis d&apos;orientació professional.</li>
        <li>Les lectures per tasca resumeixen estudis públics; no són prediccions sobre cap persona ni sobre cap lloc de feina.</li>
        <li>Les respostes del copilot les genera un model d&apos;IA i poden contenir errors: revisa-les sempre. Vegeu <Link href="/transparencia-ia">Ús de la IA</Link>.</li>
        <li>No hi escriguis informació confidencial de la teva empresa ni dades personals de tercers.</li>
        <li>És una beta: pot canviar, tenir errors o deixar d&apos;estar disponible temporalment.</li>
      </ul>

      <h2>Propietat intel·lectual</h2>
      <p>
        El codi, els textos, el disseny i la marca LaCabina són de {OWNER.name}. El logotip de Citilab és de la Fundació pel Foment de la Societat del Coneixement i
        s&apos;hi mostra per indicar-ne el suport. Aquest servei fa servir la classificació ESCO de la Comissió Europea (ESCO v1.2.1, © Unió Europea, reutilitzada d&apos;acord amb la Decisió 2011/833/UE).
        ESCO no té etiquetes en català: les que es mostren són una traducció pròpia de LaCabina, no oficial i pendent de revisió. Quan una competència no està
        traduïda, es mostra l&apos;etiqueta oficial en castellà i s&apos;indica.
      </p>
      <p>
        Les puntuacions d&apos;exposició per tasca i per ocupació provenen de Gmyrek, P., Berg, J., Kamiński, K., Konopczyński, F., Ładna, A., Nafradi, B., Rosłaniec, K. i
        Troszyński, M. (2025), <i>Generative AI and Jobs: A Refined Global Index of Occupational Exposure</i>, ILO Working Paper 140, Ginebra, Oficina Internacional del
        Treball, © OIT, <a href="https://doi.org/10.54394/HETP0387">doi.org/10.54394/HETP0387</a>, amb llicència CC BY 4.0. LaCabina tradueix al català els títols de
        les 427 ocupacions de la CIUO-08 i els textos de les seves 3.265 tasques, i relaciona les tasques del seu catàleg amb les de l&apos;OIT. Les traduccions són pròpies, no oficials i pendents de
        revisió lingüística. <i>Aquesta és una traducció i adaptació d&apos;una obra amb drets d&apos;autor de l&apos;Organització Internacional del
        Treball (OIT). No l&apos;ha preparada, revisada ni avalada l&apos;OIT i no s&apos;ha de considerar una traducció ni una adaptació oficial de l&apos;OIT. L&apos;OIT declina
        tota responsabilitat sobre el seu contingut i la seva exactitud. La responsabilitat és exclusivament dels autors de la traducció i l&apos;adaptació.</i>
      </p>
      <p>
        Les lectures de contrast provenen d&apos;Eloundou, T., Manning, S., Mishkin, P. i Rock, D. (2024), «GPTs are GPTs», <i>Science</i>, 384(6702), dades publicades
        amb llicència MIT. Els textos de les tasques que s&apos;hi comparen són de la base de dades O*NET de l&apos;USDOL/ETA, amb llicència CC BY 4.0, traduïts i adaptats per
        LaCabina; O*NET® és una marca registrada de l&apos;USDOL/ETA.
      </p>

      <h2>Responsabilitat i enllaços</h2>
      <p>
        El titular no es fa responsable de les decisions que es prenguin a partir de la informació orientativa d&apos;aquest web ni del contingut dels webs externs
        enllaçats, que es regeixen per les seves pròpies condicions.
      </p>

      <h2>Dades personals i cookies</h2>
      <p>
        Aquest web no fa servir cookies ni analítica. Com es tracten els textos que envies al copilot s&apos;explica a la <Link href="/privacitat">política de privacitat</Link>.
      </p>

      <h2>Llei aplicable</h2>
      <p>Aquest avís es regeix per la legislació espanyola, en especial la Llei 34/2002 de serveis de la societat de la informació i de comerç electrònic (LSSI-CE).</p>
      <p>Aquest web també té una versió en anglès, que és una traducció: en cas de discrepància, preval la versió en català.</p>
    </Panel>
  );
}
