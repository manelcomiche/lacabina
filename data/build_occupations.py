"""Build the occupation atlas: every ISCO-08 unit group with its ILO readings and ESCO profile.

Sibling of build_instruments.py (which keeps feeding the detailed ISCO 4110 mode). This one
covers the 427 four-digit ISCO-08 occupations of ILO WP140 and their 3,265 tasks, plus the
ESCO v1.2.1 occupations of each group (for search) and their essential and optional skills.
Nothing here is computed by a language model: scores and labels are copied from the sources.
The own Catalan translations live in data/translations/ca/ and the build stops if any
published record lacks one, or if the source text a translation was made from has changed.

    cd prototype
    python -m venv data/.venv && data/.venv/Scripts/python -m pip install -r data/requirements.txt
    data/.venv/Scripts/python -I data/build_occupations.py            # fetch (cached) + build
    data/.venv/Scripts/python -I data/build_occupations.py pending DIR  # untranslated items -> DIR

(On macOS/Linux the interpreter is data/.venv/bin/python.) Downloads are cached in
data/.cache/ (git-ignored); delete it to fetch again. Output: public/data/isco/index.json
and public/data/isco/<code>.json, served from the app's own origin.
"""

from __future__ import annotations

import concurrent.futures as cf
import datetime as dt
import json
import re
import sys
import time
import unicodedata
import urllib.parse
import urllib.request
from collections import defaultdict
from pathlib import Path

import openpyxl

ROOT = Path(__file__).resolve().parent
CACHE = ROOT / ".cache"
ESCO_CACHE = CACHE / "esco-v1.2.1"
TRANSLATIONS = ROOT / "translations" / "ca"
OUT = ROOT.parent / "public" / "data" / "isco"

# ---------- pinned sources ----------

ILO_REPO = "pgmyrek/2025_GenAI_scores_ISCO08"
ILO_COMMIT = "ce5fc25c2a0db2757c5bfa797c4cfc8b408431ea"  # 12/10/2026
ILO_FILE = "Final_Scores_ISCO08_Gmyrek_et_al_2025.xlsx"
ILO_OCCUPATIONS = 427
ILO_TASKS = 3265

ESCO_VERSION = "v1.2.1"
ESCO_API = "https://ec.europa.eu/esco/api"
ESCO_THREADS = 6

ILO_CATEGORIES = {
    "Exposed: Gradient 4": "gradient 4, l'exposició més alta",
    "Exposed: Gradient 3": "gradient 3, exposició significativa",
    "Exposed: Gradient 2": "gradient 2, exposició moderada",
    "Exposed: Gradient 1": "gradient 1, exposició baixa",
    "Minimal Exposure": "exposició mínima",
    "Not Exposed": "no exposada",
}

# ---------- helpers ----------


def fetch(url: str, path: Path) -> Path:
    if path.exists():
        return path
    path.parent.mkdir(parents=True, exist_ok=True)
    req = urllib.request.Request(url, headers={"User-Agent": "lacabina-data-build"})
    for attempt in range(5):
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                body = r.read()
            tmp = path.with_suffix(".part")
            tmp.write_bytes(body)
            tmp.replace(path)
            return path
        except Exception as e:  # noqa: BLE001 - network errors of every kind are retried
            if attempt == 4:
                raise RuntimeError(f"{url}: {e}") from e
            time.sleep(2 ** attempt)
    return path


def esco(resource: str, uri: str, lang: str) -> dict:
    q = urllib.parse.urlencode({"uri": uri, "language": lang, "selectedVersion": ESCO_VERSION})
    key = uri.rsplit("/", 1)[-1]
    path = fetch(f"{ESCO_API}/resource/{resource}?{q}", ESCO_CACHE / resource / f"{key}-{lang}.json")
    return json.loads(path.read_text(encoding="utf-8"))


# The ILO workbook has a few UTF-8 punctuation marks decoded as Mac Roman ("‚Äôs" for "’s").
MOJIBAKE = {"‚Äô": "’", "‚Äò": "‘", "‚Äú": "“", "‚Äù": "”", "‚Äì": "–", "‚Äî": "—"}


def clean(text: str) -> str:
    for bad, good in MOJIBAKE.items():
        text = text.replace(bad, good)
    text = " ".join(text.split())
    text = re.sub(r"[;,]?\s+and$", "", text)
    return text.rstrip(";.: ")


