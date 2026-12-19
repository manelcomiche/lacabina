<div align="center">

<img src="public/og.png" alt="LaCabina. La IA fa de copilot. Tu portes els comandaments." width="760">

# LaCabina

**Entén com la IA canvia les tasques que fas cada dia i decideix cap on vols anar.**

[lacabina.cat](https://lacabina.cat) · [Recorregut d'exemple](https://lacabina.cat/?demo) · [English version](https://lacabina.cat/en)

[![CI](https://github.com/manelcomiche/lacabina/actions/workflows/ci.yml/badge.svg)](https://github.com/manelcomiche/lacabina/actions/workflows/ci.yml)
![Llicència EUPL 1.2](https://img.shields.io/badge/llic%C3%A8ncia-EUPL%201.2-1f2a44)
![Next.js 15](https://img.shields.io/badge/Next.js-15-1f2a44?logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-1f2a44?logo=typescript&logoColor=white)
![WCAG 2.1 AA](https://img.shields.io/badge/WCAG-2.1%20AA-e0662b)

</div>

---

LaCabina és una eina web gratuïta, en català i en anglès, que ajuda les persones treballadores a entendre, **tasca per
tasca**, què pot fer la intel·ligència artificial a la seva ocupació, què continua sent seu i cap a on poden créixer, amb
cursos i serveis públics reals. No cal registrar-se: tot el que hi fa la persona es queda al seu dispositiu.

Es va desenvolupar dins la **Compra Pública Innovadora de Citilab 2026** i és en línia, en versió beta, a
[lacabina.cat](https://lacabina.cat). Aquí hi ha el codi de l'aplicació tal com es lliura al final de la Fase 3
(desembre de 2026).

| La portada | La cabina, tasca per tasca |
|:-:|:-:|
| <img src="docs/screens/inici.jpg" alt="Portada: «Tothom parla de la IA. Però què vol dir per a tu?», amb el cercador d'ocupació i els sis passos" width="100%"> | <img src="docs/screens/cabina.jpg" alt="Cabina: cada tasca amb el que en diuen els estudis públics i el que continua sent de la persona" width="100%"> |
| **Un vol de pràctica** | **El passaport professional** |
| <img src="docs/screens/simulador.jpg" alt="Simulador: la persona tria una tasca i revisa el que ha fet el copilot" width="100%"> | <img src="docs/screens/passaport.jpg" alt="Passaport: perfil, segells, quadern de vol i pla, per descarregar en PDF" width="100%"> |

## El recorregut

Sis passos d'uns vint minuts, amb la metàfora d'un vol. La persona pot sortir i tornar quan vulgui: el recorregut es
guarda al navegador.

| | Pas | Pàgina | Què hi fa la persona |
|:-:|---|---|---|
| 1 | **La teva feina** | `/punt-de-partida` | Tria la seva ocupació entre les 427 de la ISCO-08 i explica què va fer ahir. El copilot hi troba les tasques i ella les corregeix. |
| 2 | **Cabina** | `/lectura` | Per a cada tasca, què hi pot fer la IA i què continua sent seu, amb dades publicades. |
| 3 | **Competències** | `/capital` | Segella el que ja sap fer i no consta al currículum (ESCO). |
| 4 | **Rutes** | `/destinacio`, `/rutes` | Decideix cap on vol anar i ho explora en un mapa de ciutat 3D o en una llista equivalent, amb cursos amb data, recursos públics i el servei d'ocupació del seu municipi. |
| 5 | **Simulador** | `/vol` | Vols de pràctica: el copilot fa una feina amb errors amagats i ella els busca. |
| 6 | **Passaport** | `/passaport` | El seu perfil professional en PDF i en Europass, amb un pla per a la setmana que ve. |

També hi ha un taller per escriure instruccions a una IA (`/taller`), la guia «Quina IA faig servir?» (`/eines-ia`),
recursos (`/recursos`), una pàgina per a professionals d'orientació (`/professionals`), un blog i la versió en anglès
sota `/en`.

## Principis

- **Cap xifra la inventa un model.** L'exposició de cada tasca surt de fonts publicades, fixades a una versió (OIT,
  Eloundou et al., ESCO). El copilot només mapa, explica i reformula; una porta de qualitat rebutja les respostes amb
  xifres inventades, en una altra llengua o amb marcadors.
- **La persona decideix.** La IA proposa i la persona revisa, corregeix i tria. No hi ha rànquings de persones ni
  recomanacions imposades.
- **Privacitat per disseny.** Sense comptes, sense base de dades de persones i sense analítica de tercers. L'estat viu al
  `localStorage`. El text que va al copilot es processa a la UE, amb retenció zero. Per mesurar l'ús només hi ha
  comptadors diaris agregats, amb una llista tancada d'esdeveniments: res de text lliure, identificadors ni hores.
- **Accessible.** WCAG 2.1 AA, comprovat amb axe-core, navegació amb teclat, reflux a 320 px i zoom al 200 %.
- **Lleugera i autocontinguda.** L'escena 3D només es redibuixa quan cal i s'atura amb moviment reduït. La CSP és
  estricta: tot es serveix des del mateix origen, sense CDN.

## Arquitectura

```mermaid
flowchart LR
  subgraph nav["Navegador"]
    UI["Pantalles<br/>src/screens"]
    LS[("Recorregut<br/>localStorage")]
    DATA["Dades fixades<br/>OIT · ESCO · catàleg"]
    UI <--> LS
    DATA --> UI
  end
  subgraph srv["Servidor Next.js"]
    CO["/api/copilot"]
    GATE{"Porta de qualitat"}
    CU["/api/cursos"]
    ME["/api/metrics"]
    CO --> GATE
  end
  UI -- "text de la persona" --> CO
  CO -- "prompt" --> LLM["Models oberts<br/>regió UE"]
  GATE -- "resposta validada<br/>o preparada" --> UI
  CU -- "dades obertes" --> GEN[("Generalitat<br/>de Catalunya")]
  UI -- "comptadors anònims" --> ME
  ME --> KV[("Redis propi")]
```

- **Copilot** (`src/lib/copilot/`). Hi ha cinc accions: tasques, explicació, perfil, vol de pràctica i taller. Cada
  una té el prompt en català i en anglès, la validació i una resposta preparada al mateix fitxer. El servidor prova fins
  a tres models per acció. Si cap no passa la porta de qualitat, o si no hi ha clau d'API, respon amb la resposta
  preparada: l'eina sempre funciona.
- **Dades.** Les ocupacions es generen amb Python a partir de l'OIT i d'ESCO (`data/`) i se serveixen estàtiques
  (`public/data/isco/`). Els cursos amb data es descarreguen de les dades obertes de la Generalitat i es mostren tal com
  es publiquen. El navegador els filtra per ocupació, i la petició no porta cap paràmetre.
- **Mesura.** `src/lib/metrics-events.ts` és la llista tancada d'esdeveniments i valors. El servidor només suma
  comptadors per dia.

## Estructura del codi

```text
src/
├── app/          Rutes: català a (ca)/, anglès a (en)/en/. Cada ruta és un fitxer prim amb les metadades
│                 i la pantalla; també hi ha l'API i el sitemap.
├── screens/      Una carpeta per pantalla: el component (index.tsx), els textos (texts.ts), els estils i les parts.
├── components/   Peces compartides: ui/ (primitives), shell/ (capçalera i menú), three/ (escenes 3D),
│                 flight-plan/, games/, questionnaires/, municipality/…
├── hooks/        Hooks de React compartits.
├── lib/          Lògica sense interfície: copilot/, data/, flights/, passport-pdf/, i18n, emmagatzematge, mesura…
├── styles/       CSS global per àrees, importat en ordre des de app/globals.css.
└── content/      Articles del blog, tipats.
data/             Scripts de Python que generen les dades de l'OIT i d'ESCO, i les traduccions al català.
public/data/isco/ Les 427 ocupacions generades (no s'editen a mà).
scripts/          Comprovacions i proves amb Playwright, amb ajudes comunes a scripts/lib/.
```

Alguns comentaris citen documents de l'estudi de viabilitat i de la Fase 3 (`feasibility/`, `fase3/`): es lliuren a
Citilab i no formen part d'aquest codi.

Algunes convencions que el compilador fa complir:

- **Textos.** Cada text de la interfície és en un diccionari `{ ca, en }`: si falta una traducció, el `typecheck`
  falla.
- **Idioma.** Cap funció que depengui de la llengua té l'idioma per defecte: s'ha de passar sempre.
- **Pantalles.** Cada pàgina té la seva escena 3D, la seva entrada a les metadades i el seu lloc al sitemap.
- **Dades validades al build.** El catàleg de recursos, els serveis d'ocupació i la guia d'eines d'IA es validen en
  compilar: un registre mal format atura el build.

## Posar-la en marxa

Cal Node.js 26 (`.nvmrc`).

```bash
npm ci
npm run dev       # http://localhost:3000
npm run verify    # lint, tipus i build
```

Sense cap variable d'entorn, l'aplicació funciona en **mode demostració**: el copilot fa servir respostes preparades i
res surt del dispositiu. Per connectar-hi un model, copia `.env.example` a `.env.local` i omple les variables que
necessitis:

| Variable | Per a què serveix |
|---|---|
| `MUNITO_API_KEY`, `MUNITO_URL`, `MUNITO_MODELS` | Proveïdor compatible amb l'API d'OpenAI per al copilot (a producció, [Munito AI](https://munito.ai), regió UE). |
| `COPILOT_RATE_LIMIT`, `ALLOWED_ORIGINS` | Protecció de l'API pública del copilot. |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | Redis amb API REST per als comptadors anònims (opcional). |
| `OWNER_NIF` | NIF del titular, que surt a l'avís legal i a la política de privacitat. |

El nom, el municipi i el correu del titular són a `src/lib/legal.ts`: si la despleguis tu, posa-hi els teus.

### Amb Docker

La imatge és `output: "standalone"` i corre amb un usuari sense privilegis i l'arrel de només lectura:

```bash
cp .env.example .env    # opcional: sense claus, mode demostració
docker compose up --build
curl http://localhost:3000/api/health
```

## Proves

No hi ha proves unitàries. La verificació combina el sistema de tipus, els validadors de dades en compilar i unes proves
de navegador amb Playwright, contra una compilació local (`npm run build && npm start`).

| Ordre | Què comprova |
|---|---|
| `npm run verify` | Lint, tipus i build. |
| `npm run check:flights` | Els vols de pràctica: cada error plantat, la seva explicació i la porta de qualitat. |
| `npm run check:occupations` | Les 427 ocupacions i les 3.265 tasques: traduccions, xifres contra la font i el cercador. |
| `npm run check:routes` | Que les rutes entre ocupacions estiguin al dia. |
| `npm run check:links` | El catàleg de recursos i els seus enllaços. |
| `npm run check:unused` | Codi, exportacions i dependències sense ús ([knip](https://knip.dev)). |
| `npm run qa:flow` | El recorregut sencer com a persona nova, en català o en anglès i amb qualsevol ocupació. |
| `npm run qa:a11y` | WCAG 2.1 AA amb axe-core, teclat, reflux a 320 px i zoom al 200 %. |
| `npm run qa:layout` | Desbordaments i scroll en set mides de pantalla. |
| `npm run qa:passport` | El PDF (amb les metadades de l'art. 50.2 del Reglament d'IA) i l'XML Europass descarregats des de la interfície. |
| `npm run qa:courses` | Els cursos amb data: forma, dates, enllaços i famílies professionals. |
| `npm run eval:bench`, `npm run eval:bias` | Qualitat del copilot i parells de proves de biaix (amb un model real i el servidor de desenvolupament). |

Els scripts de navegador fan servir el Chrome instal·lat; amb `PW_CHANNEL=chromium` fan servir el de Playwright
(`npx playwright install chromium`). La integració contínua passa el lint, els tipus, el build, les comprovacions i el
recorregut en català i en anglès a cada canvi.

## Dades

| Font | Què se'n fa servir | Llicència |
| --- | --- | --- |
| OIT, Working Paper 140 (Gmyrek et al., 2025) | Puntuació d'exposició a la IA generativa de cada tasca de les 427 ocupacions ISCO-08 | CC BY 4.0, amb el descàrrec de traducció i adaptació de l'OIT |
| Eloundou et al. (2024), «GPTs are GPTs» | Etiqueta d'exposició de les tasques del catàleg d'oficina | MIT; textos de tasques d'O\*NET (USDOL/ETA), CC BY 4.0 |
| ESCO v1.2.1 (Comissió Europea) | Ocupacions i competències | Decisió 2011/833/UE, amb reconeixement |
| Generalitat de Catalunya, dades obertes | Cursos amb data del SOC i del Consorci per a la Formació Contínua | Llicència oberta d'ús d'informació de la Generalitat, amb reconeixement |

Les versions, els commits i com es regeneren són a [`data/README.md`](data/README.md). Les traduccions al català de
tasques, ocupacions i competències (`data/translations/ca/`) són pròpies, no oficials, i estan pendents de revisió.

El catàleg de recursos (`src/data/recursos.json`), els serveis d'ocupació de l'AMB
(`src/data/serveis-ocupacio-amb.json`) i la guia d'eines d'IA (`src/data/eines-ia.json`) es van comprovar a mà a les webs
oficials, i cada registre porta la data de comprovació.

## Llicència

El codi i els textos propis de LaCabina es publiquen amb la **Llicència Pública de la Unió Europea (EUPL) v. 1.2**
([`LICENSE`](LICENSE)). El text de la llicència és el oficial en anglès, i n'hi ha versions oficials en totes les
llengües de la UE a [interoperable-europe.ec.europa.eu](https://interoperable-europe.ec.europa.eu/collection/eupl).

Queden fora d'aquesta llicència, i conserven la seva:

- les dades de tercers de l'apartat [Dades](#dades), amb les seves llicències i atribucions;
- el nom i el logotip de LaCabina, que la llicència no autoritza a fer servir com a marca (art. 5 de l'EUPL);
- el logotip de Citilab (`public/citilab.svg`), marca de Citilab, inclòs només per indicar-ne el suport;
- les dependències de `package.json`, cadascuna amb la seva llicència.

---

<p align="center">
  Fet per <b>Manel Comiche</b> · amb el suport de <a href="https://www.citilab.eu">Citilab</a> · <a href="mailto:hola@lacabina.cat">hola@lacabina.cat</a>
</p>
