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
    # Added December 31, 2026, after checking the published terms of every
    # questionnaire. No terms were found that clearly allow this website.
    "B003": ("David Watson and Lee Anna Clark", "The short form is copyrighted, and users are asked to get a license.", "https://research.nih.gov/sites/default/files/migrated_media/2026-09/i-panas-sf-copyright-statement.docx"),
    "B005": ("David Watson and Lee Anna Clark", "It is copyrighted, and published statements of its terms disagree.", "https://heal.nih.gov/files/CDEs/2023-07/panas-x-copyright-statement.docx"),
    "B006": ("Ashley Vanstone and Lola Cuddy", "No public statement of permission was found.", "https://www.tandfonline.com/doi/full/10.1080/13607863.2015.1021750"),
    "B009": ("Peter Lovibond", "The authors do not allow it on a website that is open to the public.", "https://www2.psy.unsw.edu.au/dass/DASSFAQ.htm"),
    "B010": ("Peter Lovibond", "The authors do not allow it on a website that is open to the public.", "https://www2.psy.unsw.edu.au/dass/DASSFAQ.htm"),
    "B016": ("Richard M. Lee", "The author asks that it not be given to others without permission.", "https://www.scribd.com/document/758019959/Social-Connectedness-Scale"),
    "B017": ("Suvi Saarikallio", "No public statement of permission was found.", "https://www.jyu.fi/en/people/suvi-saarikallio"),
    "B019": ("The rights holder for Michael Fordyce", "No public statement of permission was found.", "https://ppc.sas.upenn.edu/resources/questionnaires-researchers"),
    "B020": ("Veronika Huta", "No public statement of permission was found.", "https://sites.google.com/view/veronikahuta"),
    "B021": ("The KIDSCREEN Group", "Only an unchanged copy may be used, and the answer choices in our copy need correcting first.", "https://www.kidscreen.org/english/terms-of-use/"),
    "B022": ("The Gerontological Society of America", "It is copyrighted, and no public terms were found.", "https://academic.oup.com/pages/using-content/rights-and-permissions"),
    "B027": ("Paul T. P. Wong and Gary Reker", "The author asks researchers to request permission.", "https://www.drpaulwong.com/psychological-tests/"),
    "B030": ("William Pavot", "No public statement of permission was found.", "https://ppc.sas.upenn.edu/resources/questionnaires-researchers"),
    "B031": ("Oscar Kjell", "No public statement of permission was found.", "https://www.frontiersin.org/articles/10.3389/fpsyg.2021.601679/full"),
    "B032": ("Suvi Saarikallio and University of California Press", "The journal asks for permission to reproduce it.", "https://jyx.jyu.fi/bitstreams/01e660ea-39b2-4303-b510-3602a6936384/download"),
    "B033": ("Eduardo Coutinho and University of California Press", "The journal asks for permission to reproduce it.", "https://livrepository.liverpool.ac.uk/3005839/2/MP3404_01_Coutinho-EDITS.pdf"),
    "B036": ("Taeyong Kim and Frank Biocca", "No public statement of permission was found.", "https://computing.njit.edu/extended-reality"),
    "B038": ("Stefan Engeser", "Free use is reported by others, but the authors' own terms were not found.", "https://link.springer.com/article/10.1007/s10902-024-00776-1"),
    "B039": ("Duncan Brumby", "No public statement of permission was found.", "https://profiles.ucl.ac.uk/8609-duncan-brumby/about"),
    "B040": ("Anna Cox and Charlene Jennett", "No public statement of permission was found.", "https://discovery.ucl.ac.uk/id/eprint/20225/1/20225.pdf"),
    "B042": ("Bob Witmer and MIT Press", "The publisher asks for permission to reproduce it.", "https://direct.mit.edu/journals/pages/rights-permissions"),
    "B043": ("Bob Witmer and MIT Press", "The publisher asks for permission to reproduce it.", "https://direct.mit.edu/journals/pages/rights-permissions"),
    "B046": ("Adrian Wells", "No public statement of permission was found.", "https://www.plos.org/plosmedicine/article?id=10.1371/journal.pmed.1004161"),
    "B049": ("Ronald E. Smith and Frank Smoll", "No public statement of permission was found.", "https://psych.uw.edu/people/2731"),
    "B052": ("The rights holder for Michael Rutter", "Published studies say they obtained permission.", "https://www.e-mjm.org/1996/v51n2/Schizophrenic_Parents.pdf"),
    "B053": ("Michelle Shiota", "No public statement of permission was found.", "https://search.asu.edu/profile/977684"),
    "B054": ("William Krenzer", "Published studies say they obtained permission.", "https://link.springer.com/article/10.1007/s12144-022-02808-6"),
    "B057": ("NORC at the University of Chicago", "It is copyrighted, and permission is requested from NORC.", "https://www.norc.org/terms-conditions.html"),
    "B058": ("The American Psychological Association", "Electronic use needs the publisher's permission.", "https://eprovide.mapi-trust.org/instruments/positive-and-negative-affect-schedule"),
    "B059": ("Edmund R. Thompson", "The author's permission covers academic research only.", "https://static1.squarespace.com/static/5deab5a49f9b232bd0dea919/t/67b9291e0d31276b46c40a59/1740187934882/I-PANAS-SF+ScoringGuide.pdf"),
    "B061": ("Mapi Research Trust", "Permission is requested through Mapi Research Trust.", "https://www.cmu.edu/common-cold-project/measures-by-study/psychological-and-social-constructs/stress-measures/"),
    "B062": ("Mapi Research Trust", "Permission is requested through Mapi Research Trust.", "https://www.cmu.edu/common-cold-project/measures-by-study/psychological-and-social-constructs/stress-measures/"),
    "B063": ("Mapi Research Trust", "Permission is requested through Mapi Research Trust.", "https://www.cmu.edu/common-cold-project/measures-by-study/psychological-and-social-constructs/stress-measures/"),
    "B064": ("The Center for Self-Determination Theory", "The owner's permission covers academic research only.", "https://selfdeterminationtheory.org/questionnaires/"),
    "B065": ("The Center for Self-Determination Theory", "The owner's permission covers academic research only.", "https://selfdeterminationtheory.org/questionnaires/"),
    "B067": ("Carol Ryff", "The author asks users to send a request.", "https://www.cmu.edu/common-cold-project/measures-by-study/psychological-and-social-constructs/social-relations"),
    "B068": ("Terry Hartig", "No public statement of permission was found.", "https://iaap-journals.onlinelibrary.wiley.com/doi/abs/10.1111/j.1758-0854.2011.01051.x"),
    "B070": ("The University of Michigan", "Free use is reported by others, but the university's own terms were not found.", "https://eric.ed.gov/?id=ed338122"),
    "B072": ("Rick Crandall", "It is copyrighted, and permission comes from the author.", "https://www.scribd.com/document/396683369/7573-MHI-Appendix-E-S-T-pdf"),
    "B073": ("Samuel Melamed", "Use is free after sending the author details of the study.", "https://www.mta.ac.il/wp-content/uploads/2024/08/SMVM-web.pdf"),
    "B076": ("Chad Harms and Frank Biocca", "No public statement of permission was found.", "https://web-archive.southampton.ac.uk/cogprints.org/6743/1/2002_guide_netminds_measure.pdf"),
    "B078": ("Richard M. Lee", "The author asks that it not be given to others without permission.", "https://www.scribd.com/document/758019959/Social-Connectedness-Scale"),
    "B079": ("Jeremy Bailenson", "The author's own terms were not found.", "https://vhil.stanford.edu/vhil-presence-scale"),
    "B081": ("Michelle Shiota", "No public statement of permission was found.", "https://search.asu.edu/profile/977684"),
    "B082": ("Timothy Judge", "No public statement of permission was found.", "https://fisher.osu.edu/people/judge.56"),
    "B091": ("Christian Gold", "The public project page lists no license.", "https://osf.io/mjpqa"),
    "B093": ("Frank Russo", "The journal asks for permission to reproduce it.", "https://journals.sagepub.com/doi/10.1177/0305735611422508"),
    "B094": ("Shelley Carson", "No public statement of permission was found.", "https://hub.salford.ac.uk/psytech/2021/08/06/creative-achievement-questionnaire-caq/"),
    "B096": ("Suzanne Haeyen and Veronika Huta", "The questions in our copy need correcting, and changed versions are not allowed.", "https://pmc.ncbi.nlm.nih.gov/articles/PMC5836990/"),
    "B101": ("Harvey Skinner", "This version was adapted, and its source is not confirmed.", "https://www.ncbi.nlm.nih.gov/books/NBK64190/"),
    "B104": ("Tomas Chamorro-Premuzic and the British Psychological Society", "The publisher does not allow it on the internet without permission.", "https://www.scribd.com/document/257532862/Personality-and-Music"),
    "B105": ("Maria Newton", "No public statement of permission was found.", "https://people.utah.edu/basic.hml?eid=44794981"),
    "B107": ("The SONG Initiative", "No public statement of permission was found.", "https://songinitiative.org/contact/"),
    "B110": ("Wiley and the British Psychological Society", "Published copies say they were reproduced with the publisher's permission.", "https://pmc.ncbi.nlm.nih.gov/articles/PMC10044453/"),
    "B112": ("Elizabeth Zelinski", "No public statement of permission was found.", "https://dornsife.usc.edu/profile/elizabeth-zelinski/"),
    "B117": ("Stoelting", "The publisher's written permission is required.", "https://stoeltingco.com/Psychological/media/IAT_web_sample.pdf"),
    "B119": ("Stoelting", "It appears to come from a published test that needs a license.", "https://netaddiction.com/self-tests/"),
    "B120": ("NORC at the University of Chicago", "No public statement of permission was found.", "https://www.norc.org/terms-conditions.html"),
    "B122": ("Holly Prigerson", "The author's own terms were not found.", "https://scholars.weill.cornell.edu/holly-g-prigerson"),
    "B125": ("Tuva Øktedalen", "No public statement of permission was found.", "https://www.nkvts.no/english/employee/oktedalen-tuva/"),
    "B127": ("Chris Brewin", "The author's own terms were not found.", "https://www.ptsd.va.gov/professional/assessment/screens/tsq.asp"),
    "B131": ("The Center for Self-Determination Theory", "The owner's permission covers academic research only.", "https://selfdeterminationtheory.org/subjective-vitality-scales/"),
}

