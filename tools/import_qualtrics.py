"""Turn the two Qualtrics survey files into Open AIMS data files.

    python3 tools/import_qualtrics.py INTAKE.qsf MASTER.qsf

Reads
    INTAKE.qsf   the intake survey: the areas, the checklist for each area,
                 and which answer turns on which block (Use_B001 ... Use_B132)
    MASTER.qsf   the master survey: all 132 blocks and their questions
    tools/corrections.py   codes, wording, and permissions decided by hand

Writes
    data/catalog.json               everything the intake page needs
    data/instruments/B001.json ...  one file for each instrument that may be public
    private/held-instruments.json   the rest. Git ignores this folder.
    docs/CODING_CHANGES.csv         every answer code that changed, old and new
    docs/CHECKS.md, docs/RIGHTS.md  the problems found, and permission status

The .qsf files are never copied into this repository, because they hold the
wording of instruments that may not be published.
"""
import csv
import html
import json
import re
import sys
from pathlib import Path

import corrections as fix

ROOT = Path(__file__).resolve().parent.parent


# ---------------------------------------------------------------- text helpers
def plain(value):
    """Text with no formatting."""
    text = re.sub(r"<[^>]+>", " ", str(value or ""))
    return re.sub(r"\s+", " ", html.unescape(text).replace("\u200b", "").replace("\u00ad", "")).strip()


def tidy(value):
    """Keep bold, underline, lists, and paragraph breaks. Drop everything else."""
    text = str(value or "").replace("\u200b", "")
    text = re.sub(r"(?is)<(style|script)[^>]*>.*?</\1>", "", text)
    text = re.sub(r"(?i)</?(div|p|h[1-6]|tr|table|tbody)[^>]*>|<br\s*/?>", "\n", text)
    # Simple tags lose their attributes, and any other tag is removed.
    text = re.sub(r"(?i)<(/?)(b|strong|u|ul|ol|li)(\s[^>]*)?>", lambda m: f"\x01{m[1]}{'strong' if m[2].lower() == 'b' else m[2].lower()}\x02", text)
    text = html.unescape(re.sub(r"<[^>]+>", "", text)).replace("\xa0", " ")
    text = text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    text = text.replace("\x01", "<").replace("\x02", ">")
    for _ in range(3):  # tags left with nothing in them
        text = re.sub(r"<(strong|u|li|ul|ol)>\s*</\1>", " ", text)
    parts = [re.sub(r"\s+", " ", part).strip() for part in text.split("\n")]
    return "<br>".join(part for part in parts if part)


def ordered(items, order):
    """Qualtrics stores answers in a table and their order in a separate list."""
    if isinstance(items, list):
        items = {str(i + 1): value for i, value in enumerate(items)}
    keys = [str(k) for k in (order or items)]
    return [(k, items[k]) for k in keys if k in items]


# ------------------------------------------------------------- reading a .qsf
def read(path):
    """Questions by ID, blocks by ID, and the survey flow."""
    parts = json.loads(Path(path).read_text(encoding="utf-8"))["SurveyElements"]
    questions = {p["PrimaryAttribute"]: p["Payload"] for p in parts if p["Element"] == "SQ"}
    blocks = next(p["Payload"] for p in parts if p["Element"] == "BL")
    blocks = blocks.values() if isinstance(blocks, dict) else blocks
    flow = next(p["Payload"]["Flow"] for p in parts if p["Element"] == "FL")
    return questions, {b["ID"]: b for b in blocks if "ID" in b}, flow


def conditions(logic):
    """Every single condition inside a Qualtrics logic object."""
    found = []
    if isinstance(logic, dict):
        if "LogicType" in logic:
            return [logic]
        for value in logic.values():
            found += conditions(value)
    return found


