"""Every deliberate difference between the Qualtrics surveys and Open AIMS.

This is the one file to edit when an answer code, a label, a skip rule, or an
instrument's permission status changes. After an edit, run
tools/import_qualtrics.py again. It rebuilds the data files and the tables in
docs/ from what is written here.

Nothing here changes the meaning of an answer. It changes the NUMBER saved for
that answer when the number in Qualtrics was wrong or was only a leftover of
how the question was edited (for example 1, 2, 3, 6, 7 for a five-point scale).
docs/CODING_CHANGES.csv lists every old and new number, so data already
collected in Qualtrics can be converted.
"""

# --------------------------------------------------------------------------
# 1. Instruments whose wording is NOT put on the public website
# --------------------------------------------------------------------------
# Code -> (who to ask, why, where that is stated).
# To release one after permission arrives, delete its line and run the importer.
# HELD means the public files carry only its name and description. The wording
# goes in private/, which git ignores.
HELD = {
    "B012": ("IASP", "Reproducing the face drawings on a website needs permission.",
             "https://www.iasp-pain.org/resources/faces-pain-scale-revised/"),
    "B015": ("Mind Garden", "The publisher does not allow its instruments on the open web.",
             "https://www.mindgarden.com/content/23-faq"),
    "B018": ("EuroQol", "Registration is required. Noncommercial use can be free.",
             "https://euroqol.org/wp-content/uploads/2024/02/EQ-5D-User-License-Policy-10SEP2024.pdf"),
    "B026": ("Scott D. Miller", "The standard license does not allow electronic use.",
             "https://www.scottdmiller.com/downloadmeasures"),
    "B028": ("UC San Diego", "A signed agreement is required. It is free for nonprofit use.",
             "https://hoap.ucsd.edu/qwb-info/"),
    "B034": ("Paul Bartone", "The license does not allow posting on a public website.",
             "https://scholarworks.waldenu.edu/cgi/viewcontent.cgi?article=1391&context=dissertations"),
    "B035": ("HealthMeasures", "Distributing it to other investigators needs a written agreement.",
             "https://healthmeasures.net/implement/steps-to-license/"),
    "B037": ("Mind Garden", "The publisher does not allow its instruments on the open web.",
             "https://www.mindgarden.com/flow-scales/756-flow-license-to-administer.html"),
    "B044": ("University of Minnesota Press", "The publisher's permission is required.",
             "https://www.ocf.berkeley.edu/~jfkihlstrom/TAS.htm"),
    "B051": ("Youthinmind", "Electronic versions need permission.",
             "https://youthinmind.com/copyright/"),
    "B056": ("Pearson", "A paid license is required.",
             "https://www.pearsonassessments.com/footer/permissions---licensing.html"),
    "B060": ("Pearson", "A paid license is required.",
             "https://www.pearsonassessments.com/footer/permissions---licensing.html"),
    "B080": ("HealthMeasures", "Distributing it to other investigators needs a written agreement.",
             "https://healthmeasures.net/implement/steps-to-license/"),
    "B083": ("World Health Organization", "Permission is required.",
             "https://iris.who.int/bitstream/handle/10665/77932/WHO_HIS_HSI_Rev.2012.03_eng.pdf?sequence=1"),
    "B086": ("University of Warwick", "A license is required, and it may not be published on a website.",
             "https://warwick.ac.uk/services/innovations/wemwbs/faq/"),
    "B090": ("Immersyve", "The items are owned by Immersyve and are not freely available.",
             "https://game-evaluation.github.io/questionnaires/repository/pens.html"),
    "B109": ("The TAS-20 authors", "A license agreement and fee are required.",
             "https://doi.org/10.82568/phenx_toolkit/650901"),
    "B118": ("Patrick Carnes / IITAP", "It is copyrighted, and no open license was found.",
             "https://www.tacklit.com/assessments/sexual-addiction-screening-test-sast"),
    "B129": ("Mind Garden", "The publisher does not allow its instruments on the open web.",
             "https://www.mindgarden.com/content/23-faq"),
}

# Instruments whose terms WERE checked and which may be shown, with any
# condition. Everything in neither list is marked "not individually confirmed".
CHECKED = {
    "B021": ("Open access under the KIDSCREEN terms.", "https://www.kidscreen.org/english/terms-of-use/"),
    "B085": ("Free for noncommercial use after registering with the author.", "https://www.peggykern.org/questionnaires.html"),
    "B089": ("Free to use. The copyright line must be shown.", "https://link.springer.com/chapter/10.1007/978-3-031-48344-8_310"),
    "B113": ("Free for noncommercial use.", "https://www.baycrest.org/all-clinics-services/neuropsychology-and-cognitive-health/multifactorial-memory-questionnaire/"),
    "B114": ("Free for noncommercial use.", "https://www.baycrest.org/all-clinics-services/neuropsychology-and-cognitive-health/multifactorial-memory-questionnaire/"),
    "B115": ("Free for noncommercial use.", "https://www.baycrest.org/all-clinics-services/neuropsychology-and-cognitive-health/multifactorial-memory-questionnaire/"),
}

