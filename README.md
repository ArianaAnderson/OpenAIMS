# Open AIMS

Open AIMS builds surveys that measure how the arts affect people. Someone fills in an intake survey about their study, and Open AIMS makes a survey with only the questionnaires they chose. It used to run on Qualtrics. It now runs in a web browser and needs no survey account.

- **Website:** https://arianaanderson.github.io/OpenAIMS/
- **Intake survey:** https://arianaanderson.github.io/OpenAIMS/intake.html
- **Contact:** ariana.anderson.ucla@gmail.com

**Status: ready for testing, not yet for real participants.** First set up storage, confirm permissions, and get ethics approval. See [Before collecting data](#before-collecting-data).

## How it works

1. The intake survey (`intake.html`) asks about the study, then which areas and questionnaires to include.
2. It makes a link. The link itself carries the choices, so no account or server is needed.
3. The link opens `survey.html`, which shows only those questionnaires, in the order of the master survey.
4. The answers are saved in a private Google Sheet, if one is connected. If not, each person downloads a file, and `results.html` combines the files into one table.

| In Qualtrics | Here |
|---|---|
| Intake survey | `intake.html` |
| Master survey with 132 blocks | `data/catalog.json` and `data/instruments/` |
| `Use_B001` to `Use_B132`, passed through the API | The `s=` part of the survey link |
| Block and question display logic | `show_if` rules, applied by `js/engine.js` |
| Response database | A private Google Sheet, run by `storage/Code.gs` |
| Data export | `results.html`, with a codebook |

## Every file and its purpose

**Pages**

| File | Purpose |
|---|---|
| `index.html` | Home page, with the link that starts the intake survey |
| `intake.html` | Intake survey |
| `survey.html` | The survey that participants take |
| `instruments.html` | List of all 132 questionnaires, with search |
| `results.html` | Combines participants' files, adds scores, makes codebooks, and gets stored responses |

**Code for the pages**

| File | Purpose |
|---|---|
| `js/config.js` | Settings: storage address, version, contact. The only file to edit during setup |
| `js/engine.js` | The rules: links, skip rules, matrices, pages, result columns, codebook, safety questions |
| `js/render.js` | Draws each kind of question, including the matrices and the Color Grid |
| `js/survey.js` | Runs the survey from introduction to saving, then shows the person's scores |
| `js/intake.js` | Runs the intake survey |
| `js/instruments.js` | Runs the questionnaire list |
| `js/results.js` | Runs the results page |
| `js/scoring-keys.js` | How each questionnaire is scored: items, reversals, levels, and sources |
| `js/scoring.js` | Does the scoring, using those keys |
| `js/home.js` | Runs the home page |
| `js/storage.js` | Sends requests to the study storage |
| `js/common.js` | Small helpers that every page uses |
| `css/style.css` | The look of every page |

**Questionnaires**

| File | Purpose |
|---|---|
| `data/catalog.json` | Name, area, description, and length of all 132 questionnaires |
| `data/instruments/B###.json` | The questions of one questionnaire. There are 51 of these. The other 81 are waiting for permission, so their wording is not here |

**Storage**

| File | Purpose |
|---|---|
| `storage/Code.gs` | Script for the private Google Sheet: saves responses and protects them with a key |

**Tools for updating from Qualtrics**

| File | Purpose |
|---|---|
| `tools/import_qualtrics.py` | Turns the Qualtrics files into `data/` and writes three of the documents below |
| `tools/import.sh` | Runs the import |
| `tools/corrections.py` | Every correction and every permission decision, with the reason |
| `tools/write_scoring_doc.mjs` | Writes `docs/SCORING.md` from the scoring keys |

**Tests**

| File | Purpose |
|---|---|
| `tests/engine.test.mjs` | Checks all questionnaires, skip rules, links, and saved files |
| `tests/scoring.test.mjs` | Checks every score against examples worked out by hand |
| `tests/storage.test.mjs` | Checks the storage script |
| `tests/fake-google.mjs` | Stand-in for Google Sheets, used by the tests |
| `tests/browser.mjs` | Makes, takes, and saves surveys in a real browser, at desktop and phone sizes |
| `package.json` | Short names for the test commands |

**Documents**

| File | Purpose |
|---|---|
| `README.md` | This file |
| `LICENSE.md` | Terms of use |
| `CHANGELOG.md` | What changed in each version |
| `docs/STORAGE_SETUP.md` | How to connect a private Google Sheet |
| `docs/SCORING.md` | How each questionnaire is scored, with the published source |
| `docs/CHECKS.md` | Errors found in the Qualtrics version, and questions for the lab |
| `docs/CODING_CHANGES.csv` | Old and new number of every answer whose code changed |
| `docs/RIGHTS.md` | What is known about permission for each questionnaire |

**Images and fonts**

| File | Purpose |
|---|---|
| `images/color-grid.webp` | Color Grid background |
| `images/standard-drinks.webp` | Standard drink sizes, shown with an alcohol questionnaire |
| `images/icon.svg` | Icon in the browser tab |
| `fonts/*.woff2`, `fonts/LICENSE.txt` | Newsreader and Public Sans, with their open licenses. Kept here so that taking a survey contacts no font company |
| `.nojekyll` | Empty file that tells GitHub to publish the files as they are |
| `.gitignore` | Keeps Qualtrics files, private wording, and data out of this repository |

## Test it

**On the website:** open the [intake survey](https://arianaanderson.github.io/OpenAIMS/intake.html), make a survey, and take it with made-up answers.

**On your computer:** the pages must come from a web server. Opening them by double-clicking does not work.

```
python3 -m http.server 8000      then open http://localhost:8000
npm test                         checks the rules, data, and storage script
node tests/browser.mjs           checks the pages (see the top of that file)
```

## Before collecting data

1. **Read [`docs/CHECKS.md`](docs/CHECKS.md).** Three questionnaires saved wrong numbers in Qualtrics, which affects past data.
2. **Confirm permission** for each questionnaire you use. See [`docs/RIGHTS.md`](docs/RIGHTS.md).
3. **Set up storage** with [`docs/STORAGE_SETUP.md`](docs/STORAGE_SETUP.md), in an account your institution approves for participant data.
4. **Get ethics approval,** and put the approved wording in the intake survey's "Introduction" box.
5. **Plan for risk answers.** The survey shows crisis contacts, but it alerts no one.

The Results page adds scores for 48 of the 51 available questionnaires, using published rules where there are any. The saved answers are never changed. [docs/SCORING.md](docs/SCORING.md) gives each rule, its source, and why three have no score. People also see their own scores on the last page of the survey.

## Change something

- **Change a scoring rule:** edit `js/scoring-keys.js`, then run `node tools/write_scoring_doc.mjs` and `npm test`. If an answer number changes, check the scoring key of that questionnaire too.
- **Fix a question or an answer number:** edit `tools/corrections.py`, then run `sh tools/import.sh FOLDER`, where FOLDER holds the two Qualtrics files. Do not edit `data/` by hand, because the next import replaces it.
- **Release a questionnaire after getting permission:** remove its line from `HELD` in `tools/corrections.py` and run the import. Do this only if the permission covers a public website. Otherwise use the storage method in `docs/STORAGE_SETUP.md`.

## Credits

Open AIMS (Arts Impact Measurement System) comes from the Laboratory of Computational Neuropsychology at UCLA. It was developed in a [National Endowment for the Arts Research Lab](https://www.arts.gov/initiatives/nea-research-labs/all-nea-research-labs) led by Ariana Anderson and Robert Bilder. Each questionnaire belongs to its authors.