# ---------------------------------------------------------- one question
class Converter:
    """Converts the questions of one block, numbering items as it goes."""

    def __init__(self, block, short, questions, changes):
        self.block, self.short, self.questions, self.changes = block, short, questions, changes
        self.item = 0         # item number within the instrument, for column names
        self.by_tag = {}      # Qualtrics tag -> converted question
        self.by_qid = {}      # Qualtrics question ID -> converted question

    def name(self):
        self.item += 1
        return f"{self.short}_{self.item:02d}"

    def label(self, value, rich=False):
        text = tidy(value) if rich else plain(value)
        for pattern, new in fix.WORDING.get(self.block, []):
            text = re.sub(pattern, new, text)
        return text

    def options(self, q, tag, items, order):
        """Answers in order, each with the number that is saved for it."""
        order = fix.ANSWER_ORDER.get((self.block, tag), order)
        recode = q.get("RecodeValues") or {}
        out = []
        for key, item in ordered(items, order):
            if plain(item.get("Display")) in fix.DROP_ANSWERS.get((self.block, tag), []):
                continue
            old = str(recode.get(key, key))
            option = {"code": int(old) if re.fullmatch(r"-?\d+", old) else old,
                      "label": self.label(item.get("Display")), "_key": key, "_old": old}
            if str(item.get("TextEntry")).lower() == "true":
                option["text_entry"] = True
            out.append(option)
        for block, tags, codes, reason in fix.CODES:
            if block == self.block and (tags is None or tag in tags) and len(codes) == len(out):
                for option, code in zip(out, codes):
                    option["code"] = code
                self.changes.append((self.block, self.short, tag, out, reason))
            elif block == self.block and tags and tag in tags:
                raise ValueError(f"{block} {tag}: {len(codes)} codes for {len(out)} answers")
        return out

    def convert(self, qid):
        q = self.questions[qid]
        tag, kind, selector = q["DataExportTag"], q["QuestionType"], q["Selector"]
        if (self.block, tag) in fix.DROP:
            return None
        text = self.label(q["QuestionText"], rich=True)
        if text.lower().startswith("click to write"):
            text = ""
        new = {"qid": qid, "kind": "", "text": text}
        if kind == "DB":
            if not text:
                return None
            new["kind"] = "info"
        elif kind == "Matrix":
            new["kind"] = "matrix"
            new["options"] = self.options(q, tag, q["Answers"], q.get("AnswerOrder"))
            new["rows"] = self.rows(q)
        elif kind == "MC" and selector in ("MACOL", "MAVR"):
            new["kind"] = "multi"
            new["options"] = self.options(q, tag, q["Choices"], q.get("ChoiceOrder"))
            new["name"] = self.name()
        elif kind == "MC":
            new["kind"] = "single"
            new["options"] = self.options(q, tag, q["Choices"], q.get("ChoiceOrder"))
            new["name"] = self.name()
        elif kind == "TE":
            new["kind"] = "text"
            new["long"] = selector == "ML"
            new["name"] = self.name()
        elif kind in ("Slider", "CS"):
            setup = q["Configuration"]
            new["kind"] = "slider" if kind == "Slider" else "sum"
            new["min"], new["max"] = int(setup["CSSliderMin"]), int(setup["CSSliderMax"])
            marks = q.get("Labels") or {}
            new["marks"] = [plain(v["Display"]) for _, v in ordered(marks, None) if "Click to write" not in v["Display"]]
            new["rows"] = self.rows(q)
            if kind == "CS":
                new["total"] = 100
        elif kind == "HeatMap":
            new["kind"] = "colorgrid"
            new["name"] = self.name()
        elif kind == "HotSpot":
            new["kind"] = "faces"
            new["name"] = self.name()
            new["options"] = [{"code": i, "label": plain(c["Display"]), "_key": k, "_old": k}
                              for i, (k, c) in enumerate(ordered(q["Choices"], q.get("ChoiceOrder")))]
        else:
            raise ValueError(f"Unknown question type {kind}/{selector} in {self.block}")
        if (self.block, tag) in fix.IMAGES:
            new["image"] = fix.IMAGES[(self.block, tag)]
        self.default(q, new)
        self.logic(q, tag, new)
        self.by_tag[tag] = self.by_qid[qid] = new
        return new

    def rows(self, q):
        """The items of a grid. Each becomes one column of the results."""
        out = []
        for key, item in ordered(q["Choices"], q.get("ChoiceOrder")):
            row = {"name": self.name(), "text": self.label(item["Display"], rich=True), "_key": key}
            if str(item.get("TextEntry")).lower() == "true":
                row["text_entry"] = True
            out.append(row)
        return out

    def default(self, q, new):
        """The Creative Achievement sections start with every row on No."""
        if new["kind"] == "matrix" and isinstance(q.get("DefaultChoices"), dict):
            new["default"] = next((o["code"] for o in new["options"] if o["_key"] == "1"), None)

    def logic(self, q, tag, new):
        """When a question is shown. All rules must be true."""
        rules = []
        for c in conditions(q.get("DisplayLogic") or q.get("InPageDisplayLogic")):
            source = re.search(r"QID\d+", c["LeftOperand"])[0]
            earlier = self.by_qid[source]
            path = c["LeftOperand"].split("/")[3:]   # what follows q://QIDn
            if "SelectedChoicesCount" in c["LeftOperand"]:
                rules.append({"any": earlier["name"]})
                continue
            if earlier["kind"] == "matrix":
                name = next(r["name"] for r in earlier["rows"] if r["_key"] == path[1])
                key = path[2]
            else:
                name, key = earlier["name"], path[1]
            code = next(o["code"] for o in earlier["options"] if o["_key"] == key)
            rules.append({"name": name, "is" if c["Operator"] == "Selected" else "is_not": code})
        if (self.block, tag) in fix.SHOW_IF:
            earlier, code = fix.SHOW_IF[(self.block, tag)]
            rules.append({"name": self.by_tag[earlier]["name"], "is": code})
        if rules:
            new["show_if"] = rules
        if (self.block, tag) in fix.ROWS_FROM:
            source = self.by_tag[fix.ROWS_FROM[(self.block, tag)]]
            for row, option in zip(new["rows"], source["options"]):
                row["show_if"] = [{"name": f"{source['name']}_{option['code']}", "is": 1}]


