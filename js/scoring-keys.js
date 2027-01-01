/* ==========================================================================
   Open AIMS scoring keys: how each questionnaire is scored
   ==========================================================================
   This file holds facts only. js/scoring.js does the arithmetic,
   tests/scoring.test.mjs checks both, and tools/write_scoring_doc.mjs turns
   this file into docs/SCORING.md. After any change here, run:

     node tools/write_scoring_doc.mjs && npm test

   The answers saved by a survey are never changed. Some questionnaires were
   saved with different numbers than their authors use (the PCL-5 is saved as
   1 to 5 but scored as 0 to 4). The conversion is made here, for the score only.

   Each key has:
     codes     lowest and highest number that can be saved for an item
     shift     added to every answer, so that 1 to 5 becomes 0 to 4 (shift -1)
     reverse   items turned around first, so the lowest answer counts as highest
     points    used in place of the three above when each item has its own points:
               { item: { saved number: points } }
     scales    the scores to make:
                 id      ending of the column name: PHQ9 + total = PHQ9_total
                 items   item numbers, as in the column names
                 method  "sum" or "mean"
                 times   multiplies the result (WHO-5 is multiplied by 4)
                 atLeast share of items that must be answered. Without it, all must be.
                 range   lowest and highest possible score. The tests confirm it.
                 high    what a higher score means
                 bands   [lowest score, label], in order. Published cutoffs only.
     special   name of a rule in js/scoring.js, for scores that are not a plain
               sum or mean
     source    where the rule was published
     note      what to know before using the score
   ========================================================================== */

// Item numbers from a to b.
const to = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
// The same points for several items.
const same = (items, points) => Object.fromEntries(items.map((item) => [item, points]));

// Substances of the WHO ASSIST, in the order of its questions.
export const ASSIST_SUBSTANCES = ["tobacco", "alcohol", "cannabis", "cocaine", "amphetamines", "inhalants", "sedatives", "hallucinogens", "opioids", "other"];

