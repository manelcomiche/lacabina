"""Build LaCabina's "instruments": the public-data tables behind the Cabina readings.

Downloads each source at a pinned version, extracts only the office-administration
subset that the app uses, and writes src/data/instruments.json with full provenance.
Nothing here is computed by a language model: values are copied from the sources.

    pip install openpyxl
    python data/build_instruments.py          # from the prototype/ folder

Downloads are cached in data/.cache/ (git-ignored). Delete it to fetch again.
Catalan translations and the task crosswalk are hand-curated in src/lib/instruments.ts.
"""

from __future__ import annotations

import csv
import datetime as dt
import json
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

import openpyxl

ROOT = Path(__file__).resolve().parent
CACHE = ROOT / ".cache"
OUT = ROOT.parent / "src" / "data" / "instruments.json"

# ---------- pinned sources ----------

ILO_REPO = "pgmyrek/2025_GenAI_scores_ISCO08"
ILO_COMMIT = "ce5fc25c2a0db2757c5bfa797c4cfc8b408431ea"  # 12/10/2026
ILO_FILE = "Final_Scores_ISCO08_Gmyrek_et_al_2025.xlsx"

ELO_REPO = "openai/GPTs-are-GPTs"
ELO_COMMIT = "0471612fef3cc22b74fb884d27bff9dbd3770582"  # 04/10/2025
ELO_TASKS = "data/full_labelset.tsv"
ELO_OCC = "data/occ_level.csv"

ESCO_VERSION = "v1.2.1"
ESCO_API = "https://ec.europa.eu/esco/api"

# ---------- subset ----------

# ISCO-08 occupations whose occupation-level figures are shown (Cabina report and routes).
ILO_OCCUPATIONS = ["4110", "4120", "4226", "4229", "4311", "3323", "3341"]
# Tasks extracted: every task of 4110 (the occupation of the prototype) plus the tasks of
# neighbouring occupations that the crosswalk uses for catalogue tasks 4110 does not list.
ILO_TASKS: dict[str, list[int] | str] = {
    "4110": "all",
    "4120": [1, 2, 5],
    "4226": [1],
    "4311": [3],
    "3323": [3, 10],
    "3341": [2],
}

# O*NET-SOC occupations (Eloundou et al.) and the task IDs the crosswalk uses.
ELO_OCCUPATIONS = ["43-9061.00", "43-4051.00", "43-4171.00", "43-6014.00"]
ELO_TASK_IDS = [826, 843, 832, 829, 2579, 833, 837, 840, 828, 747, 2813, 836, 825]

ESCO_OCCUPATION = "http://data.europa.eu/esco/occupation/6c999fc7-c6b7-4ef3-a4b9-af124a1783a2"  # office clerk (ISCO 4110)
# Skills used by LaCabina's competences that are not in the office clerk profile.
ESCO_EXTRA_SKILLS = [
    "adc6dc11-3376-467b-96c5-9b0a21edc869",  # solve problems
    "7dd94ad3-13d6-43fe-8b94-51fcbf67ced9",  # think critically
    "96de2e86-e287-41f2-88ab-15a2343afc6f",  # resolve conflicts
    "83e6510b-ffeb-4aec-959c-4265fd0ff7b7",  # attend to detail
    "9d5521f9-44d7-4db4-b7ac-0ba7d389f44d",  # liaise with colleagues
    "c842be42-81b3-40f2-904c-ea8790ac88bd",  # negotiate supplier arrangements
    "918f5211-b99f-4b29-9a34-6e475583ef55",  # write work-related reports
]


def fetch(url: str, name: str) -> Path:
    CACHE.mkdir(exist_ok=True)
    path = CACHE / name
    if not path.exists():
        req = urllib.request.Request(url, headers={"User-Agent": "lacabina-data-build"})
        with urllib.request.urlopen(req, timeout=60) as r:
            path.write_bytes(r.read())
        time.sleep(0.2)
    return path