# A copyright line that must appear with the instrument.
NOTICE = {"B089": "Spiritual Well-Being Scale. Copyright Craig W. Ellison and Raymond F. Paloutzian."}

# --------------------------------------------------------------------------
# 2. Short names used in exported column names
# --------------------------------------------------------------------------
# The importer takes the short name in parentheses in the intake survey, such
# as "(GAD-7)" -> GAD7. These are the ones that have none, or that would clash.
SHORT = {
    "B001": "DEMO", "B002": "GRID", "B011": "CDCHRQOL", "B067": "RPWB",
    "B064": "IMI_IE", "B071": "WORTH", "B091": "IIM", "B092": "AFML",
    "B093": "AIMSABS", "B099": "CAGEAID", "B103": "ASSIST", "B107": "SONGHD",
    "B054": "SITAWE", "B131": "SVS", "B132": "HFM", "B066": "CASP19",
    "B010": "DASS21", "B124": "PCPTSD5", "B021": "KIDSCREEN52", "B016": "SCSR",
    "B018": "EQ5D", "B085": "PERMA", "B044": "TELLEGEN", "B109": "TAS20",
}

# --------------------------------------------------------------------------
# 3. Answer codes
# --------------------------------------------------------------------------
# (block, export tags or None for all of its questions) -> new codes, in the
# order the answers are shown, and the reason.
ORDER = "The Qualtrics numbers were a leftover of editing and did not follow the order of the scale."
CODES = [
    ("B007", ["GAD-7"], [0, 1, 2, 3],
     "ERROR. \"Nearly every day\" was saved as 2, the same as \"More than half the days\". It should be 3."),
    ("B006", ["Q2"], [1, 2, 3, 4, 5], ORDER),
    ("B018", ["Q465", "Q467", "Q464", "Q463"], [1, 2, 3, 4, 5], ORDER),
    ("B028", ["Q5", "Q6"], [1, 2, 3, 4],
     "Yesterday, 2 days ago, and 3 days ago were saved in a different order here than in the instrument's other questions."),
    ("B028", ["Q16"], [1, 2, 3, 4, 5], ORDER),
    ("B056", ["Q2"], [0, 1, 2, 3],
     "ERROR. On the first item, the lowest and highest answers both appear to be saved as 3. The lowest should be 0."),
    ("B056", ["Q%d" % n for n in range(3, 23)], [0, 1, 2, 3], "Codes now match the 0 to 3 printed in each answer."),
    ("B060", ["Q2"], [0, 1, 2, 3], "Codes now match the 0 to 3 of the instrument."),
    ("B082", ["Q2"], [1, 2, 3], ORDER),
    ("B088", ["Q2"], [1, 2, 3, 4, 5, 6, 7], ORDER + " Codes now match the printed numbers."),
    ("B097", ["Q3", "Q4", "Q5"], [0, 1, 2, 3, 4], "Codes now match the 0 to 4 stated in the instrument's instructions."),
    ("B097", ["Q6"], [0, 2, 4], "Codes now match the 0, 2, 4 stated in the instrument's instructions."),
    ("B103", ["Q2"], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], ORDER),
    ("B103", ["Q474"], [0, 4, 5, 6, 7],
     "ERROR. Monthly and weekly were listed in reverse, so monthly was saved as 6 and weekly as 5. The WHO form uses monthly 5 and weekly 6."),
    ("B103", ["Q476"], [0, 5, 6, 7, 8],
     "ERROR. Monthly and daily were both saved as 7. The WHO form uses monthly 6, weekly 7, daily 8."),
    ("B103", ["Q480"], [0, 3, 6],
     "ERROR. The two \"yes\" answers were reversed. The WHO form uses 3 for \"not in the past three months\" and 6 for \"within the past three months\"."),
    ("B103", ["Q478"], [1, 2], ORDER),
    ("B105", ["Q2"], [1, 2, 3, 4, 5], ORDER),
    ("B112", ["Q2"], [1, 2, 3, 4, 5, 6, 7], ORDER + " Codes now match the printed numbers."),
    ("B114", ["Q2"], [1, 2, 3, 4, 5], ORDER),
    ("B115", ["Q2"], [1, 2, 3, 4, 5], ORDER),
    ("B129", None, [0, 1, 2, 3, 4, 5, 6], "Codes now match the 0 to 6 printed in each answer."),
    ("B130", ["Q2"], [1, 2, 3, 4], ORDER + " Codes now match the printed numbers."),
    ("B131", ["Q2", "Q5"], [1, 2, 3, 4, 5, 6, 7], ORDER + " Codes now match the printed numbers."),
    ("B132", ["Q2"], list(range(11)), ORDER + " Codes now match the printed 0 to 10."),
    ("B094", ["Q3", "Q4", "Q5", "Q6", "Q7", "Q8", "Q9", "Q10", "Q11", "Q12"], [0, 1], "No is 0 and Yes is 1."),
    ("B024", ["Q2"], [1, 2, 3, 4, 5, 6], "The numbers saved are unchanged. The printed numbers (0, 1, 2, 3, 5, 6) skipped 4, so they were removed from the labels."),
]