def norm(text: str) -> str:
    """Accent- and case-insensitive key, the same rule as searchOccupations() in occupations.ts."""
    text = unicodedata.normalize("NFD", text.lower())
    text = "".join(c for c in text if unicodedata.category(c) != "Mn")
    return " ".join(re.sub(r"[^a-z0-9]+", " ", text.replace("·", "")).split())


STOPWORDS = set("a al amb and con d de del dels el els en for i in l la las les los o of or para per the un una y".split())
ENDING = re.compile(r"[aeiosnuvdt]{0,3}$")


def term_key(text: str) -> frozenset[str]:
    """Words up to gender and number endings, the tolerance of searchOccupations(): a term whose
    key repeats an earlier one adds nothing to the search ("regidora" after "regidor o regidora")."""
    out = set()
    for w in norm(text).split():
        if w in STOPWORDS:
            continue
        stem = ENDING.sub("", w)
        out.add(stem if len(w) >= 5 and len(stem) >= 4 else w)
    return frozenset(out)


def uuid(uri: str) -> str:
    return uri.rsplit("/", 1)[-1]


OCC_PREFIX = "http://data.europa.eu/esco/occupation/"
SKILL_PREFIX = "http://data.europa.eu/esco/skill/"


def short(uri: str, prefix: str) -> str:
    if not uri.startswith(prefix):
        sys.exit(f"unexpected ESCO URI {uri}")
    return uri[len(prefix):]


# ---------- ILO WP140 ----------


def build_ilo() -> tuple[dict, dict]:
    path = fetch(f"https://raw.githubusercontent.com/{ILO_REPO}/{ILO_COMMIT}/{ILO_FILE}", CACHE / f"ilo-{ILO_COMMIT[:7]}.xlsx")
    ws = openpyxl.load_workbook(path, read_only=True).active
    rows = ws.iter_rows(values_only=True)
    hdr = next(rows)
    occupations: dict[str, dict] = {}
    tasks: dict[str, list[dict]] = defaultdict(list)
    for r in rows:
        d = dict(zip(hdr, r))
        code = str(d["ISCO_08"]).strip()
        occupations.setdefault(code, {
            "code": code,
            "en": d["Title"].strip(),
            "major": code[0],
            "subMajor": code[:2],
            "mean": round(d["mean_score_2025"], 4),
            "sd": round(d["SD_2025"], 4),
            "category": d["potential25"].strip(),
        })
        tasks[code].append({
            "id": f"{code}-{int(d['taskID'])}",
            "n": int(d["taskID"]),
            "en": clean(d["Task_ISCO"]),
            "score": round(d["score_2025"], 4),
            "method": d["source"].strip(),
        })
    n_tasks = sum(len(t) for t in tasks.values())
    if len(occupations) != ILO_OCCUPATIONS or n_tasks != ILO_TASKS:
        sys.exit(f"ILO extract: {len(occupations)}/{ILO_OCCUPATIONS} occupations, {n_tasks}/{ILO_TASKS} tasks")
    bad = {t["method"] for ts in tasks.values() for t in ts} - {"predicted", "reconciled"}
    if bad or any(o["category"] not in ILO_CATEGORIES for o in occupations.values()):
        sys.exit(f"ILO extract: unexpected method {bad} or category")
    for ts in tasks.values():
        ts.sort(key=lambda t: t["n"])
    return occupations, tasks


# ---------- ESCO v1.2.1 ----------


