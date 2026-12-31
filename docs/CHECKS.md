# Checks made while leaving Qualtrics

This file is written by `tools/import_qualtrics.py` from `tools/corrections.py`. Edit that file, not this one.

## Errors that affect data already collected

These answers were saved with a wrong number in Qualtrics. **Past data for these instruments should be corrected before it is analyzed.** `CODING_CHANGES.csv` gives every old and new number.

| Instrument | What was wrong |
|---|---|
| Generalized Anxiety Disorder-7 (GAD-7) (`B007`) | "Nearly every day" was saved as 2, the same as "More than half the days". It should be 3. |
| Beck Depression Inventory (BDI) (`B056`) | On the first item, the lowest and highest answers both appear to be saved as 3. The lowest should be 0. |
| Alcohol, Smoking and Substance Involvement Screening Test (WHO ASSIST) (`B103`) | Monthly and weekly were listed in reverse, so monthly was saved as 6 and weekly as 5. The WHO form uses monthly 5 and weekly 6. |
| Alcohol, Smoking and Substance Involvement Screening Test (WHO ASSIST) (`B103`) | Monthly and daily were both saved as 7. The WHO form uses monthly 6, weekly 7, daily 8. |
| Alcohol, Smoking and Substance Involvement Screening Test (WHO ASSIST) (`B103`) | The two "yes" answers were reversed. The WHO form uses 3 for "not in the past three months" and 6 for "within the past three months". |

**Some of these cannot be repaired from the exported numbers alone,** because two different answers were saved as the same number: GAD-7, the first BDI item, and the WHO ASSIST question about failing to do what was expected. Export those answers from Qualtrics again as choice text to see which answer was chosen.

