import Link from "@/components/LocalLink";
import { CITILAB_URL } from "@/components/SiteCredit";
import { Icon, Panel, PlaneGlyph, ShareButton } from "@/components/ui";
import { BLOG_UI, postPath, postsFor } from "@/content/blog";
import { countWord, MAIN_MINUTES } from "@/lib/journey";
import { OWNER } from "@/lib/legal";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "For career guidance professionals",
  description:
    "How to use LaCabina in career guidance, municipal employment services and trade unions: what it is and what it does not do, how to use it in a session, privacy and AI Act safeguards, and a PDF guide (in Catalan).",
  path: "/professionals",
  lang: "en",
  og: { url: "/og-professionals.png", width: 1200, height: 630, alt: "LaCabina for career guidance professionals, town councils and trade unions" },
});

// English version of app/(ca)/professionals/page.tsx. The guide PDF only exists in Catalan.
export default function Professionals() {
  return (
    <Panel
      eyebrow="For professionals"
      title="LaCabina in your guidance work"
      lede="For career guidance professionals, municipal employment services and trade unions. A free tool to prepare or support a conversation about AI and work, with no sign-up and without collecting anyone's data."
      className="legal pro"
      foot={
        <>
          <Link className="btn ghost small" href="/?demo">
            <Icon name="spark" size={15} /> See an example
          </Link>
          <Link className="btn orange" href="/">
            Try it <PlaneGlyph size={15} />
          </Link>
        </>
      }
    >
      <div className="pro-cta">
        <a className="pro-doc" href="/guia-orientadors.pdf" download hrefLang="ca">
          <span className="pro-doc-ico" aria-hidden="true">
            <Icon name="download" size={20} />
          </span>
          <span>
            <b>Guide for career guidance professionals (in Catalan)</b>
            <small>
              PDF in Catalan only · 482 kB · how to read the cockpit, the routes and the passport, where to refer people, and frequently asked questions
            </small>
          </span>
        </a>
        <ShareButton />
      </div>

      <div className="can">
        <div>
          <h2>What it is</h2>
          <ul>
            <li>
              A {countWord("en")}-step journey of about {MAIN_MINUTES} minutes, using the metaphor of a flight, to understand how AI could change the tasks of a job and where
              you can go next: the job, the cockpit, the skills, the routes, a practice flight and the passport.
            </li>
            <li>Readings from public sources (ILO, Eloundou et al., ESCO), always with the source and date.</li>
            <li>
              A map of routes to occupations that share skills with the person&apos;s own, with no ranking, with checked public courses and the employment service of
              their municipality.
            </li>
            <li>A professional passport that the person downloads as a PDF.</li>
          </ul>
        </div>
        <div>
          <h2>What it does not do</h2>
          <ul>
            <li>It does not score, classify or compare people.</li>
            <li>It does not predict whether a job will disappear.</li>
            <li>It does not rank the routes or search for job offers.</li>
            <li>It does not give your service any results: you will only see what the person chooses to show you.</li>
          </ul>
        </div>
      </div>

      <h2>How to use it</h2>
      <ul className="pro-uses">
        <li>
          <b>Before a session.</b> Give the person the address <b>lacabina.cat</b>: there is no need to sign up or install anything, and it works on a mobile phone. If
          they want, they can bring their passport as a PDF to the session.
        </li>
        <li>
          <b>During a session.</b> Let the person hold the mouse or the phone and make the decisions. If you are short of time, focus on the cockpit and the routes, where the
          courses and the municipal employment service are; they can finish the practice flight and the passport later, on their own device.
        </li>
        <li>
          <b>In a group workshop.</b> Each person on their own device, followed by a group conversation. Nobody has to show their screen and readings are not compared.
        </li>
        <li>
          <b>To refer people.</b> <Link href="/recursos">Courses and resources</Link> lists public training, guidance and accreditation, and the employment service of
          each municipality in the Barcelona Metropolitan Area (Àrea Metropolitana de Barcelona), all checked and dated. Those records are in Catalan.
        </li>
        <li>
          <b>To prepare.</b> <Link href="/?demo">lacabina.cat/en?demo</Link> loads an example journey that saves nothing.
        </li>
      </ul>
      <p className="note">
        On a shared computer, when you finish, press <b>“Delete everything”</b> in the passport together with the person, and close the browser. If they want the
        passport, they should download it first.
      </p>

      <h2>Safeguards</h2>
      <ul className="pro-guarantees">
        <li>
          <Icon name="lock" size={16} />
          <span>
            <b>Privacy.</b> No accounts, cookies or third-party analytics. The journey is saved in the person&apos;s browser. The copilot only receives the text they
            send, with names and personal data hidden, and processes it in the European Union without keeping it. On the English pages it answers in English, with the
            same provider and the same safeguards. See the <Link href="/privacitat">privacy policy</Link>.
          </span>
        </li>
        <li>
          <Icon name="shield" size={16} />
          <span>
            <b>AI Act.</b> It applies the transparency measures (Article 50) and AI literacy measures (Article 4). It must not be used to select, assess or make
            decisions about people. See <Link href="/transparencia-ia">how it uses AI</Link>.
          </span>
        </li>
        <li>
          <Icon name="info" size={16} />
          <span>
            <b>Verifiable figures.</b> No figure is calculated or chosen by a model: they come from public sources fixed to a version. The{" "}
            <Link href="/manual">flight manual</Link> explains this.
          </span>
        </li>
      </ul>

      <h2>Occupations</h2>
      <p>
        It works for the 427 occupations of the ISCO-08 classification scored by the ILO: the person looks for theirs on the home page. The pilot occupation (ISCO-08 4110,
        general office clerks) has a detailed mode, with its own task catalogue, two sources per task and hand-made routes. The others show the ILO tasks, the
        essential ESCO skills and routes to occupations that share skills. On the English pages, the ILO tasks and ESCO skills appear in their original English; the
        Catalan translations used on the Catalan pages are LaCabina&apos;s own, unofficial and not reviewed.
      </p>

      {postsFor("en").length > 0 && (
        <>
          <h2>{BLOG_UI.en.fromBlog}</h2>
          <ul className="blog-teaser">
            {postsFor("en")
              .slice(0, 3)
              .map((p) => (
                <li key={p.slug}>
                  <Link href={postPath(p)}>{p.title}</Link>
                  <small>{p.description}</small>
                </li>
              ))}
          </ul>
        </>
      )}

      <h2>Contact</h2>
      <p>
        To use it in your service, organise a session or send us feedback: <a href={`mailto:${OWNER.email}`}>{OWNER.email}</a>. LaCabina is a proposal in{" "}
        <a href={CITILAB_URL} target="_blank" rel="noopener noreferrer">
          Citilab<span className="sr-only"> (opens in a new tab)</span>
        </a>
        &apos;s 2026 Innovative Public Procurement programme (Compra Pública Innovadora), in Cornellà de Llobregat, and has its support.
      </p>
    </Panel>
  );
}