def build_esco(codes: list[str]) -> tuple[dict, dict]:
    """Return ({isco: [occupation, ...]}, {isco group code: {en, es}}) for every ISCO code."""
    groups = sorted({c[0] for c in codes} | {c[:2] for c in codes} | set(codes))
    with cf.ThreadPoolExecutor(ESCO_THREADS) as pool:
        concepts = dict(zip(groups, pool.map(lambda g: esco("concept", f"http://data.europa.eu/esco/isco/C{g}", "en"), groups)))
    group_labels = {g: {"en": c["preferredLabel"]["en"], "es": c["preferredLabel"]["es"]} for g, c in concepts.items()}

    by_isco: dict[str, list[dict]] = {}
    misfiled: list[tuple[str, dict]] = []  # listed under one group, coded in another
    total = 0
    for i, code in enumerate(codes):
        frontier = [link["uri"] for link in concepts[code]["_links"].get("narrowerOccupation", [])]
        found: list[dict] = []
        seen: set[str] = set()  # per group: an occupation filed under the wrong group is kept for its own one
        while frontier:
            frontier = [u for u in dict.fromkeys(frontier) if u not in seen]
            seen.update(frontier)
            with cf.ThreadPoolExecutor(ESCO_THREADS) as pool:
                en = list(pool.map(lambda u: esco("occupation", u, "en"), frontier))
                es = list(pool.map(lambda u: esco("occupation", u, "es"), frontier))
            nxt = []
            for uri, o_en, o_es in zip(frontier, en, es):
                esco_code = str(o_en.get("code", ""))
                if not esco_code.startswith(code):
                    misfiled.append((esco_code[:4], occupation_record(uri, o_en, o_es)))
                    continue
                found.append(occupation_record(uri, o_en, o_es))
                nxt += [link["uri"] for link in o_en["_links"].get("narrowerOccupation", [])]
            frontier = nxt
        by_isco[code] = sorted(found, key=lambda o: o["en"])
        total += len(found)
        if i % 40 == 0:
            print(f"  ESCO {i + 1}/{len(codes)} ISCO groups, {total} occupations")
    # ESCO's own code decides the group: an occupation linked from another group's tree is
    # moved to the group of its code (if the ILO scores that group and it is not there yet).
    for target, rec in misfiled:
        group = by_isco.get(target)
        if group is None:
            print(f"  skip {rec['uri']}: ISCO {target} is not in the ILO data")
        elif all(o["uri"] != rec["uri"] for o in group):
            print(f"  moved {rec['uri']} ({rec['en']}) to ISCO {target}, the group of its ESCO code")
            group.append(rec)
            group.sort(key=lambda o: o["en"])
    uris = [o["uri"] for os_ in by_isco.values() for o in os_]
    if len(uris) != len(set(uris)):
        sys.exit("ESCO extract: an occupation was assigned to two ISCO groups")
    return by_isco, group_labels


def occupation_record(uri: str, en: dict, es: dict) -> dict:
    skills: dict[str, dict] = {}
    for rel, name in (("hasEssentialSkill", "essential"), ("hasOptionalSkill", "optional")):
        es_titles = {link["uri"]: link["title"] for link in es["_links"].get(rel, [])}
        for link in en["_links"].get(rel, []):
            kind = "knowledge" if link.get("skillType", "").endswith("/knowledge") else "skill"
            skills[link["uri"]] = {"uri": link["uri"], "en": link["title"], "es": es_titles.get(link["uri"], link["title"]),
                                   "relation": name, "kind": kind}
    return {
        "uri": uri,
        "en": en["preferredLabel"]["en"],
        "es": en["preferredLabel"]["es"],
        "altEn": en.get("alternativeLabel", {}).get("en", []),
        "altEs": en.get("alternativeLabel", {}).get("es", []),
        "skills": list(skills.values()),
    }


def group_skills(occupations: list[dict]) -> list[dict]:
    """Union of the skills of an ISCO group's ESCO occupations.

    relation is "essential" when at least one occupation of the group marks it essential;
    occupations counts how many of the group's ESCO occupations list it (either relation).
    """
    merged: dict[str, dict] = {}
    for o in occupations:
        for s in o["skills"]:
            m = merged.setdefault(s["uri"], {**s, "relation": "optional", "occupations": 0})
            m["occupations"] += 1
            if s["relation"] == "essential":
                m["relation"] = "essential"
    order = {"essential": 0, "optional": 1}
    return sorted(merged.values(), key=lambda s: (order[s["relation"]], -s["occupations"], s["en"]))


# ---------- translations ----------


def load_translations(prefix: str) -> dict[str, dict]:
    out: dict[str, dict] = {}
    for path in sorted(TRANSLATIONS.glob(f"{prefix}*.json")):
        data = json.loads(path.read_text(encoding="utf-8"))
        for k, v in data.items():
            if k.startswith("_"):
                continue
            if k in out:
                sys.exit(f"{path.name}: duplicate key {k}")
            out[k] = v
    return out