def strip_private(value):
    """Remove the working notes (keys that begin with _)."""
    if isinstance(value, dict):
        return {k: strip_private(v) for k, v in value.items() if not k.startswith("_")}
    return [strip_private(v) for v in value] if isinstance(value, list) else value


# ------------------------------------------------------------ the intake form
def intake(questions, flow):
    """Areas in order, and for each block code the checklist answer behind it."""
    chosen = {}
    for step in flow:
        if step["Type"] != "Branch":
            continue
        operand = conditions(step["BranchLogic"])[0]["LeftOperand"]
        qid, choice = re.match(r"q://(QID\d+)/SelectableChoice/(\d+)", operand).groups()
        for field in step["Flow"][0]["EmbeddedData"]:
            if field["Field"].startswith("Use_B") and field.get("Value") == "1":
                chosen[field["Field"][4:]] = (qid, choice)
    domains = [(k, plain(c["Display"])) for k, c in ordered(questions["QID11"]["Choices"], questions["QID11"]["ChoiceOrder"])]
    # Which checklist belongs to which area.
    lists = {"3": "QID16", "6": "QID17", "7": "QID18", "2": "QID28", "8": "QID19", "9": "QID20", "10": "QID21",
             "12": "QID22", "13": "QID23", "14": "QID25", "15": "QID26", "18": "QID29", "19": "QID30",
             "20": "QID31", "21": "QID32", "24": "QID33"}
    return chosen, domains, lists


def describe(display):
    """Split 'Name (ABC) : What it measures.' into its three parts."""
    text = plain(display)
    match = re.match(r"^(.{3,110}?)\s*(?:\d+ questions)?\s*:\s*(.+)$", text)
    name, about = (match[1], match[2]) if match else (text, "")
    if not match and " tool is a " in text:
        name, about = text.split(" tool is ", 1)
        about = "This tool is " + about
    name = re.sub(r"\s+", " ", name).strip(" .:")
    short = re.findall(r"\(([^()]{2,14})\)", name)
    return name, about, re.sub(r"[^A-Za-z0-9]", "", short[-1]) if short else ""


