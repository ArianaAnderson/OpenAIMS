# Permission to use each instrument

This file is written by `tools/import_qualtrics.py` from `tools/corrections.py`. Edit that file, not this one.

Open AIMS did not write these questionnaires. Each keeps its own owner and terms. **Whoever runs a study is responsible for having permission for every instrument in it.**

## Held: wording is not on the website

The intake form lists these but does not let anyone choose them unless study storage has been set up and the owner has recorded a permission there. See [STORAGE_SETUP.md](STORAGE_SETUP.md).

| Instrument | Ask | Why |
|---|---|---|
| Faces Pain Scale (FPS) (`B012`) | IASP | Reproducing the face drawings on a website needs permission. [Terms](https://www.iasp-pain.org/resources/faces-pain-scale-revised/) |
| The State-Trait Anxiety Inventory (STAI) (`B015`) | Mind Garden | The publisher does not allow its instruments on the open web. [Terms](https://www.mindgarden.com/content/23-faq) |
| EuroQol Health Status Visual Analogue Scale (EQ-VAS) (`B018`) | EuroQol | Registration is required. Noncommercial use can be free. [Terms](https://euroqol.org/wp-content/uploads/2024/02/EQ-5D-User-License-Policy-10SEP2024.pdf) |
| Outcome Rating Scale (ORS) (`B026`) | Scott D. Miller | The standard license does not allow electronic use. [Terms](https://www.scottdmiller.com/downloadmeasures) |
| Quality of Well-Being Scale, Self-Administered Version (QWB-SA) (`B028`) | UC San Diego | A signed agreement is required. It is free for nonprofit use. [Terms](https://hoap.ucsd.edu/qwb-info/) |
| Dispositional Resilience Scale, Version 3 (DRS-15) (`B034`) | Paul Bartone | The license does not allow posting on a public website. [Terms](https://scholarworks.waldenu.edu/cgi/viewcontent.cgi?article=1391&context=dissertations) |
| PROMIS Cognitive Function – Short Form 8 (PROMIS-Cog SF8) (`B035`) | HealthMeasures | Distributing it to other investigators needs a written agreement. [Terms](https://healthmeasures.net/implement/steps-to-license/) |
| Flow State Scale (FSS) (`B037`) | Mind Garden | The publisher does not allow its instruments on the open web. [Terms](https://www.mindgarden.com/flow-scales/756-flow-license-to-administer.html) |
| Tellegen Absorption Scale (TAS) (`B044`) | University of Minnesota Press | The publisher's permission is required. [Terms](https://www.ocf.berkeley.edu/~jfkihlstrom/TAS.htm) |
| Strengths and Difficulties Questionnaire (SDQ) (`B051`) | Youthinmind | Electronic versions need permission. [Terms](https://youthinmind.com/copyright/) |
| Beck Depression Inventory (BDI) (`B056`) | Pearson | A paid license is required. [Terms](https://www.pearsonassessments.com/footer/permissions---licensing.html) |
| Beck Anxiety Inventory (BAI) (`B060`) | Pearson | A paid license is required. [Terms](https://www.pearsonassessments.com/footer/permissions---licensing.html) |
| PROMIS Sleep Disturbance – Short Form (PROMIS-SD) (`B080`) | HealthMeasures | Distributing it to other investigators needs a written agreement. [Terms](https://healthmeasures.net/implement/steps-to-license/) |
| World Health Organization Quality of Life Assessment (WHOQOL-BREF) (`B083`) | World Health Organization | Permission is required. [Terms](https://iris.who.int/bitstream/handle/10665/77932/WHO_HIS_HSI_Rev.2012.03_eng.pdf?sequence=1) |
| Warwick-Edinburgh Mental Well-being Scale (WEMWBS) (`B086`) | University of Warwick | A license is required, and it may not be published on a website. [Terms](https://warwick.ac.uk/services/innovations/wemwbs/faq/) |
| Player Experience of Needs Satisfaction Questionnaire (PENS) (`B090`) | Immersyve | The items are owned by Immersyve and are not freely available. [Terms](https://game-evaluation.github.io/questionnaires/repository/pens.html) |
| Toronto Alexithymia Scale (TAS-20) (`B109`) | The TAS-20 authors | A license agreement and fee are required. [Terms](https://doi.org/10.82568/phenx_toolkit/650901) |
| Sexual Addiction Screening Test (SAST) (`B118`) | Patrick Carnes / IITAP | It is copyrighted, and no open license was found. [Terms](https://www.tacklit.com/assessments/sexual-addiction-screening-test-sast) |
| Maslach Burnout Inventory–22 Item Version (MBI) (`B129`) | Mind Garden | The publisher does not allow its instruments on the open web. [Terms](https://www.mindgarden.com/content/23-faq) |

## Shown: terms checked

| Instrument | Terms |
|---|---|
| KIDSCREEN-52 (`B021`) | Open access under the KIDSCREEN terms. [Terms](https://www.kidscreen.org/english/terms-of-use/) |
| The PERMA Profiler (`B085`) | Free for noncommercial use after registering with the author. [Terms](https://www.peggykern.org/questionnaires.html) |
| Spiritual Well-Being Scale (SWBS) (`B089`) | Free to use. The copyright line must be shown. [Terms](https://link.springer.com/chapter/10.1007/978-3-031-48344-8_310) |
| Multifactorial Memory Questionnaire -Satisfaction (MMQ-S) (`B113`) | Free for noncommercial use. [Terms](https://www.baycrest.org/all-clinics-services/neuropsychology-and-cognitive-health/multifactorial-memory-questionnaire/) |
| Multifactorial Memory Questionnaire-Ability Scale (MMQ-A) (`B114`) | Free for noncommercial use. [Terms](https://www.baycrest.org/all-clinics-services/neuropsychology-and-cognitive-health/multifactorial-memory-questionnaire/) |
| Multifactorial Memory Questionnaire -Strategies Subscale (MMQ-Str) (`B115`) | Free for noncommercial use. [Terms](https://www.baycrest.org/all-clinics-services/neuropsychology-and-cognitive-health/multifactorial-memory-questionnaire/) |

## Shown: terms not individually confirmed

These were already in the Qualtrics survey. Many are widely described as free for research, but **their terms were not each confirmed for this website.** Check before using one in a study. If an owner objects, add the instrument to `HELD` in `tools/corrections.py` and run the importer.

- Color Grid (`B002`)
- Positive and Negative Affect Schedule, Short Form (PANAS-SF) (`B003`)
- Social Connectedness Scale Screener (SCS-S) (`B004`)
- Positive and Negative Affect Schedule – Expanded Form (PANAS-X) (`B005`)
- Music Engagement Questionnaire (MusEQ) (`B006`)
- Generalized Anxiety Disorder-7 (GAD-7) (`B007`)
- Center for Epidemiological Studies-Depression Inventory (CES-D) (`B008`)
- Depression Anxiety Stress Scales (DASS) (`B009`)
- Depression Anxiety Stress Scale Short Version (DASS 21) (`B010`)
- US Centers for Disease Control Health Related Quality of Life (CDC HRQOL) (`B011`)
- Patient Health Questionnaire-9 (PHQ-9) (`B013`)
- Kidney Disease and Quality of Life (KDQOL) (`B014`)
- Social Connectedness Scale- Revised (SCS-R) (`B016`)
- Music in Mood Regulation (MMR) (`B017`)
- Fordyce Happiness Measures (FHM) (`B019`)
- Hedonic and Eudaimonic Motives for Activities Scale (HEMA) (`B020`)
- Life Satisfaction Index A (LSIA) (`B022`)
- Mental Health Continuum – Short Form (MHC-SF) (`B023`)
- Multidimensional Students Life Satisfaction Scale (MSLSS) (`B024`)
- Oxford Happiness Questionnaire (OHQ) (`B025`)
- Perceived Well-Being Scale (PWB) (`B027`)
- Satisfaction with Life Scale (SWLS) (`B029`)
- Temporal Satisfaction with Life Scale (TSWLS) (`B030`)
- The Harmony in Life Scale (HILS) (`B031`)
- Brief Music in Mood Regulation Scale (B-MMR) (`B032`)
- Geneva Music-Induced Affect Checklist (GEMIAC) (`B033`)
- Telepresence Scale (TP) (`B036`)
- Flow Short Scale (FShS) (`B038`)
- Film Immersive Experience Questionnaire (Film IEQ) (`B039`)
- Immersive Experience Questionnaire (IEQ) (`B040`)
- iGroup Presence Questionnaire (IPQ) (`B041`)
- Immersive Tendencies Questionnaire (ITQ) (`B042`)
- Presence Questionnaire (PQ) (`B043`)
- Temple Presence Inventory (TPI) (`B045`)
- Exercise Beliefs Questionnaire (EBQ) (`B046`)
- Exercise Dependence Questionnaire (EDQ) (`B047`)
- Exercise Dependence Scale (EDS) (`B048`)
- Sport Anxiety Scale-2 (SAS-2) (`B049`)
- Positive and Negative Affect Schedule for Children (PANAS-C) (`B050`)
- Rutter Children Behaviour Questionnaire (RCBQ) (`B052`)
- Dispositional Positive Emotions Scale – Awe Subscale (DPES-Awe) (`B053`)
- Situational Awe Scale (SAS) (`B054`)
- Awe Experience Scale (AWE-S) (`B055`)
- Affect Balance Scale (ABS) (`B057`)
- Positive and Negative Affect Schedule (PANAS) (`B058`)
- International Positive and Negative Affect Schedule Short Form (I-PANAS-SF) (`B059`)
- Perceived Stress Scale – 10 Item Version (PSS-10) (`B061`)
- Perceived Stress Scale – 14 Item Version (PSS-14) (`B062`)
- Perceived Stress Scale – 4 Item Version (PSS-4) (`B063`)
- Interest/Enjoyment Subscale of the Intrinsic Motivation Inventory (IMI) (`B064`)
- Intrinsic Motivation Inventory (IMI) (`B065`)
- CASP-19 Scale (Control, Autonomy, Self-realization, and Pleasure) (`B066`)
- Ryff Psychological Well-Being Scale – 42-Item Version (RPWB) (`B067`)
- Perceived Restorativeness Scale (PRS) (`B068`)
- Rosenberg Self-Esteem Scale (RSE) (`B069`)
- Motivated Strategies for Learning Questionnaire (MSLQ) (`B070`)
- Worthwhile Rating (`B071`)
- Short Index of Self-Actualization (SISA) (`B072`)
- Shirom-Melamed Vigor Measure (SMVM) (`B073`)
- Mindful Attention Awareness Scale (MAAS) (`B074`)
- Collective Self-Esteem Scale (CSES) (`B075`)
- Networked Minds Social Presence Measure (NMSPM) (`B076`)
- Interpersonal Reactivity Index (IRI) (`B077`)
- Social Connectedness Scale (SCS) (`B078`)
- Bailenson Social Presence Questionnaire (BSPQ) (`B079`)
- Dispositional Positive Emotions Scales (DPES) (`B081`)
- WHO-Five Well-being Index (WHO-5) (`B084`)
- Neutral Objects Satisfaction Questions. (NOSQ) (`B082`)
- The Gratitude Questionnaire (GQ-6) (`B087`)
- Meaning in Life Questionnaire (MLQ) (`B088`)
- Adaptive Functions of Music Listening Scale (`B092`)
- Absorption in Music Scale (`B093`)
- Creative Achievement Questionnaire (CAQ) (`B094`)
- Emotion Regulation Strategies for Artistic Creative Activities Scale (ERS-ACA) (`B095`)
- Interest in Music (`B091`)
- Self-Expression and Emotion Regulation in Art Therapy Scale (SEERAT) (`B096`)
- Alcohol Use Disorders Identification Test (AUDIT) (`B097`)
- Drug Abuse Screening Test- 10 (DAST-10) (`B098`)
- CAGE-AID (`B099`)
- Michigan Alcohol Screening Test (MAST) (`B100`)
- Drug Use Screening Test (DUST) (`B101`)
- Fagerström Test for Nicotine Dependence (FTND) (`B102`)
- Alcohol, Smoking and Substance Involvement Screening Test (WHO ASSIST) (`B103`)
- Uses of Music Inventory (UMI) (`B104`)
- Perceived Motivational Climate in Sport Questionnaire-2 (PMCSQ-2) (`B105`)
- Dance Motivation Inventory (DMI) (`B106`)
- The Standardised Outcomes in Nephrology - Hemodialysis (SONG-HD) (`B107`)
- Hudson Immersion Questionnaire (HIQ) (`B108`)
- Cognitive Failures Questionnaire (CFQ) (`B110`)
- Prospective and Retrospective Memory Questionnaire (PRMQ) (`B111`)
- Memory Functioning Questionnaire (MFQ) (`B112`)
- Bergen Shopping Addiction Scale (BSAS) (`B116`)
- Excessive Gaming Screening Tool (EGST) (`B117`)
- Internet Addiction Assessment (IAA) (`B119`)
- Diagnostic Screen for Gambling Disorders (NODS) (`B120`)
- The Geriatric Depression Scale (GDS) (`B121`)
- Inventory of Complicated Grief (ICG) (`B122`)
- Shutdown Dissociation Scale (SHUT-D) (`B123`)
- Primary Care PTSD Screen (DSM-5) (PC-PTSD-5) (`B124`)
- Trauma-Related Shame Inventory (TRSI-24) (`B125`)
- Dissociative Experiences Scale (DES-II) (`B126`)
- The Trauma Screening Questionnaire (TSQ) (`B127`)
- The PTSD Checklist for DSM-5 (PCL-5) (`B128`)
- Brief Mood Introspection Scale– 16 Item Version (BMIS) (`B130`)
- Subjective Vitality Scale (Trait and State versions) (`B131`)
- Harvard Flourishing Measure (`B132`)