export const KEYS = {
  /* ---- Social connection ---- */
  // Item 3 (loneliness) runs opposite to items 1 and 2, so it is turned around.
  B004: { short: "SCSS", codes: [1, 5], reverse: [3],
    source: "https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0307107",
    note: "The sum is a choice made by the Open AIMS lab. The authors treat the three questions as separate risks and publish no total, so there are no published levels. Item 3, about loneliness, is turned around before adding.",
    scales: [{ id: "total", label: "Social connectedness", items: to(1, 3), method: "sum", range: [3, 15], high: "more socially connected" }] },

  /* ---- Mood, anxiety, and trauma ---- */
  B007: { short: "GAD7", codes: [0, 3],
    source: "https://www.phqscreeners.com/images/sites/g/files/g10016261/f/201412/instructions.pdf",
    note: "Item 8, about difficulty, is not part of the score.",
    scales: [{ id: "total", label: "Anxiety symptoms", items: to(1, 7), method: "sum", range: [0, 21], high: "more anxiety", bands: [[0, "Minimal"], [5, "Mild"], [10, "Moderate"], [15, "Severe"]] }] },

  B008: { short: "CESD", codes: [0, 3], reverse: [4, 8, 12, 16],
    source: "https://heal.nih.gov/files/CDEs/2024-03/cesd-crf.docx",
    note: "The cutoff of 16 is the one [most often used](https://diabetesjournals.org/care/article/28/6/1339/27676/Depression-and-All-Cause-and-Coronary-Heart).",
    scales: [{ id: "total", label: "Depressive symptoms", items: to(1, 20), method: "sum", range: [0, 60], high: "more depressive symptoms", bands: [[0, "Below 16"], [16, "16 or higher"]] }] },

  B013: { short: "PHQ9", codes: [0, 3],
    source: "https://www.phqscreeners.com/images/sites/g/files/g10016261/f/201412/instructions.pdf",
    note: "Item 10, about difficulty, is not part of the score. Always look at item 9 (thoughts of death or self-harm) on its own, whatever the total is.",
    scales: [{ id: "total", label: "Depressive symptoms", items: to(1, 9), method: "sum", range: [0, 27], high: "more depressive symptoms", bands: [[0, "Minimal"], [5, "Mild"], [10, "Moderate"], [15, "Moderately severe"], [20, "Severe"]] }] },

  // Saved as True 1, False 2. For five items, False is the answer that counts.
  B121: { short: "GDS", points: { ...same([2, 3, 4, 6, 8, 9, 10, 12, 14, 15], { 1: 1, 2: 0 }), ...same([1, 5, 7, 11, 13], { 1: 0, 2: 1 }) },
    source: "https://www.msdmanuals.com/professional/multimedia/table/geriatric-depression-scale-short-form",
    scales: [{ id: "total", label: "Depressive symptoms", items: to(1, 15), method: "sum", range: [0, 15], high: "more depressive symptoms", bands: [[0, "5 or lower"], [6, "Above 5"]] }] },

  B123: { short: "SHUTD", codes: [1, 4], shift: -1,
    source: "https://www.tandfonline.com/doi/full/10.3402/ejpt.v6.25652",
    note: "The original is an interview. Here people answer it on their own.",
    scales: [{ id: "total", label: "Shutdown dissociation", items: to(1, 13), method: "sum", range: [0, 39], high: "more dissociation" }] },

  B124: { short: "PCPTSD5", special: "pcptsd5",
    source: "https://www.ptsd.va.gov/professional/assessment/screens/pc-ptsd.asp",
    note: "People who answer No to item 1 score 0. The cutoff of 4 missed many women in the study that set it, so consider a lower one.",
    scales: [{ id: "total", label: "PTSD screen", how: "Number of Yes answers to items 2 to 6", range: [0, 5], high: "more PTSD symptoms", bands: [[0, "Below 4"], [4, "4 or higher"]] }] },

  // Saved as 1 to 11 for 0% to 100%.
  B126: { short: "DESII", codes: [1, 11], shift: -1,
    source: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5980986/",
    scales: [{ id: "mean", label: "Dissociative experiences, percent", items: to(1, 28), method: "mean", times: 10, range: [0, 100], high: "more dissociation" }] },

  B128: { short: "PCL5", codes: [1, 5], shift: -1,
    source: "https://www.ptsd.va.gov/professional/assessment/documents/using-PCL5.pdf",
    note: "A total of 31 to 33 is the suggested cutoff range. The best cutoff depends on who is being studied.",
    scales: [
      { id: "total", label: "PTSD symptoms", items: to(1, 20), method: "sum", range: [0, 80], high: "more PTSD symptoms", bands: [[0, "Below 31"], [31, "31 to 33"], [34, "Above 33"]] },
      { id: "intrusion", label: "Criterion B, intrusion", items: to(1, 5), method: "sum", range: [0, 20], high: "more symptoms" },
      { id: "avoidance", label: "Criterion C, avoidance", items: [6, 7], method: "sum", range: [0, 8], high: "more symptoms" },
      { id: "mood", label: "Criterion D, thoughts and mood", items: to(8, 14), method: "sum", range: [0, 28], high: "more symptoms" },
      { id: "arousal", label: "Criterion E, arousal", items: to(15, 20), method: "sum", range: [0, 24], high: "more symptoms" }] },

  B050: { short: "PANASC", codes: [1, 5],
    source: "https://www.phenxtoolkit.org/protocols/view/180502",
    note: "Alert, fearless, and daring are asked but are not on the scoring sheet, so they are not counted.",
    scales: [
      { id: "positive", label: "Positive affect", items: [1, 5, 8, 9, 12, 14, 17, 18, 19, 21, 26, 30], method: "sum", range: [12, 60], high: "more positive feelings" },
      { id: "negative", label: "Negative affect", items: [2, 3, 6, 7, 10, 11, 13, 15, 16, 20, 22, 23, 25, 27, 29], method: "sum", range: [15, 75], high: "more negative feelings" }] },

  // Item order: 1 lively, 2 happy, 3 sad, 4 tired, 5 caring, 6 content, 7 gloomy,
  // 8 jittery, 9 drowsy, 10 grouchy, 11 peppy, 12 nervous, 13 calm, 14 loving,
  // 15 fed up, 16 active. The scales reverse different items, so each has its own list.
  B130: { short: "BMIS", codes: [1, 4],
    source: "https://scholars.unh.edu/cgi/viewcontent.cgi?article=1012&context=personality_lab",
    note: "Uses reverse scoring, which the author now recommends. The older method subtracts, so its numbers differ.",
    scales: [
      { id: "pleasant", label: "Pleasant to unpleasant", items: to(1, 16), reverse: [3, 4, 7, 8, 9, 10, 12, 15], method: "sum", range: [16, 64], high: "more pleasant mood" },
      { id: "arousal", label: "Arousal to calm", items: [1, 3, 4, 5, 7, 8, 11, 12, 13, 14, 15, 16], reverse: [4, 13], method: "sum", range: [12, 48], high: "more aroused mood" },
      { id: "positive", label: "Positive to tired", items: [1, 4, 5, 9, 11, 14, 16], reverse: [4, 9], method: "sum", range: [7, 28], high: "more positive and energetic mood" },
      { id: "negative", label: "Negative to relaxed", items: [3, 7, 8, 12, 13, 15], reverse: [13], method: "sum", range: [6, 24], high: "more negative mood" }] },

  /* ---- Alcohol, drugs, tobacco, and shopping ---- */
  B097: { short: "AUDIT", codes: [0, 4],
    source: "https://iris.who.int/bitstream/handle/10665/67205/WHO_MSD_MSB_01.6a-eng.pdf",
    note: "The four zones are from the [WHO intervention manual](https://iris.who.int/bitstream/handle/10665/67210/WHO?sequence=1), which says cutoffs can differ by country. The score is empty if someone who never drinks skips items 2 to 8.",
    scales: [{ id: "total", label: "Alcohol use", items: to(1, 10), method: "sum", range: [0, 40], high: "more risk", bands: [[0, "Zone I"], [8, "Zone II"], [16, "Zone III"], [20, "Zone IV"]] }] },

  B098: { short: "DAST10", codes: [0, 1], reverse: [3],
    source: "https://cde.nida.nih.gov/system/files/DrugAbuseScreeningTest_2014Mar24.pdf",
    note: "No to item 3 counts as a point. Someone who uses no drugs may answer No and score 1, so check item 1.",
    scales: [{ id: "total", label: "Drug use problems", items: to(1, 10), method: "sum", range: [0, 10], high: "more problems", bands: [[0, "None"], [1, "Low"], [3, "Moderate"], [6, "Substantial"], [9, "Severe"]] }] },

  // Saved as Yes 1, No 2.
  B099: { short: "CAGEAID", points: same(to(1, 4), { 1: 1, 2: 0 }),
    source: "https://amdg.wa.gov/files/AssessmentTools/10-cageover.pdf",
    scales: [{ id: "total", label: "Alcohol and drug screen", items: to(1, 4), method: "sum", range: [0, 4], high: "more risk", bands: [[0, "Negative screen"], [1, "Positive screen"]] }] },

  // Saved as Yes 1, No 2. No is the answer that counts for items 1, 4, 6, and 8.
  B100: { short: "MAST", points: {
      ...same([1, 4, 6, 8], { 1: 0, 2: 2 }), 7: { 1: 0, 2: 0 },
      ...same([3, 5, 10, 17], { 1: 1, 2: 0 }), ...same([2, 11, 12, 13, 14, 15, 16, 18, 22, 23, 24, 25], { 1: 2, 2: 0 }),
      ...same([9, 19, 20, 21], { 1: 5, 2: 0 }) },
    source: "https://www.jeffersoncountyny.gov/media/DWI/michigan_alcohol_screening_test.pdf",
    note: "The 25-item version, which weights items differently from the 24-item version. Item 7 is asked but has no points. Published cutoffs disagree, so none is applied. Someone who never drinks can score points by answering No to items 1, 4, 6, and 8.",
    scales: [{ id: "total", label: "Alcohol problems", items: to(1, 25), method: "sum", range: [0, 56], high: "more alcohol problems" }] },

  B102: { short: "FTND", codes: [0, 3],
    source: "https://cde.nida.nih.gov/instrument/d7c0b0f5-b865-e4de-e040-bb89ad43202b/module/f7cc1db9-2f13-70d5-e040-bb89ad4345a3/question/f7cc1db9-2f15-70d5-e040-bb89ad4345a3",
    note: "The Open AIMS form was changed to include vaping. The published levels were made for cigarettes.",
    scales: [{ id: "total", label: "Nicotine dependence", items: to(1, 6), method: "sum", range: [0, 10], high: "more dependence", bands: [[0, "Very low"], [3, "Low"], [5, "Medium"], [6, "High"], [8, "Very high"]] }] },

  B103: { short: "ASSIST", special: "assist",
    source: "https://integrationacademy.ahrq.gov/sites/default/files/2020-07/ASSIST.pdf",
    note: "One score for each substance. A substance the person never used scores 0. Item 62, about injection, is not scored but needs its own follow-up. If no substance is ticked, all scores are empty, because never using any looks the same as skipping the question. The levels are those of version 3.0.",
    scales: ASSIST_SUBSTANCES.map((id, i) => ({ id, label: `Risk from ${id === "other" ? "another drug" : id}`,
      how: i === 0 ? "Sum of items 2, 12, 22, 42, and 52. Item 32 is left out for tobacco" : `Sum of items ${[2, 12, 22, 32, 42].map((n) => n + i).join(", ")}, and ${52 + i}`,
      range: [0, i === 0 ? 31 : 39], high: "more risk",
      bands: id === "alcohol" ? [[0, "Low"], [11, "Moderate"], [27, "High"]] : [[0, "Low"], [4, "Moderate"], [27, "High"]] })) },

  B116: { short: "BSAS", codes: [1, 5], shift: -1,
    source: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4584995/",
    note: "Open AIMS asks all 28 trial items. The score uses only the seven that the authors kept.",
    scales: [{ id: "total", label: "Shopping addiction", items: [2, 6, 9, 15, 19, 23, 26], method: "sum", range: [0, 28], high: "more shopping addiction" }] },

  /* ---- Well-being and happiness ---- */
  B023: { short: "MHCSF", codes: [0, 5], special: "mhcsf",
    source: "https://peplab.web.unc.edu/wp-content/uploads/sites/18901/2018/11/MHC-SFoverview.pdf",
    scales: [
      { id: "total", label: "Well-being", items: to(1, 14), method: "sum", range: [0, 70], high: "more well-being" },
      { id: "emotional", label: "Emotional well-being", items: to(1, 3), method: "sum", range: [0, 15], high: "more well-being" },
      { id: "social", label: "Social well-being", items: to(4, 8), method: "sum", range: [0, 25], high: "more well-being" },
      { id: "psychological", label: "Psychological well-being", items: to(9, 14), method: "sum", range: [0, 30], high: "more well-being" },
      { id: "category", label: "Mental health category", how: "Flourishing: every day or almost every day on 1 or more of items 1 to 3 and 6 or more of items 4 to 14. Languishing: never or once or twice on as many. Moderate: all others", words: ["Flourishing", "Moderate", "Languishing"] }] },

  B024: { short: "MSLSS", codes: [1, 6], reverse: [10, 11, 13, 20, 21, 24, 26, 27, 28, 31],
    source: "https://docslib.org/doc/13714011/multidimensional-students-life-satisfaction-scale-introduction-and-rationale",
    scales: [
      ["family", "Family", to(1, 7)], ["friends", "Friends", to(8, 16)], ["school", "School", to(17, 24)], ["living", "Living environment", to(25, 33)], ["self", "Self", to(34, 40)], ["total", "Overall", to(1, 40)],
    ].map(([id, label, items]) => ({ id, label: label + " satisfaction", items, method: "mean", range: [1, 6], high: "more satisfaction" })) },

  B025: { short: "OHQ", codes: [1, 6], reverse: [1, 5, 6, 10, 13, 14, 19, 23, 24, 27, 28, 29],
    source: "https://pmc.ncbi.nlm.nih.gov/articles/PMC13885486/",
    scales: [{ id: "mean", label: "Happiness", items: to(1, 29), method: "mean", range: [1, 6], high: "more happiness" }] },

  B029: { short: "SWLS", codes: [1, 7],
    source: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4837918/",
    scales: [{ id: "total", label: "Life satisfaction", items: to(1, 5), method: "sum", range: [5, 35], high: "more satisfaction", bands: [[5, "Extremely dissatisfied"], [10, "Dissatisfied"], [15, "Slightly dissatisfied"], [20, "Neutral"], [21, "Slightly satisfied"], [26, "Satisfied"], [31, "Extremely satisfied"]] }] },

  B066: { short: "CASP19", codes: [1, 4], shift: -1, reverse: [1, 2, 4, 6, 8, 9],
    source: "https://pmc.ncbi.nlm.nih.gov/articles/instance/7719960/bin/mmc1.docx",
    scales: [
      { id: "total", label: "Quality of life", items: to(1, 19), method: "sum", range: [0, 57], high: "better quality of life" },
      { id: "control", label: "Control", items: to(1, 4), method: "sum", range: [0, 12], high: "more control" },
      { id: "autonomy", label: "Autonomy", items: to(5, 9), method: "sum", range: [0, 15], high: "more autonomy" },
      { id: "pleasure", label: "Pleasure", items: to(10, 14), method: "sum", range: [0, 15], high: "more pleasure" },
      { id: "selfrealization", label: "Self-realization", items: to(15, 19), method: "sum", range: [0, 15], high: "more self-realization" }] },

  B084: { short: "WHO5", codes: [0, 5],
    source: "https://cdn.who.int/media/docs/default-source/mental-health/who-5_english-original4da539d6ed4b49389e3afe47cda2326a.pdf?sfvrsn=ed43f352_11",
    scales: [{ id: "percent", label: "Well-being, percent", items: to(1, 5), method: "sum", times: 4, range: [0, 100], high: "more well-being", bands: [[0, "Below 50"], [50, "50 or higher"]] }] },

  // Items are mixed on the form. The letters are those of the authors' scoring page.
  B085: { short: "PERMA", codes: [0, 10],
    source: "https://www.peggykern.org/uploads/5/6/6/7/56678211/the_perma-profiler_101416.pdf",
    note: "Open AIMS shows the same end labels (Never to Always) for every item. The original changes them, so compare with published values carefully.",
    scales: [
      ["positive", "Positive emotion", [3, 13, 22]], ["engagement", "Engagement", [2, 10, 17]], ["relationships", "Relationships", [8, 19, 21]],
      ["meaning", "Meaning", [7, 9, 20]], ["accomplishment", "Accomplishment", [1, 5, 15]], ["health", "Physical health", [6, 12, 18]],
      ["negative", "Negative emotion", [4, 14, 16]], ["lonely", "Loneliness", [11]],
      ["overall", "Overall well-being", [1, 2, 3, 5, 7, 8, 9, 10, 13, 15, 17, 19, 20, 21, 22, 23]],
    ].map(([id, label, items]) => ({ id, label, items, method: "mean", range: [0, 10], high: "more " + label.toLowerCase() })) },

  // Items 11 and 12 are saved with 10 as Always. The original has 10 as "do not ever worry".
  B132: { short: "HFM", codes: [0, 10], reverse: [11, 12],
    source: "https://hfh.fas.harvard.edu/measuring-flourishing",
    note: "Open AIMS shows the same end labels for every item, and items 11 and 12 run opposite to the original. They are turned around here.",
    scales: [
      ["happiness", "Happiness and life satisfaction", [1, 2]], ["health", "Mental and physical health", [3, 4]], ["meaning", "Meaning and purpose", [5, 6]],
      ["character", "Character and virtue", [7, 8]], ["relationships", "Close social relationships", [9, 10]], ["stability", "Financial and material stability", [11, 12]],
      ["flourish", "Flourish index", to(1, 10)], ["secure", "Secure Flourish index", to(1, 12)],
    ].map(([id, label, items]) => ({ id, label, items, method: "mean", range: [0, 10], high: "more flourishing" })) },

  /* ---- Health and quality of life ---- */
  B011: { short: "CDCHRQOL", special: "hrqol",
    source: "https://archive.cdc.gov/www_cdc_gov/hrqol/methods_measures.htm",
    note: "Don't know and Refused count as unanswered. The other items are read one at a time and have no combined score.",
    scales: [
      { id: "unhealthy", label: "Unhealthy days in the past 30", how: "Days in item 2 plus days in item 3, up to 30", range: [0, 30], high: "more unhealthy days" },
      { id: "healthy", label: "Healthy days in the past 30", how: "30 minus unhealthy days", range: [0, 30], high: "more healthy days" }] },

  // Items 13 to 16: 1 becomes 0 and 5 becomes 100. Items 17 to 36: 1 becomes 100 and 5 becomes 0.
  B014: { short: "KDQOL", codes: [1, 5], shift: -1, reverse: to(17, 36),
    source: "https://cdn.clinicaltrials.gov/large-docs/85/NCT03493685/SAP_001.pdf",
    note: "Each score is the average of the items answered, as [the authors advise](https://www.rand.org/health/surveys/kdqol/faq.html). Open AIMS asks for at least half. Items 1 to 12 need the separate SF-12 method and its weights, so the physical and mental summary scores are not made.",
    scales: [["burden", "Burden of kidney disease", to(13, 16)], ["symptoms", "Symptoms and problems", to(17, 28)], ["effects", "Effects of kidney disease", to(29, 36)]]
      .map(([id, label, items]) => ({ id, label, items, method: "mean", times: 25, atLeast: 0.5, range: [0, 100], high: "better quality of life" })) },

  /* ---- Self, meaning, and relationships ---- */
  // Saved with Strongly agree as 1. Items 1, 3, 4, 7, and 10 are the positive
  // ones on this form. The source lists the items in another order.
  B069: { short: "RSE", codes: [1, 4], shift: -1, reverse: [1, 3, 4, 7, 10],
    source: "https://socy.umd.edu/about-us/using-rosenberg-self-esteem-scale",
    note: "Scored 0 to 30. Some papers score 10 to 40. Add 10 to compare.",
    scales: [{ id: "total", label: "Self-esteem", items: to(1, 10), method: "sum", range: [0, 30], high: "more self-esteem" }] },

  B074: { short: "MAAS", codes: [1, 6],
    source: "https://journals.plos.org/plosone/article/file?id=10.1371/journal.pone.0310272&type=printable",
    scales: [{ id: "mean", label: "Mindful attention", items: to(1, 15), method: "mean", range: [1, 6], high: "more mindfulness" }] },

  B075: { short: "CSES", codes: [1, 7], reverse: [2, 4, 5, 7, 10, 12, 13, 15],
    source: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7843916/",
    scales: [["membership", "Membership", [1, 5, 9, 13]], ["private", "Private", [2, 6, 10, 14]], ["public", "Public", [3, 7, 11, 15]], ["identity", "Importance to identity", [4, 8, 12, 16]]]
      .map(([id, label, items]) => ({ id, label: label + " collective self-esteem", items, method: "mean", range: [1, 7], high: "more self-esteem from groups" })) },

  B077: { short: "IRI", codes: [0, 4], reverse: [3, 4, 7, 12, 13, 14, 15, 18, 19],
    source: "https://www.ucdenver.edu/docs/librariesprovider54/wellbeing-documents/interpersonalreactivityindex.pdf",
    note: "The four scores are kept apart. There is no total.",
    scales: [["perspective", "Perspective taking", [3, 8, 11, 15, 21, 25, 28]], ["fantasy", "Fantasy", [1, 5, 7, 12, 16, 23, 26]], ["concern", "Empathic concern", [2, 4, 9, 14, 18, 20, 22]], ["distress", "Personal distress", [6, 10, 13, 17, 19, 24, 27]]]
      .map(([id, label, items]) => ({ id, label, items, method: "sum", range: [0, 28], high: "more " + label.toLowerCase() })) },

  B087: { short: "GQ6", codes: [1, 7], reverse: [3, 6],
    source: "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3010965/",
    scales: [{ id: "total", label: "Gratitude", items: to(1, 6), method: "sum", range: [6, 42], high: "more gratitude" }] },

  B088: { short: "MLQ", codes: [1, 7], reverse: [9],
    source: "https://pmc.ncbi.nlm.nih.gov/articles/PMC13778064/",
    scales: [
      { id: "presence", label: "Presence of meaning", items: [1, 4, 5, 6, 9], method: "sum", range: [5, 35], high: "more sense of meaning" },
      { id: "search", label: "Search for meaning", items: [2, 3, 7, 8, 10], method: "sum", range: [5, 35], high: "more searching for meaning" }] },

  B089: { short: "SWBS", codes: [1, 6], reverse: [1, 2, 5, 6, 9, 12, 13, 16, 18],
    source: "https://www.westmont.edu/_migrated-binaries/sites/default/files/users/user401/SWBS%20Manual%202.0_0.pdf",
    scales: [
      { id: "total", label: "Spiritual well-being", items: to(1, 20), method: "sum", range: [20, 120], high: "more well-being" },
      { id: "religious", label: "Religious well-being", items: to(1, 10).map((n) => 2 * n - 1), method: "sum", range: [10, 60], high: "more well-being" },
      { id: "existential", label: "Existential well-being", items: to(1, 10).map((n) => 2 * n), method: "sum", range: [10, 60], high: "more well-being" }] },

  /* ---- Memory ---- */
  B111: { short: "PRMQ", codes: [1, 5],
    source: "https://pmc.ncbi.nlm.nih.gov/articles/PMC13564939/",
    note: "Some papers turn the scale around so that higher is better. Here higher means more memory failures.",
    scales: [
      { id: "total", label: "Memory failures", items: to(1, 16), method: "sum", range: [16, 80], high: "more memory failures" },
      { id: "prospective", label: "Prospective memory failures", items: [1, 3, 5, 7, 10, 12, 14, 16], method: "sum", range: [8, 40], high: "more memory failures" },
      { id: "retrospective", label: "Retrospective memory failures", items: [2, 4, 6, 8, 9, 11, 13, 15], method: "sum", range: [8, 40], high: "more memory failures" }] },

  // The three MMQ forms are saved as 1 to 5 from left to right, and scored 0 to 4.
  B113: { short: "MMQS", codes: [1, 5], shift: -1, reverse: [1, 3, 6, 9, 12, 13, 17],
    source: "https://www.baycrest.org/Baycrest_Centre/media/content/form_files/MMQ-scoring-key_2016.pdf",
    scales: [{ id: "total", label: "Satisfaction with memory", items: to(1, 18), method: "sum", range: [0, 72], high: "more satisfaction" }] },
  B114: { short: "MMQA", codes: [1, 5], shift: -1,
    source: "https://www.baycrest.org/Baycrest_Centre/media/content/form_files/MMQ-scoring-key_2016.pdf",
    scales: [{ id: "total", label: "Memory ability", items: to(1, 20), method: "sum", range: [0, 80], high: "better memory ability" }] },
  B115: { short: "MMQStr", codes: [1, 5], shift: -1, reverse: to(1, 19),
    source: "https://www.baycrest.org/Baycrest_Centre/media/content/form_files/MMQ-scoring-key_2016.pdf",
    scales: [{ id: "total", label: "Use of memory strategies", items: to(1, 19), method: "sum", range: [0, 76], high: "more use of strategies" }] },

  /* ---- Arts, media, and exercise ---- */
  // Items 3, 9, and 11 are SP2, INV3, and REAL1 on the authors' page.
  B041: { short: "IPQ", codes: [0, 6], reverse: [3, 9, 11],
    source: "https://www.igroup.org/pq/ipq/data.php",
    note: "Scored 0 to 6, as the authors do, although the page shows -3 to 3.",
    scales: [["general", "General presence", [1]], ["spatial", "Spatial presence", to(2, 6)], ["involvement", "Involvement", to(7, 10)], ["realism", "Experienced realism", to(11, 14)]]
      .map(([id, label, items]) => ({ id, label, items, method: "mean", range: [0, 6], high: "more presence" })) },

  B045: { short: "TPI", codes: [1, 7],
    source: "https://matthewlombard.com/research/p2_ab.html",
    note: "The groups of items are the authors'. Averages follow [a registered trial](https://clinicaltrials.gov/show/NCT05249582). Open AIMS shows the same end labels for every item, which do not fit all of them.",
    scales: [
      ["spatial", "Spatial presence", to(1, 7)], ["actor", "Social presence, actor within medium", to(8, 14)], ["passive", "Passive social presence", to(15, 18)], ["active", "Active social presence", to(19, 21)],
      ["engagement", "Engagement", to(22, 27)], ["richness", "Social richness", to(28, 34)], ["social", "Social realism", to(35, 37)], ["perceptual", "Perceptual realism", to(38, 42)],
    ].map(([id, label, items]) => ({ id, label, items, method: "mean", range: [1, 7], high: "more presence" })) },

  B047: { short: "EDQ", codes: [1, 7],
    source: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7368393/",
    note: "Total only. The item list for the eight subscales is in the 1997 paper and was not available to check. Papers use a cutoff near 116 but disagree on whether 116 itself counts, so none is applied.",
    scales: [{ id: "total", label: "Exercise dependence", items: to(1, 29), method: "sum", range: [29, 203], high: "more exercise dependence" }] },

  // The published version has 21 items answered 1 to 6. This one has 30 answered
  // 1 to 7, so it gets a plain sum and none of the published levels.
  B048: { short: "EDS", codes: [1, 7],
    source: "https://www.phenxtoolkit.org/protocols/view/650201",
    note: "The sum of all 30 questions is a choice made by the Open AIMS lab. The published scoring is for a version with 21 questions and 6 answers, so its subscales and levels do not apply here, and totals cannot be compared with published ones.",
    scales: [{ id: "total", label: "Exercise dependence, total of 30 questions", items: to(1, 30), method: "sum", range: [30, 210], high: "more exercise dependence" }] },

  B055: { short: "AWES", codes: [1, 7],
    source: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11658674/",
    scales: [["time", "Altered sense of time", to(1, 5)], ["self", "Smaller sense of self", to(6, 10)], ["connection", "Connectedness", to(11, 15)], ["vastness", "Vastness", to(16, 20)], ["physical", "Physical sensations", to(21, 25)], ["accommodation", "Need for accommodation", to(26, 30)], ["total", "Awe", to(1, 30)]]
      .map(([id, label, items]) => ({ id, label, items, method: "mean", range: [1, 7], high: "more awe" })) },

  B092: { short: "AFML", codes: [1, 5], reverse: [17, 37],
    source: "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5907452",
    scales: [
      ["stress", "Stress regulation", to(1, 4)], ["emotion", "Strong emotional experiences", to(5, 10)], ["rumination", "Rumination", to(11, 14)], ["sleep", "Sleep", [15, 16]],
      ["reminiscence", "Reminiscence", to(17, 20)], ["anger", "Anger regulation", to(21, 27)], ["anxiety", "Anxiety regulation", to(28, 34)], ["awe", "Awe and appreciation", to(35, 37)],
      ["loneliness", "Loneliness regulation", to(38, 40)], ["cognitive", "Cognitive regulation", [41, 42]], ["identity", "Identity", to(43, 46)],
    ].map(([id, label, items]) => ({ id, label, items, method: "mean", range: [1, 5], high: "more use of music for this" })) },

  // Open AIMS lists the items by group. The authors' form mixes them, so the
  // numbers here differ from theirs but the wording in each group is the same.
  B095: { short: "ERSACA", codes: [1, 5],
    source: "https://doi.org/10.1371/journal.pone.0211362.s004",
    scales: [["general", "All strategies", to(1, 18)], ["avoidance", "Avoidance strategies", to(1, 7)], ["approach", "Approach strategies", to(8, 13)], ["development", "Self-development strategies", to(14, 18)]]
      .map(([id, label, items]) => ({ id, label, items, method: "mean", range: [1, 5], high: "more use of these strategies" })) },

  // The key printed in the paper's appendix does not match its own Table 1.
  // Items were matched to Table 1 by wording.
  B106: { short: "DMI", codes: [1, 5],
    source: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4372397/",
    note: "The printed key and Table 1 of the paper disagree about several items. This follows Table 1, matched by wording. The paper reports scale averages from 1 to 5.",
    scales: [
      ["fitness", "Fitness", [9, 11, 20, 21]], ["mood", "Mood enhancement", [2, 22, 27]], ["intimacy", "Intimacy", [6, 12, 18, 24, 29]], ["social", "Socializing", [4, 13, 15]],
      ["trance", "Trance", [5, 10, 19, 28]], ["mastery", "Mastery", [1, 7, 23]], ["confidence", "Self-confidence", [8, 16, 25]], ["escapism", "Escapism", [3, 14, 17, 26]],
    ].map(([id, label, items]) => ({ id, label, items, method: "mean", range: [1, 5], high: "stronger motive" })) },

  B108: { short: "HIQ", codes: [1, 7],
    source: "https://univ-antilles.hal.science/hal-02159315v1/document",
    note: "The groups of items are the authors'. Averaging them is an Open AIMS choice. Several items name the seascape and the Virtual Arctic Expedition of the original study.",
    scales: [["immersion", "Immersion", to(1, 4)], ["environment", "Interaction with the environment", to(5, 7)], ["social", "Social interaction", to(8, 11)], ["satisfaction", "Satisfaction", [12]], ["loyalty", "Loyalty", to(13, 15)]]
      .map(([id, label, items]) => ({ id, label, items, method: "mean", range: [1, 7], high: "more " + label.toLowerCase() })) },
};

/* Questionnaires that are shown but get no score, with the reason. The tests
   require every questionnaire to be in KEYS or here, so none is forgotten. */
export const NOT_SCORED = {
  B001: "Demographics are facts about a person, not a scale.",
  B002: "The Color Grid already saves its position as numbers.",
  B071: "It is one rating from 0 to 100, which is already the score.",
};

/* Not scored, but one answer is itself the score. The end of the survey shows
   that answer. Each has the column it is saved in, and the words around it. */
export const ANSWER_IS_SCORE = {
  B071: { column: "WORTH_01", label: "Worthwhile rating", range: [0, 100], high: "life feels more worthwhile" },
};
