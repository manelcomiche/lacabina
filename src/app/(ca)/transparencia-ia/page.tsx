import Link from "@/components/LocalLink";
import { BackLink, Panel } from "@/components/ui";
import { GOVERNANCE_DOCS, LEGAL_UPDATED, OWNER } from "@/lib/legal";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Ús de la IA",
  description:
    "Fitxa de transparència algorísmica de LaCabina: per a què fa servir la IA, amb quines dades i models, què no fa mai, qui en controla els resultats i com s'avalua, d'acord amb el Reglament europeu d'IA.",
  path: "/transparencia-ia",
  lang: "ca",
});

// Plain-language version of fase3/governanca/fitxa-transparencia-algorismica.md
// (fields of the Generalitat de Catalunya AI register). Keep both in sync.
export default function TransparenciaIA() {
  return (
    <Panel
      eyebrow="Informació legal"
      title="Com fa servir la IA LaCabina"
      lede={`Fitxa de transparència algorísmica, en llenguatge planer, d'acord amb el Reglament (UE) 2024/1689 d'intel·ligència artificial. Darrera actualització: ${LEGAL_UPDATED}.`}
      className="legal"
      foot={<BackLink href="/" />}
    >
      <h2>Quan parles amb una IA</h2>
      <p>
        El <b>copilot</b> de LaCabina és un sistema d&apos;IA. L&apos;estat del copilot és el primer que trobes al menú («connectat» o «mode demostració»), i tot el que proposa porta l&apos;etiqueta{" "}
        <span className="tag ia">Proposta del copilot</span> o «Generat per IA». Si no hi ha cap model disponible, l&apos;eina fa servir respostes preparades: el
        menú ho indica i, al costat dels botons que demanen alguna cosa al copilot, apareix «Mode demostració».
      </p>

      <h2>Per a què serveix</h2>
      <p>
        LaCabina t&apos;ajuda a entendre com la IA canvia les <b>tasques</b> de la teva feina, a reconèixer les competències que ja fas servir i a practicar la revisió de
        textos fets amb IA. El que hi fas és només per a tu. El copilot hi fa cinc coses:
      </p>
      <ul>
        <li>Entendre el que expliques de la teva feina i proposar-te tasques perquè les corregeixis.</li>
        <li>Explicar en llenguatge planer què diuen els estudis públics de cada tasca.</li>
        <li>Preparar exercicis de pràctica amb errors plantats sobre tasques teves.</li>
        <li>Ajudar-te a redactar el perfil i frases per al CV, que tu revises i edites.</li>
        <li>
          Al <Link href="/taller">taller de pilotatge</Link>, aplicar la instrucció que tu escrius a un document inventat, perquè vegis què en fa un model real i ho
          revisis.
        </li>
      </ul>

      <h2>Com funciona</h2>
      <ul>
        <li>
          <b>Les xifres no les fa la IA.</b> Les lectures d&apos;exposició de cada tasca surten de fonts públiques fixades a una versió: l&apos;Organització Internacional
          del Treball (Working Paper 140, 2025), Eloundou et al. (2024) i la classificació europea ESCO v1.2.1. Cada lectura porta la font a la vista. Les traduccions al
          català són pròpies, no oficials. Per a qualsevol ocupació, la cabina mostra la puntuació de l&apos;OIT de cada tasca; Eloundou et al. només hi és per a
          l&apos;ocupació pilot (ISCO 4110), l&apos;única amb una correspondència feta a mà.
        </li>
        <li>
          <b>Les competències i les rutes tampoc.</b> Les competències surten de l&apos;ESCO de la teva ocupació, i les rutes, de les ocupacions que comparteixen prou
          competències essencials amb la teva (una regla fixa, explicada a la pantalla de rutes), en ordre alfabètic.
        </li>
        <li>
          <b>Els errors dels exercicis tampoc.</b> Els tria el servidor d&apos;un repertori revisat. La IA només en reformula el text, i es comprova que hi conservi les xifres
          i les paraules clau.
        </li>
        <li>
          <b>Al taller, el document el posa el servidor.</b> Tu tries l&apos;encàrrec i escrius la instrucció; el document inventat l&apos;afegeix el servidor, i la IA només
          hi pot treballar a sobre. Es rebutja qualsevol resultat amb xifres que no siguin al document. La retroacció sobre la teva instrucció no la fa la IA: són
          comprovacions fixes, sense nota.
        </li>
        <li>
          <b>Models.</b> Models de llenguatge oberts de propòsit general, de tercers (DeepSeek, GLM i Qwen), que Munito AI executa en servidors de la Unió Europea.
          LaCabina no els entrena ni els modifica. A la versió en anglès del web, el copilot respon en anglès i el text es tracta de la mateixa manera: mateix
          proveïdor, servidors de la Unió Europea i sense conservar-lo.
        </li>
        <li>
          <b>Control de qualitat.</b> Cada resposta es comprova abans de mostrar-la: format, català (no anglès ni castellà) i sense dades inventades. Si no passa el
          control, es prova un altre model o es fa servir una resposta preparada. A les proves de novembre de 2026, 20 de cada 20 respostes van passar el control.
        </li>
      </ul>

      <h2>Què no fa mai</h2>
      <ul>
        <li>No prediu si perdràs la feina, no et puntua ni et compara amb ningú.</li>
        <li>No ordena les rutes ni et diu quina és «la millor».</li>
        <li>No pren decisions sobre tu ni comunica res a empreses o serveis d&apos;ocupació. No hi ha comptes, ni accés per a organitzacions, ni enllaços públics.</li>
        <li>No demana ni dedueix el gènere, l&apos;edat, la salut ni l&apos;origen, i no els fa servir per calcular res.</li>
        <li>Els exercicis no donen nota, aprovat ni certificat.</li>
      </ul>

      <h2>Tu tens el control</h2>
      <p>
        Totes les propostes del copilot es poden corregir, descartar o editar: la llista de tasques no compta fins que tu la valides, les competències les confirmes tu i
        el perfil és un esborrany que reescrius com vulguis. Res no surt de l&apos;eina si tu no ho descarregues. El passaport en PDF marca amb un asterisc els textos
        redactats amb ajuda d&apos;IA, i les dades exportades indiquen quins textos són generats per IA.
      </p>

      <h2>Limitacions i riscos</h2>
      <p>
        Els models d&apos;IA s&apos;equivoquen: poden ometre coses, inventar-ne o escriure amb errors, i el filtre que amaga dades personals no les detecta totes. Revisa
        sempre el resultat i el text abans d&apos;enviar-lo. El simulador t&apos;ensenya precisament a fer-ho. Les lectures parlen de tasques i d&apos;estudis, no de tu ni del
        teu lloc de feina: si et generen dubtes, en pots parlar amb un servei d&apos;orientació.
      </p>

      <h2>Igualtat i biaixos</h2>
      <p>
        La nota sobre gènere parla de l&apos;ocupació, mai de la persona. Abans de la versió 1.0 es comparen les respostes per a 20 parells de casos equivalents (amb gènere
        implícit, llengua o registre diferents) per detectar diferències injustificades.
      </p>

      <h2>Dades</h2>
      <p>
        El teu recorregut es queda al teu navegador. Abans d&apos;enviar cap text al model s&apos;hi amaguen noms, correus, telèfons, DNI, IBAN i adreces, i el proveïdor no el
        conserva ni el fa servir per entrenar models. Els detalls són a la <Link href="/privacitat">política de privacitat</Link>, i el funcionament complet, al{" "}
        <Link href="/manual">Manual de vol</Link>.
      </p>

      <h2>Reglament d&apos;IA</h2>
      <p>
        LaCabina incorpora les mesures de transparència (art. 50) i d&apos;alfabetització en IA (art. 4) que preveu el Reglament europeu. No s&apos;utilitza per seleccionar,
        avaluar ni prendre decisions sobre persones treballadores, i aquesta finalitat és la base de la seva avaluació reguladora, feta pel titular sense revisió jurídica externa.
        Aquesta pàgina no atribueix a l&apos;eina cap categoria de risc.
      </p>

      <h2>Qui en respon i com s&apos;avalua</h2>
      <ul>
        <li>
          <b>Responsable:</b> el titular de LaCabina (vegeu l&apos;<Link href="/avis-legal">avís legal</Link>), dins la Compra Pública Innovadora 2026 de Citilab.
        </li>
        <li>
          <b>Avaluació:</b> el projecte té una avaluació d&apos;impacte relativa a la protecció de dades, una anàlisi preventiva respecte al Reglament d&apos;IA i una fitxa de
          transparència completa. Es revisen amb cada canvi rellevant i com a mínim un cop l&apos;any, i es poden llegir aquí, en PDF:
          <ul>
            {GOVERNANCE_DOCS.map((doc) => (
              <li key={doc.file}>
                <a href={`/documents/${doc.file}`}>{doc.title.ca}</a> (PDF)
              </li>
            ))}
          </ul>
        </li>
        <li>
          <b>Canvis:</b> qualsevol funció nova que canviï qui veu els resultats, per a què serveixen, quines dades es fan servir o quin proveïdor d&apos;IA hi intervé passa
          abans per una nova avaluació del Reglament d&apos;IA i del RGPD. Cada canvi queda al <a href="/documents/registre-de-canvis.pdf">registre de canvis</a>.
        </li>
      </ul>

      <h2>Incidències</h2>
      <p>
        Si veus una resposta incorrecta, esbiaixada o inadequada, escriu a <a href={`mailto:${OWNER.email}`}>{OWNER.email}</a>.
      </p>
    </Panel>
  );
}
