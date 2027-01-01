# How scores are calculated

This file is written by `tools/write_scoring_doc.mjs` from `js/scoring-keys.js`. Edit that file, not this one.

Open AIMS scores 48 of the 51 available questionnaires. The other 3 are [listed below](#not-scored) with the reason.

## Where to find the scores

**People see their own scores** on the last page of the survey, as soon as they finish, with the range and any published level.

**For the whole study,** open the [Results page](https://arianaanderson.github.io/OpenAIMS/results.html) and choose your survey files. The scores are in the table you download, after the answers of each questionnaire. The codebook describes them. Files from earlier versions of Open AIMS can be scored too.

| Column | What it holds |
|---|---|
| `PHQ9_total` | The score. Its name depends on the questionnaire |
| `PHQ9_total_level` | The published level, only for questionnaires that have one |
| `PHQ9_unanswered` | How many items needed for the scores were not answered |

## Rules for every score

- **Saved answers never change.** Some are saved with other numbers than the authors use. They are converted for the score only.
- **A score is empty if any item it needs is missing.** Nothing is filled in. The KDQOL-36 is the exception, explained below.
- **A level is a screening result, not a diagnosis.**
- **Do not use this on old Qualtrics exports.** Some of their answer numbers were wrong. See [CHECKS.md](CHECKS.md).

## Scores

### Social Connectedness Scale Screener (SCS-S)

`B004` · [Published scoring](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0307107)

The sum is a choice made by the Open AIMS lab. The authors treat the three questions as separate risks and publish no total, so there are no published levels. Item 3, about loneliness, is turned around before adding.

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `SCSS_total` | Social connectedness | Sum of items 1 to 3; reversed: 3 | 3 to 15 | more socially connected |

### Generalized Anxiety Disorder-7 (GAD-7)

`B007` · [Published scoring](https://www.phqscreeners.com/images/sites/g/files/g10016261/f/201412/instructions.pdf)

Item 8, about difficulty, is not part of the score.

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `GAD7_total` | Anxiety symptoms | Sum of items 1 to 7 | 0 to 21 | more anxiety |

Levels for `GAD7_total`: 0 to 4 = Minimal; 5 to 9 = Mild; 10 to 14 = Moderate; 15 to 21 = Severe.

### Center for Epidemiological Studies-Depression Inventory (CES-D)

`B008` · [Published scoring](https://heal.nih.gov/files/CDEs/2024-03/cesd-crf.docx)

The cutoff of 16 is the one [most often used](https://diabetesjournals.org/care/article/28/6/1339/27676/Depression-and-All-Cause-and-Coronary-Heart).

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `CESD_total` | Depressive symptoms | Sum of items 1 to 20; reversed: 4, 8, 12, 16 | 0 to 60 | more depressive symptoms |

Levels for `CESD_total`: 0 to 15 = Below 16; 16 to 60 = 16 or higher.

### Patient Health Questionnaire-9 (PHQ-9)

`B013` · [Published scoring](https://www.phqscreeners.com/images/sites/g/files/g10016261/f/201412/instructions.pdf)

Item 10, about difficulty, is not part of the score. Always look at item 9 (thoughts of death or self-harm) on its own, whatever the total is.

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `PHQ9_total` | Depressive symptoms | Sum of items 1 to 9 | 0 to 27 | more depressive symptoms |

Levels for `PHQ9_total`: 0 to 4 = Minimal; 5 to 9 = Mild; 10 to 14 = Moderate; 15 to 19 = Moderately severe; 20 to 27 = Severe.

### The Geriatric Depression Scale (GDS)

`B121` · [Published scoring](https://www.msdmanuals.com/professional/multimedia/table/geriatric-depression-scale-short-form)

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `GDS_total` | Depressive symptoms | Sum of items 1 to 15; points for each item are in js/scoring-keys.js | 0 to 15 | more depressive symptoms |

Levels for `GDS_total`: 0 to 5 = 5 or lower; 6 to 15 = Above 5.

### Shutdown Dissociation Scale (SHUT-D)

`B123` · [Published scoring](https://www.tandfonline.com/doi/full/10.3402/ejpt.v6.25652)

The original is an interview. Here people answer it on their own.

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `SHUTD_total` | Shutdown dissociation | Sum of items 1 to 13; answers scored 0 to 3 | 0 to 39 | more dissociation |

### Primary Care PTSD Screen (DSM-5) (PC-PTSD-5)

`B124` · [Published scoring](https://www.ptsd.va.gov/professional/assessment/screens/pc-ptsd.asp)

People who answer No to item 1 score 0. The cutoff of 4 missed many women in the study that set it, so consider a lower one.

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `PCPTSD5_total` | PTSD screen | Number of Yes answers to items 2 to 6 | 0 to 5 | more PTSD symptoms |

Levels for `PCPTSD5_total`: 0 to 3 = Below 4; 4 to 5 = 4 or higher.

### Dissociative Experiences Scale (DES-II)

`B126` · [Published scoring](https://pmc.ncbi.nlm.nih.gov/articles/PMC5980986/)

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `DESII_mean` | Dissociative experiences, percent | Average of items 1 to 28; times 10; answers scored 0 to 10 | 0 to 100 | more dissociation |

### The PTSD Checklist for DSM-5 (PCL-5)

`B128` · [Published scoring](https://www.ptsd.va.gov/professional/assessment/documents/using-PCL5.pdf)

A total of 31 to 33 is the suggested cutoff range. The best cutoff depends on who is being studied.

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `PCL5_total` | PTSD symptoms | Sum of items 1 to 20; answers scored 0 to 4 | 0 to 80 | more PTSD symptoms |
| `PCL5_intrusion` | Criterion B, intrusion | Sum of items 1 to 5; answers scored 0 to 4 | 0 to 20 | more symptoms |
| `PCL5_avoidance` | Criterion C, avoidance | Sum of items 6, 7; answers scored 0 to 4 | 0 to 8 | more symptoms |
| `PCL5_mood` | Criterion D, thoughts and mood | Sum of items 8 to 14; answers scored 0 to 4 | 0 to 28 | more symptoms |
| `PCL5_arousal` | Criterion E, arousal | Sum of items 15 to 20; answers scored 0 to 4 | 0 to 24 | more symptoms |

Levels for `PCL5_total`: 0 to 30 = Below 31; 31 to 33 = 31 to 33; 34 to 80 = Above 33.

### Positive and Negative Affect Schedule for Children (PANAS-C)

`B050` · [Published scoring](https://www.phenxtoolkit.org/protocols/view/180502)

Alert, fearless, and daring are asked but are not on the scoring sheet, so they are not counted.

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `PANASC_positive` | Positive affect | Sum of items 1, 5, 8, 9, 12, 14, 17 to 19, 21, 26, 30 | 12 to 60 | more positive feelings |
| `PANASC_negative` | Negative affect | Sum of items 2, 3, 6, 7, 10, 11, 13, 15, 16, 20, 22, 23, 25, 27, 29 | 15 to 75 | more negative feelings |

### Brief Mood Introspection Scale– 16 Item Version (BMIS)

`B130` · [Published scoring](https://scholars.unh.edu/cgi/viewcontent.cgi?article=1012&context=personality_lab)

Uses reverse scoring, which the author now recommends. The older method subtracts, so its numbers differ.

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `BMIS_pleasant` | Pleasant to unpleasant | Sum of items 1 to 16; reversed: 3, 4, 7 to 10, 12, 15 | 16 to 64 | more pleasant mood |
| `BMIS_arousal` | Arousal to calm | Sum of items 1, 3 to 5, 7, 8, 11 to 16; reversed: 4, 13 | 12 to 48 | more aroused mood |
| `BMIS_positive` | Positive to tired | Sum of items 1, 4, 5, 9, 11, 14, 16; reversed: 4, 9 | 7 to 28 | more positive and energetic mood |
| `BMIS_negative` | Negative to relaxed | Sum of items 3, 7, 8, 12, 13, 15; reversed: 13 | 6 to 24 | more negative mood |

### Alcohol Use Disorders Identification Test (AUDIT)

`B097` · [Published scoring](https://iris.who.int/bitstream/handle/10665/67205/WHO_MSD_MSB_01.6a-eng.pdf)

The four zones are from the [WHO intervention manual](https://iris.who.int/bitstream/handle/10665/67210/WHO?sequence=1), which says cutoffs can differ by country. The score is empty if someone who never drinks skips items 2 to 8.

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `AUDIT_total` | Alcohol use | Sum of items 1 to 10 | 0 to 40 | more risk |

Levels for `AUDIT_total`: 0 to 7 = Zone I; 8 to 15 = Zone II; 16 to 19 = Zone III; 20 to 40 = Zone IV.

### Drug Abuse Screening Test- 10 (DAST-10)

`B098` · [Published scoring](https://cde.nida.nih.gov/system/files/DrugAbuseScreeningTest_2014Mar24.pdf)

No to item 3 counts as a point. Someone who uses no drugs may answer No and score 1, so check item 1.

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `DAST10_total` | Drug use problems | Sum of items 1 to 10; reversed: 3 | 0 to 10 | more problems |

Levels for `DAST10_total`: 0 = None; 1 to 2 = Low; 3 to 5 = Moderate; 6 to 8 = Substantial; 9 to 10 = Severe.

### CAGE-AID

`B099` · [Published scoring](https://amdg.wa.gov/files/AssessmentTools/10-cageover.pdf)

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `CAGEAID_total` | Alcohol and drug screen | Sum of items 1 to 4; points for each item are in js/scoring-keys.js | 0 to 4 | more risk |

Levels for `CAGEAID_total`: 0 = Negative screen; 1 to 4 = Positive screen.

### Michigan Alcohol Screening Test (MAST)

`B100` · [Published scoring](https://www.jeffersoncountyny.gov/media/DWI/michigan_alcohol_screening_test.pdf)

The 25-item version, which weights items differently from the 24-item version. Item 7 is asked but has no points. Published cutoffs disagree, so none is applied. Someone who never drinks can score points by answering No to items 1, 4, 6, and 8.

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `MAST_total` | Alcohol problems | Sum of items 1 to 25; points for each item are in js/scoring-keys.js | 0 to 56 | more alcohol problems |

### Fagerström Test for Nicotine Dependence (FTND)

`B102` · [Published scoring](https://cde.nida.nih.gov/instrument/d7c0b0f5-b865-e4de-e040-bb89ad43202b/module/f7cc1db9-2f13-70d5-e040-bb89ad4345a3/question/f7cc1db9-2f15-70d5-e040-bb89ad4345a3)

The Open AIMS form was changed to include vaping. The published levels were made for cigarettes.

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `FTND_total` | Nicotine dependence | Sum of items 1 to 6 | 0 to 10 | more dependence |

Levels for `FTND_total`: 0 to 2 = Very low; 3 to 4 = Low; 5 = Medium; 6 to 7 = High; 8 to 10 = Very high.

### Alcohol, Smoking and Substance Involvement Screening Test (WHO ASSIST)

`B103` · [Published scoring](https://integrationacademy.ahrq.gov/sites/default/files/2020-07/ASSIST.pdf)

One score for each substance. A substance the person never used scores 0. Item 62, about injection, is not scored but needs its own follow-up. If no substance is ticked, all scores are empty, because never using any looks the same as skipping the question. The levels are those of version 3.0.

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `ASSIST_tobacco` | Risk from tobacco | Sum of items 2, 12, 22, 42, and 52. Item 32 is left out for tobacco | 0 to 31 | more risk |
| `ASSIST_alcohol` | Risk from alcohol | Sum of items 3, 13, 23, 33, 43, and 53 | 0 to 39 | more risk |
| `ASSIST_cannabis` | Risk from cannabis | Sum of items 4, 14, 24, 34, 44, and 54 | 0 to 39 | more risk |
| `ASSIST_cocaine` | Risk from cocaine | Sum of items 5, 15, 25, 35, 45, and 55 | 0 to 39 | more risk |
| `ASSIST_amphetamines` | Risk from amphetamines | Sum of items 6, 16, 26, 36, 46, and 56 | 0 to 39 | more risk |
| `ASSIST_inhalants` | Risk from inhalants | Sum of items 7, 17, 27, 37, 47, and 57 | 0 to 39 | more risk |
| `ASSIST_sedatives` | Risk from sedatives | Sum of items 8, 18, 28, 38, 48, and 58 | 0 to 39 | more risk |
| `ASSIST_hallucinogens` | Risk from hallucinogens | Sum of items 9, 19, 29, 39, 49, and 59 | 0 to 39 | more risk |
| `ASSIST_opioids` | Risk from opioids | Sum of items 10, 20, 30, 40, 50, and 60 | 0 to 39 | more risk |
| `ASSIST_other` | Risk from another drug | Sum of items 11, 21, 31, 41, 51, and 61 | 0 to 39 | more risk |

Levels for `ASSIST_tobacco`: 0 to 3 = Low; 4 to 26 = Moderate; 27 to 31 = High.

Levels for `ASSIST_alcohol`: 0 to 10 = Low; 11 to 26 = Moderate; 27 to 39 = High.

Levels for `ASSIST_cannabis`, `ASSIST_cocaine`, `ASSIST_amphetamines`, `ASSIST_inhalants`, `ASSIST_sedatives`, `ASSIST_hallucinogens`, `ASSIST_opioids`, `ASSIST_other`: 0 to 3 = Low; 4 to 26 = Moderate; 27 to 39 = High.

### Bergen Shopping Addiction Scale (BSAS)

`B116` · [Published scoring](https://pmc.ncbi.nlm.nih.gov/articles/PMC4584995/)

Open AIMS asks all 28 trial items. The score uses only the seven that the authors kept.

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `BSAS_total` | Shopping addiction | Sum of items 2, 6, 9, 15, 19, 23, 26; answers scored 0 to 4 | 0 to 28 | more shopping addiction |

### Mental Health Continuum – Short Form (MHC-SF)

`B023` · [Published scoring](https://peplab.web.unc.edu/wp-content/uploads/sites/18901/2018/11/MHC-SFoverview.pdf)

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `MHCSF_total` | Well-being | Sum of items 1 to 14 | 0 to 70 | more well-being |
| `MHCSF_emotional` | Emotional well-being | Sum of items 1 to 3 | 0 to 15 | more well-being |
| `MHCSF_social` | Social well-being | Sum of items 4 to 8 | 0 to 25 | more well-being |
| `MHCSF_psychological` | Psychological well-being | Sum of items 9 to 14 | 0 to 30 | more well-being |
| `MHCSF_category` | Mental health category | Flourishing: every day or almost every day on 1 or more of items 1 to 3 and 6 or more of items 4 to 14. Languishing: never or once or twice on as many. Moderate: all others | Flourishing, Moderate, Languishing |  |

### Multidimensional Students Life Satisfaction Scale (MSLSS)

`B024` · [Published scoring](https://docslib.org/doc/13714011/multidimensional-students-life-satisfaction-scale-introduction-and-rationale)

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `MSLSS_family` | Family satisfaction | Average of items 1 to 7 | 1 to 6 | more satisfaction |
| `MSLSS_friends` | Friends satisfaction | Average of items 8 to 16; reversed: 10, 11, 13 | 1 to 6 | more satisfaction |
| `MSLSS_school` | School satisfaction | Average of items 17 to 24; reversed: 20, 21, 24 | 1 to 6 | more satisfaction |
| `MSLSS_living` | Living environment satisfaction | Average of items 25 to 33; reversed: 26 to 28, 31 | 1 to 6 | more satisfaction |
| `MSLSS_self` | Self satisfaction | Average of items 34 to 40 | 1 to 6 | more satisfaction |
| `MSLSS_total` | Overall satisfaction | Average of items 1 to 40; reversed: 10, 11, 13, 20, 21, 24, 26 to 28, 31 | 1 to 6 | more satisfaction |

### Oxford Happiness Questionnaire (OHQ)

`B025` · [Published scoring](https://pmc.ncbi.nlm.nih.gov/articles/PMC13885486/)

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `OHQ_mean` | Happiness | Average of items 1 to 29; reversed: 1, 5, 6, 10, 13, 14, 19, 23, 24, 27 to 29 | 1 to 6 | more happiness |

### Satisfaction with Life Scale (SWLS)

`B029` · [Published scoring](https://pmc.ncbi.nlm.nih.gov/articles/PMC4837918/)

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `SWLS_total` | Life satisfaction | Sum of items 1 to 5 | 5 to 35 | more satisfaction |

Levels for `SWLS_total`: 5 to 9 = Extremely dissatisfied; 10 to 14 = Dissatisfied; 15 to 19 = Slightly dissatisfied; 20 = Neutral; 21 to 25 = Slightly satisfied; 26 to 30 = Satisfied; 31 to 35 = Extremely satisfied.

### CASP-19 Scale (Control, Autonomy, Self-realization, and Pleasure)

`B066` · [Published scoring](https://pmc.ncbi.nlm.nih.gov/articles/instance/7719960/bin/mmc1.docx)

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `CASP19_total` | Quality of life | Sum of items 1 to 19; reversed: 1, 2, 4, 6, 8, 9; answers scored 0 to 3 | 0 to 57 | better quality of life |
| `CASP19_control` | Control | Sum of items 1 to 4; reversed: 1, 2, 4; answers scored 0 to 3 | 0 to 12 | more control |
| `CASP19_autonomy` | Autonomy | Sum of items 5 to 9; reversed: 6, 8, 9; answers scored 0 to 3 | 0 to 15 | more autonomy |
| `CASP19_pleasure` | Pleasure | Sum of items 10 to 14; answers scored 0 to 3 | 0 to 15 | more pleasure |
| `CASP19_selfrealization` | Self-realization | Sum of items 15 to 19; answers scored 0 to 3 | 0 to 15 | more self-realization |

### WHO-Five Well-being Index (WHO-5)

`B084` · [Published scoring](https://cdn.who.int/media/docs/default-source/mental-health/who-5_english-original4da539d6ed4b49389e3afe47cda2326a.pdf?sfvrsn=ed43f352_11)

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `WHO5_percent` | Well-being, percent | Sum of items 1 to 5; times 4 | 0 to 100 | more well-being |

Levels for `WHO5_percent`: 0 to 49 = Below 50; 50 to 100 = 50 or higher.

### The PERMA Profiler

`B085` · [Published scoring](https://www.peggykern.org/uploads/5/6/6/7/56678211/the_perma-profiler_101416.pdf)

Open AIMS shows the same end labels (Never to Always) for every item. The original changes them, so compare with published values carefully.

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `PERMA_positive` | Positive emotion | Average of items 3, 13, 22 | 0 to 10 | more positive emotion |
| `PERMA_engagement` | Engagement | Average of items 2, 10, 17 | 0 to 10 | more engagement |
| `PERMA_relationships` | Relationships | Average of items 8, 19, 21 | 0 to 10 | more relationships |
| `PERMA_meaning` | Meaning | Average of items 7, 9, 20 | 0 to 10 | more meaning |
| `PERMA_accomplishment` | Accomplishment | Average of items 1, 5, 15 | 0 to 10 | more accomplishment |
| `PERMA_health` | Physical health | Average of items 6, 12, 18 | 0 to 10 | more physical health |
| `PERMA_negative` | Negative emotion | Average of items 4, 14, 16 | 0 to 10 | more negative emotion |
| `PERMA_lonely` | Loneliness | Item 11 | 0 to 10 | more loneliness |
| `PERMA_overall` | Overall well-being | Average of items 1 to 3, 5, 7 to 10, 13, 15, 17, 19 to 23 | 0 to 10 | more overall well-being |

### Harvard Flourishing Measure

`B132` · [Published scoring](https://hfh.fas.harvard.edu/measuring-flourishing)

Open AIMS shows the same end labels for every item, and items 11 and 12 run opposite to the original. They are turned around here.

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `HFM_happiness` | Happiness and life satisfaction | Average of items 1, 2 | 0 to 10 | more flourishing |
| `HFM_health` | Mental and physical health | Average of items 3, 4 | 0 to 10 | more flourishing |
| `HFM_meaning` | Meaning and purpose | Average of items 5, 6 | 0 to 10 | more flourishing |
| `HFM_character` | Character and virtue | Average of items 7, 8 | 0 to 10 | more flourishing |
| `HFM_relationships` | Close social relationships | Average of items 9, 10 | 0 to 10 | more flourishing |
| `HFM_stability` | Financial and material stability | Average of items 11, 12; reversed: 11, 12 | 0 to 10 | more flourishing |
| `HFM_flourish` | Flourish index | Average of items 1 to 10 | 0 to 10 | more flourishing |
| `HFM_secure` | Secure Flourish index | Average of items 1 to 12; reversed: 11, 12 | 0 to 10 | more flourishing |

### US Centers for Disease Control Health Related Quality of Life (CDC HRQOL)

`B011` · [Published scoring](https://archive.cdc.gov/www_cdc_gov/hrqol/methods_measures.htm)

Don't know and Refused count as unanswered. The other items are read one at a time and have no combined score.

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `CDCHRQOL_unhealthy` | Unhealthy days in the past 30 | Days in item 2 plus days in item 3, up to 30 | 0 to 30 | more unhealthy days |
| `CDCHRQOL_healthy` | Healthy days in the past 30 | 30 minus unhealthy days | 0 to 30 | more healthy days |

### Kidney Disease and Quality of Life (KDQOL)

`B014` · [Published scoring](https://cdn.clinicaltrials.gov/large-docs/85/NCT03493685/SAP_001.pdf)

Each score is the average of the items answered, as [the authors advise](https://www.rand.org/health/surveys/kdqol/faq.html). Open AIMS asks for at least half. Items 1 to 12 need the separate SF-12 method and its weights, so the physical and mental summary scores are not made.

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `KDQOL_burden` | Burden of kidney disease | Average of items 13 to 16; times 25; answers scored 0 to 4 | 0 to 100 | better quality of life |
| `KDQOL_symptoms` | Symptoms and problems | Average of items 17 to 28; times 25; reversed: 17 to 28; answers scored 0 to 4 | 0 to 100 | better quality of life |
| `KDQOL_effects` | Effects of kidney disease | Average of items 29 to 36; times 25; reversed: 29 to 36; answers scored 0 to 4 | 0 to 100 | better quality of life |

### Rosenberg Self-Esteem Scale (RSE)

`B069` · [Published scoring](https://socy.umd.edu/about-us/using-rosenberg-self-esteem-scale)

Scored 0 to 30. Some papers score 10 to 40. Add 10 to compare.

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `RSE_total` | Self-esteem | Sum of items 1 to 10; reversed: 1, 3, 4, 7, 10; answers scored 0 to 3 | 0 to 30 | more self-esteem |

### Mindful Attention Awareness Scale (MAAS)

`B074` · [Published scoring](https://journals.plos.org/plosone/article/file?id=10.1371/journal.pone.0310272&type=printable)

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `MAAS_mean` | Mindful attention | Average of items 1 to 15 | 1 to 6 | more mindfulness |

### Collective Self-Esteem Scale (CSES)

`B075` · [Published scoring](https://pmc.ncbi.nlm.nih.gov/articles/PMC7843916/)

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `CSES_membership` | Membership collective self-esteem | Average of items 1, 5, 9, 13; reversed: 5, 13 | 1 to 7 | more self-esteem from groups |
| `CSES_private` | Private collective self-esteem | Average of items 2, 6, 10, 14; reversed: 2, 10 | 1 to 7 | more self-esteem from groups |
| `CSES_public` | Public collective self-esteem | Average of items 3, 7, 11, 15; reversed: 7, 15 | 1 to 7 | more self-esteem from groups |
| `CSES_identity` | Importance to identity collective self-esteem | Average of items 4, 8, 12, 16; reversed: 4, 12 | 1 to 7 | more self-esteem from groups |

### Interpersonal Reactivity Index (IRI)

`B077` · [Published scoring](https://www.ucdenver.edu/docs/librariesprovider54/wellbeing-documents/interpersonalreactivityindex.pdf)

The four scores are kept apart. There is no total.

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `IRI_perspective` | Perspective taking | Sum of items 3, 8, 11, 15, 21, 25, 28; reversed: 3, 15 | 0 to 28 | more perspective taking |
| `IRI_fantasy` | Fantasy | Sum of items 1, 5, 7, 12, 16, 23, 26; reversed: 7, 12 | 0 to 28 | more fantasy |
| `IRI_concern` | Empathic concern | Sum of items 2, 4, 9, 14, 18, 20, 22; reversed: 4, 14, 18 | 0 to 28 | more empathic concern |
| `IRI_distress` | Personal distress | Sum of items 6, 10, 13, 17, 19, 24, 27; reversed: 13, 19 | 0 to 28 | more personal distress |

### The Gratitude Questionnaire (GQ-6)

`B087` · [Published scoring](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3010965/)

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `GQ6_total` | Gratitude | Sum of items 1 to 6; reversed: 3, 6 | 6 to 42 | more gratitude |

### Meaning in Life Questionnaire (MLQ)

`B088` · [Published scoring](https://pmc.ncbi.nlm.nih.gov/articles/PMC13778064/)

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `MLQ_presence` | Presence of meaning | Sum of items 1, 4 to 6, 9; reversed: 9 | 5 to 35 | more sense of meaning |
| `MLQ_search` | Search for meaning | Sum of items 2, 3, 7, 8, 10 | 5 to 35 | more searching for meaning |

### Spiritual Well-Being Scale (SWBS)

`B089` · [Published scoring](https://www.westmont.edu/_migrated-binaries/sites/default/files/users/user401/SWBS%20Manual%202.0_0.pdf)

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `SWBS_total` | Spiritual well-being | Sum of items 1 to 20; reversed: 1, 2, 5, 6, 9, 12, 13, 16, 18 | 20 to 120 | more well-being |
| `SWBS_religious` | Religious well-being | Sum of items 1, 3, 5, 7, 9, 11, 13, 15, 17, 19; reversed: 1, 5, 9, 13 | 10 to 60 | more well-being |
| `SWBS_existential` | Existential well-being | Sum of items 2, 4, 6, 8, 10, 12, 14, 16, 18, 20; reversed: 2, 6, 12, 16, 18 | 10 to 60 | more well-being |

### Prospective and Retrospective Memory Questionnaire (PRMQ)

`B111` · [Published scoring](https://pmc.ncbi.nlm.nih.gov/articles/PMC13564939/)

Some papers turn the scale around so that higher is better. Here higher means more memory failures.

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `PRMQ_total` | Memory failures | Sum of items 1 to 16 | 16 to 80 | more memory failures |
| `PRMQ_prospective` | Prospective memory failures | Sum of items 1, 3, 5, 7, 10, 12, 14, 16 | 8 to 40 | more memory failures |
| `PRMQ_retrospective` | Retrospective memory failures | Sum of items 2, 4, 6, 8, 9, 11, 13, 15 | 8 to 40 | more memory failures |

### Multifactorial Memory Questionnaire -Satisfaction (MMQ-S)

`B113` · [Published scoring](https://www.baycrest.org/Baycrest_Centre/media/content/form_files/MMQ-scoring-key_2016.pdf)

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `MMQS_total` | Satisfaction with memory | Sum of items 1 to 18; reversed: 1, 3, 6, 9, 12, 13, 17; answers scored 0 to 4 | 0 to 72 | more satisfaction |

### Multifactorial Memory Questionnaire-Ability Scale (MMQ-A)

`B114` · [Published scoring](https://www.baycrest.org/Baycrest_Centre/media/content/form_files/MMQ-scoring-key_2016.pdf)

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `MMQA_total` | Memory ability | Sum of items 1 to 20; answers scored 0 to 4 | 0 to 80 | better memory ability |

### Multifactorial Memory Questionnaire -Strategies Subscale (MMQ-Str)

`B115` · [Published scoring](https://www.baycrest.org/Baycrest_Centre/media/content/form_files/MMQ-scoring-key_2016.pdf)

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `MMQStr_total` | Use of memory strategies | Sum of items 1 to 19; reversed: 1 to 19; answers scored 0 to 4 | 0 to 76 | more use of strategies |

### iGroup Presence Questionnaire (IPQ)

`B041` · [Published scoring](https://www.igroup.org/pq/ipq/data.php)

Scored 0 to 6, as the authors do, although the page shows -3 to 3.

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `IPQ_general` | General presence | Item 1 | 0 to 6 | more presence |
| `IPQ_spatial` | Spatial presence | Average of items 2 to 6; reversed: 3 | 0 to 6 | more presence |
| `IPQ_involvement` | Involvement | Average of items 7 to 10; reversed: 9 | 0 to 6 | more presence |
| `IPQ_realism` | Experienced realism | Average of items 11 to 14; reversed: 11 | 0 to 6 | more presence |

### Temple Presence Inventory (TPI)

`B045` · [Published scoring](https://matthewlombard.com/research/p2_ab.html)

The groups of items are the authors'. Averages follow [a registered trial](https://clinicaltrials.gov/show/NCT05249582). Open AIMS shows the same end labels for every item, which do not fit all of them.

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `TPI_spatial` | Spatial presence | Average of items 1 to 7 | 1 to 7 | more presence |
| `TPI_actor` | Social presence, actor within medium | Average of items 8 to 14 | 1 to 7 | more presence |
| `TPI_passive` | Passive social presence | Average of items 15 to 18 | 1 to 7 | more presence |
| `TPI_active` | Active social presence | Average of items 19 to 21 | 1 to 7 | more presence |
| `TPI_engagement` | Engagement | Average of items 22 to 27 | 1 to 7 | more presence |
| `TPI_richness` | Social richness | Average of items 28 to 34 | 1 to 7 | more presence |
| `TPI_social` | Social realism | Average of items 35 to 37 | 1 to 7 | more presence |
| `TPI_perceptual` | Perceptual realism | Average of items 38 to 42 | 1 to 7 | more presence |

### Exercise Dependence Questionnaire (EDQ)

`B047` · [Published scoring](https://pmc.ncbi.nlm.nih.gov/articles/PMC7368393/)

Total only. The item list for the eight subscales is in the 1997 paper and was not available to check. Papers use a cutoff near 116 but disagree on whether 116 itself counts, so none is applied.

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `EDQ_total` | Exercise dependence | Sum of items 1 to 29 | 29 to 203 | more exercise dependence |

### Exercise Dependence Scale (EDS)

`B048` · [Published scoring](https://www.phenxtoolkit.org/protocols/view/650201)

The sum of all 30 questions is a choice made by the Open AIMS lab. The published scoring is for a version with 21 questions and 6 answers, so its subscales and levels do not apply here, and totals cannot be compared with published ones.

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `EDS_total` | Exercise dependence, total of 30 questions | Sum of items 1 to 30 | 30 to 210 | more exercise dependence |

### Awe Experience Scale (AWE-S)

`B055` · [Published scoring](https://pmc.ncbi.nlm.nih.gov/articles/PMC11658674/)

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `AWES_time` | Altered sense of time | Average of items 1 to 5 | 1 to 7 | more awe |
| `AWES_self` | Smaller sense of self | Average of items 6 to 10 | 1 to 7 | more awe |
| `AWES_connection` | Connectedness | Average of items 11 to 15 | 1 to 7 | more awe |
| `AWES_vastness` | Vastness | Average of items 16 to 20 | 1 to 7 | more awe |
| `AWES_physical` | Physical sensations | Average of items 21 to 25 | 1 to 7 | more awe |
| `AWES_accommodation` | Need for accommodation | Average of items 26 to 30 | 1 to 7 | more awe |
| `AWES_total` | Awe | Average of items 1 to 30 | 1 to 7 | more awe |

### Adaptive Functions of Music Listening Scale

`B092` · [Published scoring](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5907452)

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `AFML_stress` | Stress regulation | Average of items 1 to 4 | 1 to 5 | more use of music for this |
| `AFML_emotion` | Strong emotional experiences | Average of items 5 to 10 | 1 to 5 | more use of music for this |
| `AFML_rumination` | Rumination | Average of items 11 to 14 | 1 to 5 | more use of music for this |
| `AFML_sleep` | Sleep | Average of items 15, 16 | 1 to 5 | more use of music for this |
| `AFML_reminiscence` | Reminiscence | Average of items 17 to 20; reversed: 17 | 1 to 5 | more use of music for this |
| `AFML_anger` | Anger regulation | Average of items 21 to 27 | 1 to 5 | more use of music for this |
| `AFML_anxiety` | Anxiety regulation | Average of items 28 to 34 | 1 to 5 | more use of music for this |
| `AFML_awe` | Awe and appreciation | Average of items 35 to 37; reversed: 37 | 1 to 5 | more use of music for this |
| `AFML_loneliness` | Loneliness regulation | Average of items 38 to 40 | 1 to 5 | more use of music for this |
| `AFML_cognitive` | Cognitive regulation | Average of items 41, 42 | 1 to 5 | more use of music for this |
| `AFML_identity` | Identity | Average of items 43 to 46 | 1 to 5 | more use of music for this |

### Emotion Regulation Strategies for Artistic Creative Activities Scale (ERS-ACA)

`B095` · [Published scoring](https://doi.org/10.1371/journal.pone.0211362.s004)

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `ERSACA_general` | All strategies | Average of items 1 to 18 | 1 to 5 | more use of these strategies |
| `ERSACA_avoidance` | Avoidance strategies | Average of items 1 to 7 | 1 to 5 | more use of these strategies |
| `ERSACA_approach` | Approach strategies | Average of items 8 to 13 | 1 to 5 | more use of these strategies |
| `ERSACA_development` | Self-development strategies | Average of items 14 to 18 | 1 to 5 | more use of these strategies |

### Dance Motivation Inventory (DMI)

`B106` · [Published scoring](https://pmc.ncbi.nlm.nih.gov/articles/PMC4372397/)

The printed key and Table 1 of the paper disagree about several items. This follows Table 1, matched by wording. The paper reports scale averages from 1 to 5.

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `DMI_fitness` | Fitness | Average of items 9, 11, 20, 21 | 1 to 5 | stronger motive |
| `DMI_mood` | Mood enhancement | Average of items 2, 22, 27 | 1 to 5 | stronger motive |
| `DMI_intimacy` | Intimacy | Average of items 6, 12, 18, 24, 29 | 1 to 5 | stronger motive |
| `DMI_social` | Socializing | Average of items 4, 13, 15 | 1 to 5 | stronger motive |
| `DMI_trance` | Trance | Average of items 5, 10, 19, 28 | 1 to 5 | stronger motive |
| `DMI_mastery` | Mastery | Average of items 1, 7, 23 | 1 to 5 | stronger motive |
| `DMI_confidence` | Self-confidence | Average of items 8, 16, 25 | 1 to 5 | stronger motive |
| `DMI_escapism` | Escapism | Average of items 3, 14, 17, 26 | 1 to 5 | stronger motive |

### Hudson Immersion Questionnaire (HIQ)

`B108` · [Published scoring](https://univ-antilles.hal.science/hal-02159315v1/document)

The groups of items are the authors'. Averaging them is an Open AIMS choice. Several items name the seascape and the Virtual Arctic Expedition of the original study.

| Column | Score | How it is made | Range | Higher means |
|---|---|---|---|---|
| `HIQ_immersion` | Immersion | Average of items 1 to 4 | 1 to 7 | more immersion |
| `HIQ_environment` | Interaction with the environment | Average of items 5 to 7 | 1 to 7 | more interaction with the environment |
| `HIQ_social` | Social interaction | Average of items 8 to 11 | 1 to 7 | more social interaction |
| `HIQ_satisfaction` | Satisfaction | Item 12 | 1 to 7 | more satisfaction |
| `HIQ_loyalty` | Loyalty | Average of items 13 to 15 | 1 to 7 | more loyalty |

## Not scored

| Questionnaire | Why |
|---|---|
| Demographics (`B001`) | Demographics are facts about a person, not a scale. |
| Color Grid (`B002`) | The Color Grid already saves its position as numbers. |
| Worthwhile Rating (`B071`) | It is one rating from 0 to 100, which is already the score. |
