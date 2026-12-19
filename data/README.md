# Instruments: les dades públiques de LaCabina

Les lectures de la cabina surten de tres fonts públiques, extretes a una versió fixa. Cap xifra la calcula ni la tria un model d'IA.

| Font | Versió | Què se'n fa servir | Llicència |
|---|---|---|---|
| OIT, Working Paper 140 (Gmyrek et al., 2025) | `Final_Scores_ISCO08_Gmyrek_et_al_2025.xlsx`, commit [`ce5fc25`](https://github.com/pgmyrek/2025_GenAI_scores_ISCO08/tree/ce5fc25c2a0db2757c5bfa797c4cfc8b408431ea) (12/10/2026) | Puntuació 2025 per tasca (0–1) i mitjana, σ i gradient de cada ocupació ISCO-08 | CC BY 4.0, amb el descàrrec de traducció i adaptació de l'OIT |
| Eloundou et al. (2024), «GPTs are GPTs» | `full_labelset.tsv` i `occ_level.csv`, commit [`0471612`](https://github.com/openai/GPTs-are-GPTs/tree/0471612fef3cc22b74fb884d27bff9dbd3770582/data) | Etiqueta E0/E1/E2 per tasca O*NET, anotada per GPT-4 i per persones; β per ocupació | MIT; textos de tasques d'O*NET (USDOL/ETA), CC BY 4.0 |
| ESCO | v1.2.1, API de la Comissió Europea | L'ocupació «office clerk» (ISCO 4110), amb les seves 48 competències, i 7 competències transversals més | Decisió 2011/833/UE, amb reconeixement |

## Com es regenera

Sense `pip install` global: es fa servir un entorn virtual del projecte (`data/.venv`, ignorat per git).

```bash
cd prototype
python -m venv data/.venv
data/.venv/Scripts/python -m pip install -r data/requirements.txt   # macOS/Linux: data/.venv/bin/python
data/.venv/Scripts/python -I data/build_instruments.py              # mode detallat ISCO 4110
data/.venv/Scripts/python -I data/build_occupations.py              # atles de les 427 ocupacions (vegeu més avall)
```

`-I` (mode aïllat) evita que Python carregui mòduls de la carpeta actual o de la dels fitxers baixats. El script baixa cada fitxer a `data/.cache/` (ignorat per git), n'extreu el subconjunt i escriu `src/data/instruments.json` amb la procedència. Si l'extracció no troba totes les ocupacions o tasques previstes, s'atura. Per canviar de versió, cal actualitzar els commits fixats a dalt del script i tornar-lo a executar.

Les traduccions al català i les regles de lectura són a `src/lib/instruments.ts`. TypeScript no compila si un registre extret no té traducció, de manera que cap text en anglès arriba a la pantalla sense revisar. **Les traduccions són pròpies, no oficials, i estan pendents de revisió lingüística.**

## Regles de lectura

- **Esfera de cada tasca:** la puntuació de l'OIT de la tasca de referència, amb les franges que publica la mateixa OIT (`task_color`): menys de 0,25 molt baixa, 0,25–0,49 baixa, 0,50–0,74 mitjana, 0,75 o més alta. Cada franja és un sector de l'esfera (de «Depèn de tu» a «Alt potencial d'assistència») i l'agulla marca el valor exacte.
- **Eloundou et al.:** es mostra l'etiqueta tal com la publiquen: E0 no exposada; E1, un assistent d'IA redueix el temps de la tasca a la meitat o menys; E2, calen programes fets a sobre de la IA per arribar-hi. Hi ha dues anotacions per tasca, de GPT-4 i de persones, i es mostren totes dues.
- **Turbulències:** l'avís surt quan les lectures no coincideixen en si la tasca està exposada. L'OIT compta com a exposada a partir de 0,50 (franges mitjana i alta). Eloundou compta E1 i E2 com a exposades.
- **Sense mitjanes:** cada tasca del catàleg es compara amb **una** tasca de cada font. No es combinen fonts ni tasques: les escales són diferents.
- **Ocupació:** l'informe de la cabina mostra la mitjana (μ), la desviació (σ) i el gradient de l'OIT per a ISCO 4110, i la β d'Eloundou per a O*NET 43-9061.00, cada una amb la seva font.

## Correspondència entre el catàleg i les fonts

Feta a mà. L'ISCO-08 descriu 8 tasques per a l'ocupació 4110. Quan cap d'aquestes s'assembla a la tasca del catàleg, s'agafa la tasca més propera d'una ocupació veïna i se'n diu l'ocupació a la pantalla.

| Tasca de LaCabina | OIT (ISCO-08, tasca) | Puntuació | O*NET (Eloundou) | GPT-4 / persones | Per què |
|---|---|---|---|---|---|
| Respondre consultes de clients | 4110-6 Respondre consultes telefòniques o electròniques | 0,63 | 43-9061 · 826 | E2 / E1 | Mateixa tasca a totes dues fonts |
| Redactar actes i resums de reunions | 4120-1 Transcriure correspondència, actes i informes (secretaria) | 0,64 | 43-9061 · 843 | E1 / E2 | 4110 no té cap tasca d'actes |
| Mantenir fulls de càlcul i registres | 4120-2 Programes informàtics i fulls de càlcul (secretaria) | 0,55 | 43-9061 · 832 | E1 / E2 | És l'única tasca ISCO que esmenta fulls de càlcul |
| Introduir i revisar factures | 4110-7 Comprovar xifres, preparar factures i registrar operacions | 0,69 | 43-9061 · 829 | E1 / E1 | Mateixa tasca |
| Resoldre incidències amb clients o proveïdors | 3323-10 Contactar amb clients i proveïdors per resoldre problemes (compres) | 0,49 | 43-4051 · 2579 | E2 / E1 | És la tasca ISCO que parla de resoldre problemes amb clients i proveïdors. Queda a la frontera entre franges |
| Gestionar i classificar el correu | 4110-2 Classificar, obrir i enviar el correu | 0,39 | 43-9061 · 833 | E2 / E0 | Mateixa tasca. Les fonts discrepen, i es mostra |
| Gestionar agendes i cites | 4120-5 Filtrar peticions de reunions o cites i organitzar reunions | 0,76 | 43-9061 · 837 | E2 / E2 | 4110 no té cap tasca d'agenda |
| Preparar documents, cartes i informes | 4110-4 Preparar informes i correspondència rutinaris | 0,65 | 43-9061 · 840 | E1 / E2 | Mateixa tasca |
| Arxivar i digitalitzar documentació | 4110-1 Registrar, classificar i arxivar informació | 0,59 | 43-9061 · 828 | E1 / E2 | Mateixa tasca |
| Atendre persones presencialment | 4226-1 Rebre i acollir visitants o clients (recepció) | 0,36 | 43-4171 · 747 | E2 / E0 | 4110 no té atenció presencial. Les fonts discrepen |
| Coordinar-se amb altres departaments | 3341-2 Coordinar activitats amb altres unitats o departaments (supervisió) | 0,39 | 43-6014 · 2813 | E2 / E1 | És la tasca ISCO que esmenta la coordinació entre departaments |
| Gestionar comandes i compres | 3323-3 Comprar equips, materials o serveis (compres) | 0,35 | 43-9061 · 836 | E2 / E2 | 4110 no té cap tasca de compres |
| Preparar dades per a nòmines o comptabilitat | 4311-3 Classificar, registrar i resumir dades financeres (comptabilitat) | 0,62 | 43-9061 · 825 | E0 / E0 | 4110 no té cap tasca comptable. Les fonts discrepen |
| Decidir prioritats quan tot és urgent | — | — | — | — | Cap font la mesura per separat. Es diu a la pantalla i no s'hi posa cap lectura |

Les puntuacions de la taula són arrodonides. Els valors exactes són a `src/data/instruments.json`.

## Competències (ESCO v1.2.1)

Cada competència del control de passaports porta l'URI d'ESCO a què correspon, que també surt a l'exportació del passaport. «Saber on és cada cosa» (coneixement tàcit) i «Revisar textos generats per IA» no tenen equivalent a ESCO, i ho diuen.

## Atles de totes les ocupacions (`build_occupations.py`)

El mode detallat de l'ISCO 4110 continua sortint de `src/data/instruments.json`. Per a la resta d'ocupacions, `build_occupations.py` genera un atles estàtic que l'app carrega sota demanda des del seu propi origen (la CSP no permet cap altre):

| Fitxer | Contingut |
|---|---|
| `public/data/isco/index.json` | Les 427 ocupacions ISCO-08 de quatre xifres: títol (ca/en), grup, μ, σ, categoria de l'OIT, nombre de tasques i termes de cerca. També els noms dels grans grups i subgrups. |
| `public/data/isco/<codi>.json` | Una ocupació: les seves tasques de l'OIT (puntuació 2025 i mètode, `predicted` o `reconciled`), les ocupacions ESCO del grup i les seves competències essencials i opcionals. |

El mòdul `src/lib/occupations.ts` les llegeix (`loadOccupationIndex`, `loadOccupation`, `searchOccupations`).

**Fonts i versions.** OIT WP140, el mateix fitxer i commit que el mode detallat (`ce5fc25`): 427 ocupacions i 3.265 tasques, sense filtrar ni reordenar res. Unes poques tasques de l'original no són ben bé tasques (2359-1 és un encapçalament i 2612-3 continua a 2612-4); es mantenen tal com les publica l'OIT. El text de l'OIT té alguns apòstrofs mal codificats («‚Äôs»), que el script corregeix. ESCO v1.2.1, per l'API pública (`selectedVersion=v1.2.1`), amb una crida per ocupació i idioma desada a `data/.cache/esco-v1.2.1/`: per a cada grup ISCO, el concepte `isco/C<codi>` i totes les ocupacions ESCO que en pengen (també les filles d'altres ocupacions). Una ocupació que ESCO classifica en un altre grup (codi ESCO d'un altre grup ISCO) es compta al seu. La procedència completa (cites, llicències, commit, versió i data de consulta d'ESCO) queda a `sources` d'`index.json`; cada fitxer de detall en porta un resum. La descàrrega massiva d'ESCO demana un formulari, i per això es fa servir l'API.

**Competències.** Per a cada grup ISCO es fa la unió de les competències de les seves ocupacions ESCO. `relation` és `essential` si alguna ocupació del grup la marca com a essencial; `occupations` diu quantes ocupacions ESCO del grup la llisten. No és cap rànquing ni cap mitjana: és un recompte del que publica ESCO.

**Cerca.** Cada ocupació porta termes de cerca: una llista curta de noms habituals (`translations/ca/cerca-extra.json`, p. ex. «cambrera de pisos», «camionera», «auxiliar administrativa»), els títols catalans de les ocupacions ESCO amb les seves formes masculina i femenina, i les etiquetes preferides castellanes i angleses d'ESCO (les castellanes ja porten les dues formes, «camarero/camarera»). Les ~48.000 etiquetes alternatives d'ESCO no s'hi inclouen: farien l'índex deu vegades més pesant. Es descarten els termes que només difereixen d'un altre pel gènere o el nombre, i un nom de `cerca-extra.json` només pertany a l'ocupació on s'ha posat (si un títol ESCO d'una altra ocupació diu el mateix, allà no es compta). La cerca no té en compte accents, majúscules ni la puntuació, i accepta el gènere i el nombre («infermera» troba «Professionals d'infermeria»). L'ordre només depèn de com coincideixen les paraules, mai de l'exposició.

**Mida.** `index.json` fa uns 520 KB (uns 110 KB comprimit amb gzip) i es baixa una sola vegada, quan cal cercar. Els 427 fitxers de detall fan 10,5 MB en total; el més gran, uns 155 KB. Als fitxers de detall, les files d'ESCO es desen com a llistes i sense el prefix de l'URI; `src/lib/occupation-format.ts` les torna a la forma de `OccupationDetail`.

### Traduccions al català (`translations/ca/`)

| Fitxer | Què hi ha |
|---|---|
| `glossari.json` | Glossari i criteris d'estil comuns a tots els lots |
| `isco-titols.json` | Els 427 títols ISCO-08 |
| `isco-grups.json` | Els 9 grans grups i els 40 subgrups principals que surten a les dades (l'OIT no puntua les forces armades, grup 0) |
| `oit-tasques-<1–9>.json` | Les 3.265 tasques de l'OIT, per gran grup |
| `esco-ocupacions-<1–9>.json` | Els títols de les 2.956 ocupacions ESCO dels 427 grups, per gran grup, amb les formes per a la cerca (`cerca`) |
| `esco-competencies-<1–6>.json` | Les 11.210 competències i coneixements que alguna ocupació ESCO marca com a essencials, per ordre alfabètic anglès |
| `cerca-extra.json` | Noms habituals per al cercador |

Cada entrada desa el text d'origen (`en`) al costat de la traducció (`ca`). El build s'atura si falta la traducció d'un títol, d'una tasca o d'una ocupació ESCO, o si el text d'origen ha canviat des que es va traduir. Les competències opcionals no es tradueixen: es mostra l'etiqueta oficial castellana (`ca: null`), i l'app ha d'indicar-ho.

**Mètode.** Esborrany fet per lots (un per gran grup o subgrup) amb l'assistència d'un model de llenguatge, amb el glossari comú, les traduccions ja publicades a `src/lib/instruments.ts` com a referència fixa i les etiquetes castellanes d'ESCO com a context. De cada lot se n'ha revisat una mostra (20 tasques a l'atzar) i s'ha comprovat automàticament que no hi falta cap clau, que no queda text en anglès i que es compleix l'estil. Cap traducció conté xifres: les puntuacions es copien de la font.

**Límits.** Són traduccions pròpies, **no oficials i pendents de revisió lingüística**; no s'han contrastat encara amb el TERMCAT ni amb la CCO-2011 de l'Idescat, i alguns títols ISCO no tenen una equivalència exacta en el mercat de treball català (p. ex. *barristers* i *solicitors*, *coroners*). Els dubtes que han marcat els lots són a la descripció de la PR. La traducció d'un model pot ser fluida i alhora inexacta en termes tècnics d'ofici: cal revisar-la abans de presentar-la com a definitiva.

## Recorregut per a qualsevol ocupació

Amb l'atles, el recorregut serveix per a les 427 ocupacions. A la facturació la persona tria la seva ocupació («Quina és la teva feina?»); si no la troba, continua amb el catàleg de 4110.

| Etapa | Mode detallat (cap ocupació triada, o 4110) | Mode general (qualsevol altra ocupació) |
|---|---|---|
| Facturació | Les 14 tasques del catàleg fet a mà | Les tasques de l'OIT de l'ocupació (de 2 a 14) |
| Cabina | OIT + Eloundou per tasca, amb la correspondència de dalt | Només la puntuació de l'OIT de cada tasca, amb el text original anglès; μ, σ i gradient de l'ocupació |
| Control de passaports | 12 competències pròpies amb l'URI d'ESCO | Les competències essencials d'ESCO de l'ocupació, relacionades amb les tasques per paraules compartides |
| Rutes | Les 4 rutes fetes a mà + les automàtiques | Les automàtiques |

**Rutes automàtiques (`public/data/isco/rutes.json`).** Les genera `npm run gen:routes` (`scripts/build-routes.mjs`) a partir dels fitxers de detall: una ocupació és una ruta d'una altra quan comparteixen almenys 5 competències essencials d'ESCO i aquestes són, com a mínim, el 20 % de les de l'ocupació de partida; si cap no hi arriba, el llindar baixa una vegada al 10 %. Amb aquesta regla, la mediana és de 6 rutes per ocupació i el màxim, 32; 9 ocupacions fan servir el llindar del 10 % i 16 no en tenen cap (sobretot les que no tenen cap competència essencial a ESCO). L'app les mostra en ordre alfabètic. El mateix script escriu `src/lib/isco-codes.ts` (els 427 codis, per validar l'ocupació desada) i `src/lib/atlas-ids.ts` (els identificadors que accepta una marca «Això no em quadra»). `npm run check:routes` falla si algun d'aquests fitxers no està al dia: cal tornar a executar `npm run gen:routes` després de `build_occupations.py`.

## Pendent

- Revisió lingüística de les traduccions i contrast amb el TERMCAT i amb la CCO-2011 de l'Idescat. La fa el titular, començant pels elements assenyalats amb «Això no em quadra» (`npm run report:metrics`).
- Contrastar la correspondència amb professionals en actiu (qüestionari del pilot públic, `fase3/sessions/08-questionari-orientadors.md`).
- Ampliar la traducció a la resta de tasques i competències de les ocupacions veïnes, si les rutes ho necessiten.
- Revisió lingüística i terminològica de l'atles (títols, tasques, ocupacions i competències ESCO), començant per les ocupacions i els elements més assenyalats amb «Això no em quadra» durant el pilot públic.