# Answers whose ORDER on screen changes, by their Qualtrics choice numbers.
ANSWER_ORDER = {
    ("B103", "Q474"): ["8", "9", "4", "10", "5"],
    ("B103", "Q476"): ["8", "9", "4", "10", "5"],
}

# Answers removed, by their exact label.
# The Temple Presence Inventory had a stray answer, "8", between 1 and 2.
# Without it the scale is 1 to 7, and those numbers are saved as before.
DROP_ANSWERS = {("B045", "Q2"): ["8"]}

# --------------------------------------------------------------------------
# 4. Wording that was meant for the programmer, not the person answering
# --------------------------------------------------------------------------
# Applied to every label and question of the block: (pattern, replacement).
WORDING = {
    "B011": [(r"\s*\(Go to[^)]*\)", "")],
    "B024": [(r"\s+[0-6]$", "")],
}
# Questions removed because they are only such notes.
DROP = {("B011", "Q6"), ("B011", "Q8")}

# --------------------------------------------------------------------------
# 5. Skip rules added because the instrument states them
# --------------------------------------------------------------------------
# (block, tag) -> (tag of the earlier question, answer code that shows this one)
SHOW_IF = {("B011", t): ("Q9", 1) for t in ("Q10", "Q11", "Q12", "Q13")}
# WHO ASSIST: follow-up rows appear only for substances the person has used.
ROWS_FROM = {("B103", t): "Q2" for t in ("Q3", "Q475", "Q474", "Q476", "Q479", "Q480")}

# Pictures shown with a question. The description is for people who cannot see it.
IMAGES = {("B097", "Q2"): {
    "src": "images/standard-drinks.webp",
    "alt": "One standard drink is 12 ounces of beer or cooler at about 5% alcohol, 8 to 9 ounces of malt liquor "
           "at about 7%, 5 ounces of table wine at about 12%, or 1.5 ounces of 80-proof spirits at about 40%. "
           "A 750 mL bottle of wine is 5 standard drinks. A mixed drink can be 1 to 3 or more. A fifth of spirits is 17."}}

# --------------------------------------------------------------------------
# 6. Left exactly as they were, and in need of a decision
# --------------------------------------------------------------------------
QUESTIONS_FOR_THE_LAB = [
    ("B076", "Networked Minds asks one list of 28 items and then asks much the same items again in five parts, 57 in all. Should the first list be removed?"),
    ("B045", "The Temple Presence Inventory had a stray answer labeled 8 between 1 and 2. It was removed, which leaves 1 to 7. In past data, an answer of 8 has no clear meaning. Please confirm how to treat it."),
    ("B018", "The intake form calls this the EQ-VAS, a single 0 to 100 rating, but the block holds the five EQ-5D questions and no such rating."),
    ("B129", "Maslach Section A lists \"I feel I work too hard at my job\" twice."),
    ("B027", "The Perceived Well-Being Scale has 14 items. The intake form says 18."),
    ("B028", "The Quality of Well-Being Scale has 81 items. The intake form says 71."),
    ("B132", "The Harvard Flourishing Measure has 12 items. The intake form says 10."),
    ("B131", "The Subjective Vitality Scale shows both versions, 14 items. The intake form says 7."),
    ("B038", "The last three Flow Short Scale questions used sliders that listed the number 5 twice. Open AIMS uses 1 to 9."),
    ("B099", "CAGE, MAST, and DUST save Yes as 1 and No as 2. The GDS saves True as 1 and False as 2. Some GDS and MAST items score the opposite way. Add scoring only after checking the direction of each item."),
    ("B102", "The Fagerström heading says it was modified to include vaping, but its questions mention only cigarettes."),
    ("B085", "The PERMA instructions say \"at work\", which is the workplace version. Was the general version meant?"),
]