# Instruments whose terms WERE checked and which may be shown, with any
# condition. B001 and B002 were written by the lab. Every
# other questionnaire must be in one of these two lists, or the import stops.
CHECKED = {
    "B004": ("Creative Commons license. The source must be credited.", "https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0307107"),
    "B007": ("No permission is required.", "https://www.phqscreeners.com/select-screener"),
    "B008": ("Public domain.", "https://www.apa.org/depression-guideline/assessment"),
    "B011": ("Public domain.", "https://archive.cdc.gov/www_cdc_gov/hrqol/faqs.htm"),
    "B013": ("No permission is required.", "https://www.phqscreeners.com/select-screener"),
    "B014": ("Free for noncommercial use.", "https://www.rand.org/health/surveys/kdqol.html"),
    "B023": ("No permission is needed. Credit is required.", "https://peplab.web.unc.edu/wp-content/uploads/sites/18901/2018/11/MHC-SFoverview.pdf"),
    "B024": ("Public domain.", "https://docslib.org/doc/13714011/multidimensional-students-life-satisfaction-scale-introduction-and-rationale"),
    "B025": ("Placed in the public domain by its authors.", "https://www.scispace.com/pdf/the-oxford-happiness-questionnaire-a-compact-scale-for-the-3iwygsrcg1.pdf"),
    "B029": ("Free for researchers without permission. Credit is required.", "https://eddiener.com/satisfaction-with-life-scale-swls/"),
    "B041": ("Exact copies may be given away. The copyright notice must be shown.", "http://www.igroup.org/pq/ipq/items.php"),
    "B045": ("The authors invite researchers to use and adapt it.", "https://matthewlombard.com/research/p2_ab.html"),
    "B047": ("No permission is needed. It must be cited.", "https://www.veale.co.uk/scales/"),
    "B048": ("No permission is required.", "https://www.phenxtoolkit.org/protocols/view/650201"),
    "B050": ("Free for noncommercial use.", "https://www.phenxtoolkit.org/protocols/view/180502"),
    "B055": ("Creative Commons license. The source must be credited.", "https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0314469"),
    "B066": ("The authors invite others to use it.", "https://casp19.com/background/"),
    "B069": ("No permission is needed. The author's family would like to hear how it is used.", "https://socy.umd.edu/about-us/using-rosenberg-self-esteem-scale"),
    "B071": ("Freely available under the Open Government Licence. The Office for National Statistics must be credited.", "https://www.ons.gov.uk/peoplepopulationandcommunity/wellbeing/methodologies/surveysusingthe4officefornationalstatisticspersonalwellbeingquestions"),
    "B074": ("Public domain.", "https://case.edu/medicine/wellness-pathway/sites/default/files/2018-05/MAAS%20trait%20research-ready%20+%20intro.pdf"),
    "B075": ("Free for noncommercial research and education. It must be cited.", "https://www.jennifercrocker.com/research-measures"),
    "B077": ("The author's guide grants permission for all noncommercial use.", "https://drive.google.com/file/d/1Qr_eSgSqdYAix-ofI_MHZfxSxMtxQrv9/view?usp=sharing"),
    "B084": ("Creative Commons license, noncommercial. The World Health Organization must be credited.", "https://cdn-dev-cms.who.int/media-dev/docs/default-source/mental-health/who-5_english-original4da539d6ed4b4938"),
    "B085": ("Free for research and noncommercial use. Credit is required.", "https://www.peggykern.org/questionnaires.html"),
    "B087": ("Free for noncommercial research without permission.", "https://pages.ucsd.edu/~memccullough/gratitude/GQ-6-scoring-interp.pdf"),
    "B088": ("Free for noncommercial use without permission. It must be cited.", "https://www.michaelfsteger.com/mlq"),
    "B089": ("Free to use. The copyright line must be shown.", "https://www.westmont.edu/_migrated-binaries/sites/default/files/users/user401/English%20SWBS.pdf"),
    "B092": ("Creative Commons license. The source must be credited.", "https://pmc.ncbi.nlm.nih.gov/articles/PMC5907452/"),
    "B095": ("Creative Commons license. The source must be credited.", "https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0211362"),
    "B097": ("Public domain for noncommercial use.", "https://auditscreen.org/about/faqs"),
    "B098": ("Free for noncommercial use. The author must be credited.", "https://www.phenxtoolkit.org/protocols/view/510204"),
    "B099": ("May be printed without permission for nonprofit use.", "https://concussionsontario.org/sites/default/files/2023-03/appendix-8-5.pdf"),
    "B100": ("Public domain. No permission is required.", "https://www.parinc.com/docs/default-source/product-resources/mast_sample-report.pdf?sfvrsn=3c151bde_10"),
    "B102": ("May be reproduced without permission.", "https://cde.nida.nih.gov/instrument/d7c0b0f5-b865-e4de-e040-bb89ad43202b"),
    "B103": ("May be reproduced for noncommercial use.", "https://adai.uw.edu/mcacp/docs/assist.pdf"),
    "B106": ("Creative Commons license. The source must be credited.", "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4372397/pdf/pone.0122866.pdf"),
    "B108": ("Creative Commons license, noncommercial. The source must be credited.", "https://rennes-sb.hal.science/hal-02159315v1/document"),
    "B111": ("Free for nonprofit research. It must be cited.", "https://www.ed.ac.uk/ppls/psychology/research/facilities/philosophy-and-psychology-library/psychological-tests/prmq"),
    "B113": ("Free for noncommercial use without permission.", "https://www.baycrest.org/wp-content/uploads/2025/12/MMQ-Manual-2018_ebook.pdf"),
    "B114": ("Free for noncommercial use without permission.", "https://www.baycrest.org/wp-content/uploads/2025/12/MMQ-Manual-2018_ebook.pdf"),
    "B115": ("Free for noncommercial use without permission.", "https://www.baycrest.org/wp-content/uploads/2025/12/MMQ-Manual-2018_ebook.pdf"),
    "B116": ("May be freely used by researchers.", "https://pmc.ncbi.nlm.nih.gov/articles/PMC4584995/"),
    "B121": ("Public domain.", "https://stanford.edu/~yesavage/GDS.html"),
    "B123": ("Creative Commons license. The source must be credited.", "https://pmc.ncbi.nlm.nih.gov/articles/PMC4431999/"),
    "B124": ("Public domain.", "https://www.ptsd.va.gov/professional/assessment/screens/pc-ptsd.asp"),
    "B126": ("Public domain.", "https://frankputnam.com/wp-content/uploads/2025/11/DES_Instructions.pdf"),
    "B128": ("Public domain.", "https://www.ptsd.va.gov/Professional/Assessment/Adult-Sr/Ptsd-Checklist.Asp"),
    "B130": ("The authors permit general research use. Credit is required.", "https://scholars.unh.edu/personality_lab/12/"),
    "B132": ("Free for noncommercial use. It must be cited.", "https://hfh.fas.harvard.edu/contact"),
}

# A copyright line that must appear with the instrument.
NOTICE = {"B089": "Spiritual Well-Being Scale. Copyright Craig W. Ellison and Raymond F. Paloutzian.",
          "B041": "igroup presence questionnaire (IPQ). Copyright igroup project consortium. www.igroup.org"}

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
