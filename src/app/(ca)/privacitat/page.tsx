import { connection } from "next/server";
import Link from "@/components/LocalLink";
import { MetricsOptOut } from "@/components/MetricsOptOut";
import { BackLink, Panel } from "@/components/ui";
import { LEGAL_UPDATED, OWNER, ownerNif } from "@/lib/legal";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Política de privacitat",
  description:
    "Quines dades tracta LaCabina, per a què, amb quins proveïdors i com exercir els teus drets. Sense comptes, sense cookies, amb les dades al teu navegador i només comptadors anònims.",
  path: "/privacitat",
  lang: "ca",
});

export default async function Privacitat() {
  await connection();
  const nif = ownerNif();
  return (
    <Panel
      eyebrow="Informació legal"
      title="Política de privacitat"
      lede={`En resum: no cal compte, no hi ha cookies i el teu recorregut es queda al teu navegador. Per mesurar si l'eina funciona només comptem fets, sense saber de qui són. Darrera actualització: ${LEGAL_UPDATED}.`}
      className="legal"
      foot={<BackLink href="/" />}
    >
      <h2>Responsable</h2>
      <p>
        {OWNER.name}
        {nif && `, NIF ${nif}`}, {OWNER.town}. Contacte: <a href={`mailto:${OWNER.email}`}>{OWNER.email}</a>.
      </p>

      <h2>Què es desa i on</h2>
      <p>
        Tot el que fas al recorregut (tasques, competències, destinació, ruta, quadern de vol i perfil), i el municipi si el tries al pas de rutes o a la pàgina de recursos, es desa només al teu navegador (emmagatzematge local). LaCabina no
        en té cap còpia. Ho pots descarregar o esborrar tot des del passaport. No hi ha comptes, cookies, publicitat ni analítica de tercers. També s&apos;hi desa una marca que indica que ja has vist el briefing de vol, perquè no torni a sortir sol.
      </p>

      <h2>Què s&apos;envia quan fas servir el copilot</h2>
      <p>
        Només quan tu prems un botó del copilot (proposar tasques, explicar una tasca, redactar el perfil, preparar un vol de pràctica o aplicar la teva instrucció al taller de pilotatge), el text corresponent s&apos;envia
        al servidor de LaCabina i d&apos;allà a un proveïdor d&apos;IA. Abans d&apos;enviar-lo, al dispositiu i un altre cop al servidor, s&apos;amaguen noms, correus, telèfons,
        DNI, IBAN i adreces, i tu veus què s&apos;enviarà. El servidor de LaCabina no desa aquests textos. Si has triat una ocupació, també s&apos;envia el seu codi
        ISCO (per exemple, 5131), perquè el servidor afegeixi les tasques i competències públiques d&apos;aquesta ocupació; la tria es desa només al teu navegador. A la versió en anglès del web, el copilot respon en anglès i el text es tracta de la mateixa
        manera: mateix proveïdor, servidors de la Unió Europea i sense conservar-lo.
      </p>
      <ul>
        <li>
          <b>Finalitat:</b> generar la resposta que has demanat. No es fa servir per crear perfils, avaluar-te ni prendre decisions sobre tu.
        </li>
        <li>
          <b>Base jurídica:</b> el teu consentiment (art. 6.1.a del RGPD), que dones en fer servir el copilot. El pots retirar simplement no fent-lo servir; l&apos;eina
          funciona igual amb respostes preparades.
        </li>
        <li>
          <b>Conservació:</b> LaCabina no conserva els textos, i el proveïdor d&apos;IA tampoc: els esborra un cop generada la resposta i no els fa servir per entrenar
          models. Tot i així, no hi escriguis res confidencial.
        </li>
      </ul>

      <h2 id="comptadors">Comptadors anònims per mesurar l&apos;eina</h2>
      <p>
        LaCabina és un prototip de la Compra Pública Innovadora de Citilab i ha de demostrar amb xifres si funciona. Per això, mentre fas el recorregut, el navegador avisa el
        servidor de LaCabina quan passen alguns fets, i cada fet suma 1 a un comptador del dia (per exemple, «llistes corregides: 12»). Es compta:
      </p>
      <ul>
        <li>quantes llistes de tasques proposa el copilot i quantes corregeixes abans de validar-les (si n&apos;edites, n&apos;afegeixes o en treus alguna, mai el text);</li>
        <li>el temps fins a validar la llista, en trams: menys de 2 minuts, de 2 a 4, de 4 a 8 o més de 8;</li>
        <li>
          el gran grup de l&apos;ocupació que tries en començar, és a dir, només la primera xifra del codi ISCO (per exemple, «5» per a tots els serveis i el comerç), o
          que has continuat sense triar-ne cap. Mai el codi complet ni el nom de l&apos;ocupació: serveix per saber si l&apos;eina arriba més enllà de les feines
          d&apos;oficina;
        </li>
        <li>als vols de pràctica, quants errors plantats hi havia i quants n&apos;has detectat, per tipus d&apos;error i per número de vol (1r, 2n, 3r…);</li>
        <li>quantes vegades s&apos;arriba a cada etapa del recorregut;</li>
        <li>
          si prems «Això no em quadra», quin element de les dades públiques has assenyalat (el seu identificador: per exemple, la tasca 5131-3 de l&apos;OIT, una
          competència d&apos;ESCO o la ruta de 8332 a 5419) i el motiu que tries d&apos;una llista tancada, mai cap text teu; l&apos;identificador d&apos;una tasca o d&apos;una
          ruta inclou el codi de l&apos;ocupació a què pertany, i serveix per revisar traduccions i rutes. Aquestes marques es compten per mes, no per dia;
        </li>
        <li>
          del pla de vol del passaport, quants passos tenia (de 0 a 3) la primera vegada que te l&apos;emportes (PDF o recordatori) i si el recordatori és a 2 setmanes, 1
          mes o 3 mesos; mai quins passos has triat ni el teu municipi;
        </li>
        <li>quan obres l&apos;enllaç d&apos;un curs o d&apos;un recurs, només de quina llista és (cursos amb data del SOC, entitats del Consorci o catàleg comprovat), mai quin;</li>
        <li>a la comprovació final, si cada resposta és encertada, errada o «no ho sé», i quantes n&apos;has encertat de 5;</li>
        <li>
          si els respons, el qüestionari d&apos;usabilitat (només la puntuació, en trams de 10 punts) i el termòmetre de com et sents amb la IA (de 1 a 5, en embarcar i en
          aterrar). El canvi entre els dos es calcula al teu dispositiu i s&apos;envia com un tram: el servidor no aparella respostes.
        </li>
      </ul>
      <p>
        No s&apos;envia ni es desa cap text, nom, identificador, adreça IP, dada del navegador ni hora: només el dia. El servidor no pot saber quins comptadors venen de la
        mateixa persona. Perquè els números siguin correctes, el navegador recorda unes poques dades al teu dispositiu (quan has començat a buscar la teva ocupació, la llista que ha
        proposat el copilot, quants vols de pràctica has fet, la teva resposta al primer termòmetre i quins elements has assenyalat); s&apos;esborren amb «Esborra-ho tot».
      </p>
      <ul>
        <li>
          <b>No són dades personals:</b> un comptador agregat, sense cap identificador, no permet identificar ningú ni directament ni indirectament (considerant 26 del
          RGPD). Igualment t&apos;ho expliquem i ho pots desactivar.
        </li>
        <li>
          <b>Finalitat i base jurídica:</b> mesurar els indicadors de resultats del projecte (que les persones corregeixen la IA, entenen què no pot fer l&apos;eina, la troben
          fàcil d&apos;usar…). Per al tractament tècnic de la petició que porta el comptador, interès legítim en avaluar el servei públic que es prova (art. 6.1.f del RGPD),
          amb dret d&apos;oposició aquí mateix.
        </li>
        <li>
          <b>On:</b> els comptadors es desen en una base de dades pròpia, al mateix servidor que el web (Alemanya). No passen per cap altra empresa.
        </li>
        <li>
          <b>Conservació i publicació:</b> cada comptador diari s&apos;esborra sol al cap de 18 mesos. Els resultats només es publiquen agregats a la memòria del projecte, i
          no es publica cap xifra d&apos;un grup massa petit.
        </li>
        <li>
          <b>Quan no es compta res:</b> si marques l&apos;opció de sota, si el teu navegador demana no ser seguit (Global Privacy Control o Do Not Track) i quan mires el
          recorregut d&apos;exemple.
        </li>
      </ul>
      <MetricsOptOut />

      <h2>Dades tècniques</h2>
      <p>
        Com qualsevol web, el servidor rep l&apos;adreça IP i les dades tècniques de cada petició. Es fan servir només per servir el web, protegir-lo d&apos;abusos (es limita el
        nombre de peticions per IP durant 10 minuts) i resoldre errors, i els registres tècnics del servidor s&apos;esborren al cap de 14 dies com a màxim. Base jurídica: interès legítim en la
        seguretat del servei (art. 6.1.f del RGPD).
      </p>
      <p>
        Els <b>cursos amb data</b> (a les rutes i a la pàgina de recursos) surten de les dades obertes de la Generalitat de Catalunya (SOC i Consorci per a la Formació
        Contínua). El servidor de LaCabina les descarrega cada poques hores, igual per a tothom. El teu navegador demana aquesta llista sencera sense enviar-hi res teu, i
        és al teu dispositiu on es trien els cursos de la teva ocupació: ni l&apos;ocupació ni el municipi surten del navegador.
      </p>

      <h2>Proveïdors (encarregats del tractament)</h2>
      <ul>
        <li>
          <b>Datalix</b> (Alemanya): allotjament del servidor on funciona el web, dins de la Unió Europea.
        </li>
        <li>
          <b>Cloudflare, Inc.</b> (EUA): xarxa que protegeix el web d&apos;atacs i n&apos;accelera la càrrega. Les peticions hi passen de camí cap al servidor, però no hi
          queden guardades.
        </li>
        <li>
          <b>Munito AI France SAS</b> (París, França): models d&apos;IA oberts que s&apos;executen en servidors de la Unió Europea, sense conservar els textos ni fer-los
          servir per entrenar models. El contracte d&apos;encàrrec del tractament (art. 28 del RGPD) forma part de les seves condicions.
        </li>
      </ul>
      <p>
        Els textos del copilot es processen a l&apos;Espai Econòmic Europeu. Cloudflare és una empresa dels EUA: si mai hagués d&apos;accedir a dades des de fora de
        l&apos;EEE, ho faria amb les garanties que preveu el RGPD (Marc de privacitat de dades UE-EUA o clàusules contractuals tipus).
      </p>

      <h2>Els teus drets</h2>
      <p>
        Pots exercir els drets d&apos;accés, rectificació, supressió, oposició, limitació i portabilitat escrivint a <a href={`mailto:${OWNER.email}`}>{OWNER.email}</a>. Com
        que les dades del recorregut són al teu navegador, també les pots consultar, descarregar i esborrar directament des del passaport. Si consideres que no s&apos;han
        respectat els teus drets, pots reclamar a l&apos;Agència Espanyola de Protecció de Dades (
        <a href="https://www.aepd.es" target="_blank" rel="noopener noreferrer">
          aepd.es<span className="sr-only"> (s&apos;obre en una pestanya nova)</span>
        </a>
        ).
      </p>

      <h2>Edat</h2>
      <p>LaCabina s&apos;adreça a persones treballadores adultes. No està pensada per a menors de 16 anys.</p>

      <p className="muted small">
        Vegeu també l&apos;<Link href="/avis-legal">avís legal</Link> i com s&apos;hi fa servir la <Link href="/transparencia-ia">IA</Link>.
      </p>
    </Panel>
  );
}
