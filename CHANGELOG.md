# Changes

## 1.3.1 (December 31, 2026)

- The Exercise Dependence Scale has a total from 30 to 210: the sum of its 30 questions, each answered 1 to 7. The total is the lab's choice. Published levels are for a 21-question version, so none is shown. 48 of the 51 available questionnaires now have scores.
- A long result word no longer runs past the edge of a phone screen.
- Saved answers did not change.

## 1.3.0 (December 31, 2026)

- People now see their scores on the last page of the survey, with the range and any published level. The scores are worked out on their device.
- The Social Connectedness screener has a total from 3 to 15: the sum of its three answers, with the loneliness question turned around. The total is the lab's choice, not the authors'. 47 of the 51 available questionnaires now have scores.
- Saved answers did not change.

## 1.2.0 (December 31, 2026)

- The Results page now scores 46 of the 51 available questionnaires. Scores follow the answers of each questionnaire in the table, with the published level where there is one. See `docs/SCORING.md`.
- The codebook describes the scores.
- Saved answers did not change. Files from earlier versions can be scored too.
- New files: `js/scoring-keys.js`, `js/scoring.js`, `tools/write_scoring_doc.mjs`, `tests/scoring.test.mjs`, and `docs/SCORING.md`.

## 1.1.0 (December 31, 2026)

- Questions that share answers are now shown as a matrix, on computers and on phones: one row for each item and one column for each answer. See `matrices` in `js/engine.js` and `matrix` in `js/render.js`.
- Neighboring questions with the same answers share one matrix. Names, answer numbers, wording, and order did not change.
- The published terms of all 132 questionnaires were checked. 51 are available. The other 81 are listed as waiting for permission, with no live link and no wording in the public files. See `docs/RIGHTS.md`.
- The standard questionnaires are now the Color Grid and the Social Connectedness Scale-Screener.
- The browser test now also fails if a matrix heading is cut off.

## 1.0.0 (December 31, 2026)

First version outside Qualtrics.

- Intake survey, survey page, questionnaire list, and results page.
- All 132 questionnaires converted. The wording of 19 is held until permission is recorded.
- Optional private storage in Google Sheets.
- Answer numbers corrected, listed in `docs/CHECKS.md`.