def main(intake_file, master_file):
    iq, _, iflow = read(intake_file)
    mq, blocks, mflow = read(master_file)
    chosen, domains, lists = intake(iq, iflow)
    catalog, held, changes, used = [], {}, [], set()
    folder = ROOT / "data" / "instruments"
    for old in folder.glob("*.json"):
        old.unlink()

    for step in mflow:                       # master order is the order shown
        if step["Type"] != "Branch":
            continue
        code = conditions(step["BranchLogic"])[0]["LeftOperand"][4:]
        qid, choice = chosen[code]
        name, about, short = describe(iq[qid]["Choices"][choice]["Display"])
        short = fix.SHORT.get(code, short)
        if code == "B001":
            about = "Birth year, education, ethnicity, race, sex, household income, and ZIP code."
        if not short or short in used:
            sys.exit(f"{code} {name}: add a short name for it to SHORT in tools/corrections.py")
        used.add(short)
        maker = Converter(code, short, mq, changes)
        page = []
        for element in blocks[step["Flow"][0]["ID"]].get("BlockElements", []):
            if element["Type"] == "Question":
                question = maker.convert(element["QuestionID"])
                if question:
                    page.append(question)
        instrument = {"code": code, "short": short, "name": name, "questions": page}
        if code in fix.NOTICE:
            instrument["notice"] = fix.NOTICE[code]
        area = "1" if code == "B001" else next(a for a, q in lists.items() if q == qid)
        entry = {"code": code, "short": short, "name": name, "about": about, "area": area, "items": maker.item,
                 "held": code in fix.HELD}
        if entry["held"]:
            who, why, link = fix.HELD[code]
            entry["permission"] = {"who": who, "why": why, "link": link}
            held[code] = strip_private(instrument)
        else:
            (folder / f"{code}.json").write_text(json.dumps(strip_private(instrument), ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        catalog.append(entry)

    # The order of the checklists, as the intake form had them.
    place = {}
    for code, (qid, choice) in chosen.items():
        order = [str(k) for k in (iq[qid].get("ChoiceOrder") or iq[qid]["Choices"])]
        place[code] = order.index(choice)
    areas = [{"id": k, "name": n, "instruments": sorted([c["code"] for c in catalog if c["area"] == k], key=place.get)} for k, n in domains]
    data = {"defaults": ["B002", "B003", "B004"], "areas": areas, "instruments": catalog}
    (ROOT / "data" / "catalog.json").write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    (ROOT / "private").mkdir(exist_ok=True)
    (ROOT / "private" / "held-instruments.json").write_text(json.dumps(held, ensure_ascii=False, indent=1), encoding="utf-8")
    write_documents(catalog, changes)
    print(f"{len(catalog)} instruments: {len(catalog) - len(held)} public, {len(held)} held")


# --------------------------------------------------------------- documents
def write_documents(catalog, changes):
    names = {c["code"]: c["name"] for c in catalog}
    held = {c["code"] for c in catalog if c["held"]}
    rows, summary = [], []
    for block, short, tag, options, reason in changes:
        moved = [o for o in options if str(o["code"]) != o["_old"]]
        for o in options:
            # Held instruments: numbers only, without the wording.
            label = "(answer %d)" % (options.index(o) + 1) if block in held else o["label"]
            rows.append([block, short, tag, label, o["_old"], o["code"], "yes" if o in moved else "no"])
        line = (block, names[block], reason, " / ".join(o["_old"] for o in options), " / ".join(str(o["code"]) for o in options))
        if line not in summary:
            summary.append(line)
    with open(ROOT / "docs" / "CODING_CHANGES.csv", "w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow(["block", "short_name", "qualtrics_question", "answer", "qualtrics_code", "open_aims_code", "changed"])
        writer.writerows(rows)

    out = ["# Checks made while leaving Qualtrics", "",
           "This file is written by `tools/import_qualtrics.py` from `tools/corrections.py`. Edit that file, not this one.", "",
           "## Errors that affect data already collected", "",
           "These answers were saved with a wrong number in Qualtrics. **Past data for these instruments should be corrected before it is analyzed.** `CODING_CHANGES.csv` gives every old and new number.", "",
           "| Instrument | What was wrong |", "|---|---|"]
    out += [f"| {n} (`{b}`) | {r.replace('ERROR. ', '')} |" for b, n, r, _, _ in summary if r.startswith("ERROR")]
    out += ["", "**Some of these cannot be repaired from the exported numbers alone,** because two different answers were saved as the same number: GAD-7, the first BDI item, and the WHO ASSIST question about failing to do what was expected. Export those answers from Qualtrics again as choice text to see which answer was chosen.", "",
            "The WHO ASSIST numbers were checked against [the WHO form](https://iris.who.int/bitstream/handle/10665/44320/9789241599382_eng.pdf).", "",
            "## Every change of answer codes", "",
            "Codes are in the order the answers appear on screen.", "",
            "| Instrument | Qualtrics | Open AIMS | Reason |", "|---|---|---|---|"]
    out += [f"| {n} (`{b}`) | {o} | {w} | {r.replace('ERROR. ', '')} |" for b, n, r, o, w in summary]
    out += ["", "## Questions for the lab", "", "Each needs a decision. Unless it says otherwise, the item was left as it was.", ""]
    out += [f"- **{names[b]}** (`{b}`): {t}" for b, t in fix.QUESTIONS_FOR_THE_LAB]
    out += ["", "## Other differences from Qualtrics", "",
            "- **Every question can be skipped.** Qualtrics forced an answer to some. Open AIMS asks once whether to go back, then lets the person continue.",
            "- **CDC questionnaire:** notes for interviewers, such as \"Go to Q1 of Healthy Days\", are not shown. The questions about activity limits appear only after a Yes, as those notes instruct.",
            "- **WHO ASSIST:** follow-up questions list only the substances the person has used. Qualtrics listed all ten.",
            "- **Color Grid:** saved as a square, A1 to J10, and as a position. It can also be used from a keyboard.",
            "- **No scores are calculated.** The Qualtrics survey did not calculate any. The results file holds the number of each answer.", ""]
    (ROOT / "docs" / "CHECKS.md").write_text("\n".join(out), encoding="utf-8")

    out = ["# Permission to use each instrument", "",
           "This file is written by `tools/import_qualtrics.py` from `tools/corrections.py`. Edit that file, not this one.", "",
           "Open AIMS did not write these questionnaires. Each keeps its own owner and terms. **Whoever runs a study is responsible for having permission for every instrument in it.**", "",
           "## Held: wording is not on the website", "",
           "The intake form lists these but does not let anyone choose them unless study storage has been set up and the owner has recorded a permission there. See [STORAGE_SETUP.md](STORAGE_SETUP.md).", "",
           "| Instrument | Ask | Why |", "|---|---|---|"]
    out += [f"| {c['name']} (`{c['code']}`) | {c['permission']['who']} | {c['permission']['why']} [Terms]({c['permission']['link']}) |" for c in catalog if c["held"]]
    out += ["", "## Shown: terms checked", "", "| Instrument | Terms |", "|---|---|"]
    out += [f"| {names[b]} (`{b}`) | {t} [Terms]({l}) |" for b, (t, l) in fix.CHECKED.items()]
    out += ["", "## Shown: terms not individually confirmed", "",
            "These were already in the Qualtrics survey. Many are widely described as free for research, but **their terms were not each confirmed for this website.** Check before using one in a study. If an owner objects, add the instrument to `HELD` in `tools/corrections.py` and run the importer.", ""]
    out += [f"- {c['name']} (`{c['code']}`)" for c in catalog if not c["held"] and c["code"] not in fix.CHECKED and c["code"] not in ("B001",)]
    (ROOT / "docs" / "RIGHTS.md").write_text("\n".join(out) + "\n", encoding="utf-8")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(*sys.argv[1:])