The WHO ASSIST numbers were checked against [the WHO form](https://iris.who.int/bitstream/handle/10665/44320/9789241599382_eng.pdf).

## Every change of answer codes

Codes are in the order the answers appear on screen.

| Instrument | Qualtrics | Open AIMS | Reason |
|---|---|---|---|
| Music Engagement Questionnaire (MusEQ) (`B006`) | 1 / 2 / 6 / 7 / 3 | 1 / 2 / 3 / 4 / 5 | The Qualtrics numbers were a leftover of editing and did not follow the order of the scale. |
| Generalized Anxiety Disorder-7 (GAD-7) (`B007`) | 0 / 1 / 2 / 2 | 0 / 1 / 2 / 3 | "Nearly every day" was saved as 2, the same as "More than half the days". It should be 3. |
| EuroQol Health Status Visual Analogue Scale (EQ-VAS) (`B018`) | 1 / 6 / 7 / 8 / 9 | 1 / 2 / 3 / 4 / 5 | The Qualtrics numbers were a leftover of editing and did not follow the order of the scale. |
| Multidimensional Students Life Satisfaction Scale (MSLSS) (`B024`) | 1 / 2 / 3 / 4 / 5 / 6 | 1 / 2 / 3 / 4 / 5 / 6 | The numbers saved are unchanged. The printed numbers (0, 1, 2, 3, 5, 6) skipped 4, so they were removed from the labels. |
| Quality of Well-Being Scale, Self-Administered Version (QWB-SA) (`B028`) | 1 / 3 / 4 / 2 | 1 / 2 / 3 / 4 | Yesterday, 2 days ago, and 3 days ago were saved in a different order here than in the instrument's other questions. |
| Quality of Well-Being Scale, Self-Administered Version (QWB-SA) (`B028`) | 8 / 11 / 12 / 13 / 14 | 1 / 2 / 3 / 4 / 5 | The Qualtrics numbers were a leftover of editing and did not follow the order of the scale. |
| Beck Depression Inventory (BDI) (`B056`) | 3 / 1 / 2 / 3 | 0 / 1 / 2 / 3 | On the first item, the lowest and highest answers both appear to be saved as 3. The lowest should be 0. |
| Beck Depression Inventory (BDI) (`B056`) | 1 / 4 / 5 / 6 | 0 / 1 / 2 / 3 | Codes now match the 0 to 3 printed in each answer. |
| Beck Depression Inventory (BDI) (`B056`) | 4 / 5 / 6 / 7 | 0 / 1 / 2 / 3 | Codes now match the 0 to 3 printed in each answer. |
| Beck Anxiety Inventory (BAI) (`B060`) | 1 / 2 / 6 / 7 | 0 / 1 / 2 / 3 | Codes now match the 0 to 3 of the instrument. |
| Neutral Objects Satisfaction Questions. (NOSQ) (`B082`) | 1 / 2 / 4 | 1 / 2 / 3 | The Qualtrics numbers were a leftover of editing and did not follow the order of the scale. |
| Meaning in Life Questionnaire (MLQ) (`B088`) | 1 / 6 / 2 / 3 / 4 / 5 / 7 | 1 / 2 / 3 / 4 / 5 / 6 / 7 | The Qualtrics numbers were a leftover of editing and did not follow the order of the scale. Codes now match the printed numbers. |
| Creative Achievement Questionnaire (CAQ) (`B094`) | 1 / 4 | 0 / 1 | No is 0 and Yes is 1. |
| Alcohol Use Disorders Identification Test (AUDIT) (`B097`) | 1 / 2 / 3 / 4 / 5 | 0 / 1 / 2 / 3 / 4 | Codes now match the 0 to 4 stated in the instrument's instructions. |
| Alcohol Use Disorders Identification Test (AUDIT) (`B097`) | 1 / 3 / 4 / 5 / 6 | 0 / 1 / 2 / 3 / 4 | Codes now match the 0 to 4 stated in the instrument's instructions. |
| Alcohol Use Disorders Identification Test (AUDIT) (`B097`) | 1 / 2 / 3 | 0 / 2 / 4 | Codes now match the 0, 2, 4 stated in the instrument's instructions. |
| Alcohol, Smoking and Substance Involvement Screening Test (WHO ASSIST) (`B103`) | 3 / 23 / 24 / 25 / 26 / 27 / 28 / 29 / 30 / 22 | 1 / 2 / 3 / 4 / 5 / 6 / 7 / 8 / 9 / 10 | The Qualtrics numbers were a leftover of editing and did not follow the order of the scale. |
| Alcohol, Smoking and Substance Involvement Screening Test (WHO ASSIST) (`B103`) | 0 / 4 / 6 / 5 / 7 | 0 / 4 / 5 / 6 / 7 | Monthly and weekly were listed in reverse, so monthly was saved as 6 and weekly as 5. The WHO form uses monthly 5 and weekly 6. |
| Alcohol, Smoking and Substance Involvement Screening Test (WHO ASSIST) (`B103`) | 0 / 5 / 7 / 6 / 7 | 0 / 5 / 6 / 7 / 8 | Monthly and daily were both saved as 7. The WHO form uses monthly 6, weekly 7, daily 8. |
| Alcohol, Smoking and Substance Involvement Screening Test (WHO ASSIST) (`B103`) | 0 / 6 / 3 | 0 / 3 / 6 | The two "yes" answers were reversed. The WHO form uses 3 for "not in the past three months" and 6 for "within the past three months". |
| Alcohol, Smoking and Substance Involvement Screening Test (WHO ASSIST) (`B103`) | 1 / 14 | 1 / 2 | The Qualtrics numbers were a leftover of editing and did not follow the order of the scale. |
| Perceived Motivational Climate in Sport Questionnaire-2 (PMCSQ-2) (`B105`) | 1 / 2 / 3 / 6 / 7 | 1 / 2 / 3 / 4 / 5 | The Qualtrics numbers were a leftover of editing and did not follow the order of the scale. |
| Memory Functioning Questionnaire (MFQ) (`B112`) | 2 / 3 / 4 / 5 / 6 / 7 / 8 | 1 / 2 / 3 / 4 / 5 / 6 / 7 | The Qualtrics numbers were a leftover of editing and did not follow the order of the scale. Codes now match the printed numbers. |
| Multifactorial Memory Questionnaire-Ability Scale (MMQ-A) (`B114`) | 3 / 5 / 8 / 9 / 10 | 1 / 2 / 3 / 4 / 5 | The Qualtrics numbers were a leftover of editing and did not follow the order of the scale. |
| Multifactorial Memory Questionnaire -Strategies Subscale (MMQ-Str) (`B115`) | 3 / 5 / 8 / 9 / 10 | 1 / 2 / 3 / 4 / 5 | The Qualtrics numbers were a leftover of editing and did not follow the order of the scale. |
| Maslach Burnout Inventory–22 Item Version (MBI) (`B129`) | 1 / 8 / 2 / 3 / 4 / 5 / 9 | 0 / 1 / 2 / 3 / 4 / 5 / 6 | Codes now match the 0 to 6 printed in each answer. |
| Brief Mood Introspection Scale– 16 Item Version (BMIS) (`B130`) | 1 / 8 / 2 / 3 | 1 / 2 / 3 / 4 | The Qualtrics numbers were a leftover of editing and did not follow the order of the scale. Codes now match the printed numbers. |
| Subjective Vitality Scale (Trait and State versions) (`B131`) | 1 / 8 / 2 / 3 / 4 / 5 / 9 | 1 / 2 / 3 / 4 / 5 / 6 / 7 | The Qualtrics numbers were a leftover of editing and did not follow the order of the scale. Codes now match the printed numbers. |
| Harvard Flourishing Measure (`B132`) | 1 / 8 / 2 / 3 / 9 / 10 / 11 / 12 / 13 / 14 / 15 | 0 / 1 / 2 / 3 / 4 / 5 / 6 / 7 / 8 / 9 / 10 | The Qualtrics numbers were a leftover of editing and did not follow the order of the scale. Codes now match the printed 0 to 10. |

## Questions for the lab

Each needs a decision. Unless it says otherwise, the item was left as it was.

- **Networked Minds Social Presence Measure (NMSPM)** (`B076`): Networked Minds asks one list of 28 items and then asks much the same items again in five parts, 57 in all. Should the first list be removed?
- **Temple Presence Inventory (TPI)** (`B045`): The Temple Presence Inventory had a stray answer labeled 8 between 1 and 2. It was removed, which leaves 1 to 7. In past data, an answer of 8 has no clear meaning. Please confirm how to treat it.
- **EuroQol Health Status Visual Analogue Scale (EQ-VAS)** (`B018`): The intake form calls this the EQ-VAS, a single 0 to 100 rating, but the block holds the five EQ-5D questions and no such rating.
- **Maslach Burnout Inventory–22 Item Version (MBI)** (`B129`): Maslach Section A lists "I feel I work too hard at my job" twice.
- **Perceived Well-Being Scale (PWB)** (`B027`): The Perceived Well-Being Scale has 14 items. The intake form says 18.
- **Quality of Well-Being Scale, Self-Administered Version (QWB-SA)** (`B028`): The Quality of Well-Being Scale has 81 items. The intake form says 71.
- **Harvard Flourishing Measure** (`B132`): The Harvard Flourishing Measure has 12 items. The intake form says 10.
- **Subjective Vitality Scale (Trait and State versions)** (`B131`): The Subjective Vitality Scale shows both versions, 14 items. The intake form says 7.
- **Flow Short Scale (FShS)** (`B038`): The last three Flow Short Scale questions used sliders that listed the number 5 twice. Open AIMS uses 1 to 9.
- **CAGE-AID** (`B099`): CAGE, MAST, and DUST save Yes as 1 and No as 2. The GDS saves True as 1 and False as 2. Some GDS and MAST items score the opposite way. `js/scoring-keys.js` handles this.
- **Fagerström Test for Nicotine Dependence (FTND)** (`B102`): The Fagerström heading says it was modified to include vaping, but its questions mention only cigarettes.
- **The PERMA Profiler** (`B085`): The PERMA instructions say "at work", which is the workplace version. Was the general version meant?

## Other differences from Qualtrics

- **Every question can be skipped.** Qualtrics forced an answer to some. Open AIMS asks once whether to go back, then lets the person continue.
- **CDC questionnaire:** notes for interviewers, such as "Go to Q1 of Healthy Days", are not shown. The questions about activity limits appear only after a Yes, as those notes instruct.
- **WHO ASSIST:** follow-up questions list only the substances the person has used. Qualtrics listed all ten.
- **Color Grid:** saved as a square, A1 to J10, and as a position. It can also be used from a keyboard.
- **Scores are shown at the end of the survey and added on the Results page.** The Qualtrics survey did not calculate any. Saved answers stay as they are. See [SCORING.md](SCORING.md).