def check_translations(kind: str, table: dict[str, dict], items: dict[str, str], required: bool = True) -> list[str]:
    """items: {key: source text}. Returns the problems found (missing or stale translations)."""
    problems = []
    for key, src in items.items():
        t = table.get(key)
        if t is None:
            if required:
                problems.append(f"{kind} {key}: no Catalan translation")
        elif t.get("en") != src:
            problems.append(f"{kind} {key}: source text changed since translation ({t.get('en')!r} -> {src!r})")
        elif not str(t.get("ca", "")).strip():
            problems.append(f"{kind} {key}: empty Catalan translation")
    return problems


# ---------- build ----------


def main() -> None:
    args = sys.argv[1:]
    occupations, tasks = build_ilo()
    codes = sorted(occupations)
    esco_by_isco, group_labels = build_esco(codes)

    titles = load_translations("isco-titols")
    groups_ca = load_translations("isco-grups")
    task_ca = load_translations("oit-tasques")
    esco_occ_ca = load_translations("esco-ocupacions")
    esco_skill_ca = load_translations("esco-competencies")
    extra_terms = load_translations("cerca-extra")

    title_src = {c: o["en"] for c, o in occupations.items()}
    group_src = {g: v["en"] for g, v in group_labels.items() if len(g) <= 2}
    task_src = {t["id"]: t["en"] for ts in tasks.values() for t in ts}
    esco_occ_src = {uuid(o["uri"]): o["en"] for os_ in esco_by_isco.values() for o in os_}
    essential_src = {uuid(s["uri"]): s["en"] for os_ in esco_by_isco.values() for o in os_ for s in o["skills"]
                     if s["relation"] == "essential"}

    if args and args[0] == "pending":
        dest = Path(args[1])
        dest.mkdir(parents=True, exist_ok=True)
        for name, table, src in (("isco-titols", titles, title_src), ("isco-grups", groups_ca, group_src),
                                 ("oit-tasques", task_ca, task_src), ("esco-ocupacions", esco_occ_ca, esco_occ_src),
                                 ("esco-competencies", esco_skill_ca, essential_src)):
            todo = {k: v for k, v in src.items() if k not in table or table[k].get("en") != v}
            (dest / f"{name}.json").write_text(json.dumps(todo, ensure_ascii=False, indent=1), encoding="utf-8")
            print(f"{name}: {len(todo)} pending of {len(src)}")
        context = {c: {"en": o["en"], "esco": [{"uri": uuid(e["uri"]), "en": e["en"], "es": e["es"], "altEs": e["altEs"]}
                                                for e in esco_by_isco[c]]} for c, o in occupations.items()}
        (dest / "context.json").write_text(json.dumps(context, ensure_ascii=False, indent=1), encoding="utf-8")
        return

    problems = (check_translations("ISCO title", titles, title_src)
                + check_translations("ISCO group", groups_ca, group_src)
                + check_translations("ILO task", task_ca, task_src)
                + check_translations("ESCO occupation", esco_occ_ca, esco_occ_src)
                # Essential skills may fall back to the official Spanish label (ca = null in the output),
                # but a translation that exists must match the current source.
                + check_translations("ESCO skill", esco_skill_ca, essential_src, required=False)
                + [f"search terms for unknown ISCO code {c}" for c in extra_terms if c not in occupations])
    if problems:
        print("\n".join(problems[:40]))
        sys.exit(f"{len(problems)} translation problems (run `pending DIR` to list untranslated items)")

    retrieved = dt.date.fromtimestamp(min(p.stat().st_mtime for p in ESCO_CACHE.rglob("*.json"))).isoformat()
    meta = {
        "_note": "Generated by data/build_occupations.py. Do not edit by hand.",
        "generated": dt.date.today().isoformat(),
        "translations": "Traduccions pròpies al català, no oficials i pendents de revisió lingüística.",
        "sources": {
            "ilo": {"name": "OIT WP140", "file": ILO_FILE, "commit": ILO_COMMIT,
                    "url": f"https://github.com/{ILO_REPO}/blob/{ILO_COMMIT}/{ILO_FILE}", "license": "CC BY 4.0",
                    "citation": "Gmyrek, P. et al. 2025. Generative AI and Jobs: A Refined Global Index of Occupational "
                                "Exposure. ILO Working Paper 140. Geneva: International Labour Office. © ILO. "
                                "https://doi.org/10.54394/HETP0387"},
            "esco": {"name": "ESCO", "version": ESCO_VERSION, "retrieved": retrieved, "url": "https://esco.ec.europa.eu/",
                     "license": "Decisió 2011/833/UE (reutilització amb reconeixement)"},
        },
    }

    curated = {term_key(t): c for c, v in extra_terms.items() for t in v.get("ca", [])}
    index = []
    sizes = {}
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.glob("*.json"):
        old.unlink()
    for code in codes:
        o = occupations[code]
        title_ca = titles[code]["ca"]
        esco_occs = esco_by_isco[code]
        terms: dict[frozenset[str], str] = {}
        skip = {term_key(title_ca), term_key(o["en"])}

        def add(term: str) -> None:
            k = term_key(term)
            # An everyday name curated in cerca-extra.json belongs to that occupation only
            # ("auxiliar administrativa" is 4110, even if an ESCO title elsewhere says it too).
            if curated.get(k, code) != code:
                return
            if k and k not in skip and k not in terms:
                terms[k] = " ".join(term.split())

        # Catalan first, then the official Spanish and English labels. ESCO's alternative labels
        # (~48,000) would make the index ten times heavier; the preferred Spanish labels already
        # carry both gender forms ("camarero/camarera").
        for t in extra_terms.get(code, {}).get("ca", []):
            add(t)
        for e in esco_occs:
            t = esco_occ_ca[uuid(e["uri"])]
            add(t["ca"])
            for v in t.get("cerca", []):
                add(v)
        add(group_labels[code]["es"])
        for e in esco_occs:
            add(e["es"])
        for e in esco_occs:
            add(e["en"])

        summary = {
            "code": code, "ca": title_ca, "en": o["en"], "major": o["major"], "subMajor": o["subMajor"],
            "mean": o["mean"], "sd": o["sd"], "category": o["category"], "categoryCa": ILO_CATEGORIES[o["category"]],
            "taskCount": len(tasks[code]), "terms": list(terms.values()),
        }
        index.append(summary)
        # ESCO rows are stored as arrays without the URI prefix (src/lib/occupation-format.ts
        # expands them): the skill lists are most of the weight.
        detail = {
            **summary,
            "format": 1,
            "tasks": [{"id": t["id"], "n": t["n"], "ca": task_ca[t["id"]]["ca"], "en": t["en"], "score": t["score"],
                       "method": t["method"]} for t in tasks[code]],
            "escoOccupations": [[short(e["uri"], OCC_PREFIX), e["en"], e["es"], esco_occ_ca[uuid(e["uri"])]["ca"]]
                                for e in esco_occs],
            "escoSkills": [[short(s["uri"], SKILL_PREFIX), s["en"], s["es"],
                            (esco_skill_ca.get(uuid(s["uri"])) or {}).get("ca") if s["relation"] == "essential" else None,
                            s["relation"][0], s["kind"][0], s["occupations"]]
                           for s in group_skills(esco_occs)],
            "sources": {"ilo": ILO_COMMIT[:7], "esco": ESCO_VERSION, "generated": meta["generated"]},
        }
        path = OUT / f"{code}.json"
        path.write_text(json.dumps(detail, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        sizes[code] = path.stat().st_size

    groups_out = {g: {"ca": groups_ca[g]["ca"], "en": group_labels[g]["en"]} for g in sorted(group_src)}
    (OUT / "index.json").write_text(
        json.dumps({**meta, "groups": groups_out, "occupations": index}, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8")
    idx = (OUT / "index.json").stat().st_size
    big = max(sizes, key=sizes.get)
    n_esco = sum(len(v) for v in esco_by_isco.values())
    n_ca_skills = sum(1 for k in essential_src if k in esco_skill_ca)
    print(f"Wrote {OUT.relative_to(ROOT.parent)}: {len(index)} occupations, {len(task_src)} tasks, {n_esco} ESCO occupations, "
          f"{len(essential_src)} essential skills ({n_ca_skills} in Catalan)")
    print(f"  index.json {idx / 1024:.0f} KB; details {sum(sizes.values()) / 1024 / 1024:.1f} MB in total, "
          f"largest {big}.json {sizes[big] / 1024:.0f} KB")


if __name__ == "__main__":
    main()