def esco(resource: str, uri: str, lang: str) -> dict:
    q = urllib.parse.urlencode({"uri": uri, "language": lang, "selectedVersion": ESCO_VERSION})
    key = f"esco-{resource}-{uri.rsplit('/', 1)[-1]}-{lang}.json"
    return json.loads(fetch(f"{ESCO_API}/resource/{resource}?{q}", key).read_text(encoding="utf-8"))


def label(d: dict, lang: str) -> str:
    return d["preferredLabel"][lang]


def build_ilo() -> dict:
    path = fetch(f"https://raw.githubusercontent.com/{ILO_REPO}/{ILO_COMMIT}/{ILO_FILE}", f"ilo-{ILO_COMMIT[:7]}.xlsx")
    ws = openpyxl.load_workbook(path, read_only=True).active
    rows = ws.iter_rows(values_only=True)
    hdr = next(rows)
    occupations: dict[str, dict] = {}
    tasks: dict[str, dict] = {}
    for r in rows:
        d = dict(zip(hdr, r))
        code = str(d["ISCO_08"])
        if code not in ILO_OCCUPATIONS:
            continue
        occupations.setdefault(code, {
            "title": d["Title"].strip(),
            "mean": round(d["mean_score_2025"], 4),
            "sd": round(d["SD_2025"], 4),
            "category": d["potential25"].strip(),
            "tasks": 0,
        })
        occupations[code]["tasks"] += 1
        want = ILO_TASKS.get(code)
        tid = int(d["taskID"])
        if want == "all" or (isinstance(want, list) and tid in want):
            tasks[f"{code}-{tid}"] = {
                "isco": code,
                "task": tid,
                "text": " ".join(d["Task_ISCO"].split()).rstrip(";."),
                "score": round(d["score_2025"], 4),
                "method": d["source"],
            }
    missing = [c for c in ILO_OCCUPATIONS if c not in occupations]
    expected = sum(len(v) if isinstance(v, list) else occupations[k]["tasks"] for k, v in ILO_TASKS.items())
    if missing or len(tasks) != expected:
        sys.exit(f"ILO extract incomplete: missing occupations {missing}, {len(tasks)}/{expected} tasks")
    return {"occupations": occupations, "tasks": tasks}


def build_eloundou() -> dict:
    base = f"https://raw.githubusercontent.com/{ELO_REPO}/{ELO_COMMIT}"
    occ_path = fetch(f"{base}/{ELO_OCC}", f"elo-{ELO_COMMIT[:7]}-occ_level.csv")
    task_path = fetch(f"{base}/{ELO_TASKS}", f"elo-{ELO_COMMIT[:7]}-full_labelset.tsv")
    occupations = {}
    with occ_path.open(encoding="utf-8") as f:
        for d in csv.DictReader(f):
            if d["O*NET-SOC Code"] in ELO_OCCUPATIONS:
                occupations[d["O*NET-SOC Code"]] = {
                    "title": d["Title"],
                    "betaGpt4": round(float(d["dv_rating_beta"]), 4),
                    "betaHuman": round(float(d["human_rating_beta"]), 4),
                }
    tasks = {}
    with task_path.open(encoding="utf-8") as f:
        for d in csv.DictReader(f, delimiter="\t"):
            tid = int(float(d["Task ID"]))
            if tid in ELO_TASK_IDS and d["O*NET-SOC Code"] in ELO_OCCUPATIONS:
                tasks[str(tid)] = {
                    "soc": d["O*NET-SOC Code"],
                    "text": d["Task"].strip(),
                    "type": d["Task Type"],
                    "human": d["human_exposure_agg"],
                    "gpt4": d["gpt4_exposure"],
                }
    if len(occupations) != len(ELO_OCCUPATIONS) or len(tasks) != len(ELO_TASK_IDS):
        sys.exit(f"Eloundou extract incomplete: {len(occupations)} occupations, {len(tasks)}/{len(ELO_TASK_IDS)} tasks")
    return {"occupations": occupations, "tasks": tasks}


