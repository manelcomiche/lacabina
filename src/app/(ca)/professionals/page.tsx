import Link from "@/components/LocalLink";
import { CITILAB_URL } from "@/components/SiteCredit";
import { Icon, Panel, PlaneGlyph, ShareButton } from "@/components/ui";
import { BLOG_UI, postPath, postsFor } from "@/content/blog";
import { MAIN_COUNT_WORD, MAIN_MINUTES } from "@/lib/journey";
import { OWNER } from "@/lib/legal";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Per a professionals d'orientació",
  description:
    "Com fer servir LaCabina en orientació laboral, serveis d'ocupació municipals i sindicats: què és i què no fa, com integrar-la en una sessió, garanties de privacitat i del Reglament d'IA, i guia en PDF.",
  path: "/professionals",
  lang: "ca",
  og: { url: "/og-professionals.png", width: 1200, height: 630, alt: "LaCabina per a professionals d'orientació, ajuntaments i sindicats" },
});

// Public page for the people who will recommend LaCabina. Plain-language summary of
// fase3/guia-orientadors/guia-orientadors.md (the PDF in /public is a copy): keep both in sync.
export default function Professionals() {
  return (
    <Panel
      eyebrow="Per a professionals"
      title="LaCabina a la vostra feina d'orientació"
      lede="Per a professionals d'orientació laboral, serveis d'ocupació municipals i sindicats. Una eina gratuïta per preparar o acompanyar una conversa sobre la IA i la feina, sense registre i sense recollir dades de ningú."
      className="legal pro"
      foot={
        <>
          <Link className="btn ghost small" href="/?demo">
            <Icon name="spark" size={15} /> Mira un exemple
          </Link>
          <Link className="btn orange" href="/">
            Prova-la <PlaneGlyph size={15} />
          </Link>
        </>
      }
    >
      <div className="pro-cta">
        <a className="pro-doc" href="/guia-orientadors.pdf" download>
          <span className="pro-doc-ico" aria-hidden="true">
            <Icon name="download" size={20} />
          </span>
          <span>
            <b>Guia per a professionals d&apos;orientació</b>
            <small>PDF · 482 kB · com llegir la cabina, les rutes i el passaport, on derivar i preguntes freqüents</small>
          </span>
        </a>
        <ShareButton />
      </div>

      <div className="can">
        <div>
          <h2>Què és</h2>
          <ul>
            <li>
              Un recorregut de {MAIN_COUNT_WORD} passos, uns {MAIN_MINUTES} minuts, amb la metàfora d&apos;un vol, per entendre com la IA pot canviar les tasques d&apos;una feina i cap a on
              es pot anar: la feina, la cabina, les competències, les rutes, un vol de pràctica i el passaport.
            </li>
            <li>Lectures de fonts públiques (OIT, Eloundou et al., ESCO), sempre amb la font i la data.</li>
            <li>
              Un mapa de rutes cap a ocupacions que comparteixen competències amb la de la persona, sense rànquing, amb cursos públics comprovats i el servei d&apos;ocupació
              del seu municipi.
            </li>
            <li>Un passaport professional que la persona es descarrega en PDF.</li>
          </ul>
        </div>
        <div>
          <h2>Què no fa</h2>
          <ul>
            <li>No puntua, no classifica ni compara persones.</li>
            <li>No prediu si una feina desapareixerà.</li>
            <li>No ordena les rutes ni busca ofertes de feina.</li>
            <li>No dona cap resultat al vostre servei: només veureu el que la persona us vulgui ensenyar.</li>
          </ul>
        </div>
      </div>

      <h2>Com fer-la servir</h2>
      <ul className="pro-uses">
        <li>
          <b>Com a pas previ.</b> Doneu l&apos;adreça <b>lacabina.cat</b> a la persona: no cal registrar-se ni instal·lar res, i funciona al mòbil. Si vol, pot portar el
          passaport en PDF a la sessió.
        </li>
        <li>
          <b>Dins d&apos;una sessió.</b> Que la persona porti el ratolí o el mòbil i decideixi. Si teniu poc temps, centreu-vos en la cabina i en les rutes, on hi ha
          els cursos i el servei d&apos;ocupació del municipi; el vol de pràctica i el passaport els pot acabar després, des del seu dispositiu.
        </li>
        <li>
          <b>En un taller de grup.</b> Cada persona al seu dispositiu i, després, conversa en grup. Ningú ha d&apos;ensenyar la seva pantalla ni es comparen lectures.
        </li>
        <li>
          <b>Per derivar.</b> A <Link href="/recursos">Recursos i cursos</Link> hi ha formació, orientació i acreditació públiques, i el servei d&apos;ocupació de
          cada municipi de l&apos;Àrea Metropolitana de Barcelona, tot comprovat i amb data.
        </li>
        <li>
          <b>Per preparar-vos.</b> <Link href="/?demo">lacabina.cat/?demo</Link> carrega un recorregut d&apos;exemple que no desa res.
        </li>
      </ul>
      <p className="note">
        En un ordinador compartit, en acabar premeu <b>«Esborra-ho tot»</b> al passaport, amb la persona, i tanqueu el navegador. Si vol el passaport, que el
        descarregui abans.
      </p>

      <h2>Garanties</h2>
      <ul className="pro-guarantees">
        <li>
          <Icon name="lock" size={16} />
          <span>
            <b>Privacitat.</b> Sense comptes, cookies ni analítica de tercers. El recorregut es desa al navegador de la persona. El copilot rep només el text que ella
            envia, amb noms i dades personals amagats, i el processa a la Unió Europea sense conservar-lo. Vegeu la <Link href="/privacitat">política de privacitat</Link>.
          </span>
        </li>
        <li>
          <Icon name="shield" size={16} />
          <span>
            <b>Reglament d&apos;IA.</b> Aplica les mesures de transparència (art. 50) i d&apos;alfabetització en IA (art. 4). No s&apos;ha de fer servir per seleccionar,
            avaluar ni prendre decisions sobre persones. Vegeu <Link href="/transparencia-ia">com fa servir la IA</Link>.
          </span>
        </li>
        <li>
          <Icon name="info" size={16} />
          <span>
            <b>Xifres verificables.</b> Cap xifra la calcula ni la tria un model: surten de fonts públiques fixades a una versió. Ho explica el{" "}
            <Link href="/manual">manual de vol</Link>.
          </span>
        </li>
      </ul>

      <h2>Ocupacions</h2>
      <p>
        Serveix per a les 427 ocupacions de la classificació ISCO-08 que puntua l&apos;OIT: la persona busca la seva a la portada. L&apos;ocupació pilot (ISCO-08
        4110, oficinistes generals) té un mode detallat, amb un catàleg de tasques propi, dues fonts per tasca i rutes fetes a mà. La resta mostren les tasques de
        l&apos;OIT, les competències essencials d&apos;ESCO i rutes cap a ocupacions que comparteixen competències. Les traduccions al català són pròpies, no
        oficials i pendents de revisió.
      </p>

      <h2>{BLOG_UI.ca.fromBlog}</h2>
      <ul className="blog-teaser">
        {postsFor("ca")
          .slice(0, 3)
          .map((p) => (
            <li key={p.slug}>
              <Link href={postPath(p)}>{p.title}</Link>
              <small>{p.description}</small>
            </li>
          ))}
      </ul>

      <h2>Contacte</h2>
      <p>
        Per fer-la servir al vostre servei, organitzar una sessió o enviar-nos comentaris: <a href={`mailto:${OWNER.email}`}>{OWNER.email}</a>. LaCabina és una
        proposta de la Compra Pública Innovadora 2026 de{" "}
        <a href={CITILAB_URL} target="_blank" rel="noopener noreferrer">
          Citilab<span className="sr-only"> (s&apos;obre en una pestanya nova)</span>
        </a>
        , a Cornellà de Llobregat, i compta amb el seu suport.
      </p>
    </Panel>
  );
}