def build_esco() -> dict:
    en, es = esco("occupation", ESCO_OCCUPATION, "en"), esco("occupation", ESCO_OCCUPATION, "es")
    if "ca" in en["preferredLabel"]:
        print("Note: ESCO now has Catalan labels. Review the own translations in src/lib/instruments.ts.")
    occupation = {
        "uri": ESCO_OCCUPATION,
        "isco": "4110",
        "en": label(en, "en"),
        "es": label(es, "es"),
        "descriptionEn": en["description"]["en"]["literal"].strip(),
        "descriptionEs": es["description"]["es"]["literal"].strip(),
    }
    skills = {}
    for rel in ("hasEssentialSkill", "hasOptionalSkill"):
        for s in en["_links"].get(rel, []):
            skills[s["uri"].rsplit("/", 1)[-1]] = {"uri": s["uri"], "relation": "essential" if rel == "hasEssentialSkill" else "optional"}
    for sid in ESCO_EXTRA_SKILLS:
        skills.setdefault(sid, {"uri": f"http://data.europa.eu/esco/skill/{sid}", "relation": None})
    for sid, s in skills.items():
        s_en, s_es = esco("skill", s["uri"], "en"), esco("skill", s["uri"], "es")
        s["en"], s["es"] = label(s_en, "en"), label(s_es, "es")
        s["kind"] = "knowledge" if "knowledge" in json.dumps(s_en["_links"].get("hasSkillType", "")) else "skill"
    return {"occupations": {"office-clerk": occupation}, "skills": dict(sorted(skills.items(), key=lambda kv: kv[1]["en"]))}


def main() -> None:
    data = {
        "_note": "Generated by data/build_instruments.py. Do not edit by hand.",
        "generated": dt.date.today().isoformat(),
        "sources": {
            "ilo": {
                "name": "OIT WP140",
                "year": "2025",
                "citation": "Gmyrek, P., Berg, J., Kamiński, K., Konopczyński, F., Ładna, A., Nafradi, B., Rosłaniec, K., Troszyński, M. 2025. Generative AI and Jobs: A Refined Global Index of Occupational Exposure. ILO Working Paper 140. Geneva: International Labour Office. © ILO. https://doi.org/10.54394/HETP0387",
                "url": f"https://github.com/{ILO_REPO}/blob/{ILO_COMMIT}/{ILO_FILE}",
                "commit": ILO_COMMIT,
                "license": "CC BY 4.0",
            },
            "eloundou": {
                "name": "Eloundou et al.",
                "year": "2024",
                "citation": "Eloundou, T., Manning, S., Mishkin, P., Rock, D. (2024). GPTs are GPTs: Labor market impact potential of LLMs. Science, 384(6702), 1306-1308. https://doi.org/10.1126/science.adj0998",
                "url": f"https://github.com/{ELO_REPO}/tree/{ELO_COMMIT}/data",
                "commit": ELO_COMMIT,
                "license": "MIT (dades); textos de tasques d'O*NET, USDOL/ETA, CC BY 4.0",
            },
            "esco": {
                "name": "ESCO",
                "year": ESCO_VERSION,
                "citation": "Comissió Europea. ESCO, classificació europea de capacitats, competències, qualificacions i ocupacions.",
                "url": "https://esco.ec.europa.eu/",
                "version": ESCO_VERSION,
                "license": "Decisió 2011/833/UE (reutilització amb reconeixement)",
            },
        },
        "ilo": build_ilo(),
        "eloundou": build_eloundou(),
        "esco": build_esco(),
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    i, e, s = data["ilo"], data["eloundou"], data["esco"]
    print(f"Wrote {OUT.relative_to(ROOT.parent)}: ILO {len(i['occupations'])} occupations / {len(i['tasks'])} tasks, "
          f"Eloundou {len(e['occupations'])} / {len(e['tasks'])}, ESCO {len(s['skills'])} skills")


if __name__ == "__main__":
    main()
