# SDP Practice Exam (Angular)

Practice app for the SAFe DevOps Practitioner exam, in the look of the e-book series. Sibling project of `psm1-exam`.

- 135 questions: 10 situation questions written for this app and 125 term questions generated from the refresher of the book series; each run draws 45
- 90-minute timer, bookmarks, free navigation, review list, result by area, 73 % pass mark
- Default: the correct answer and an explanation appear right after each question; switch it off on the start page for a realistic exam
- Exam data (number of questions, time, pass mark, tips): `src/app/exam.config.ts`

## Open in WebStorm

*File → Open…* and choose this folder, then `npm install`. Run configurations: **Start (ng serve)**, **Angular Application** (debug), **Build**.

## Run from the terminal

```bash
npm install
npx ng serve --open
```

## Online

Every push to `main` builds the app and deploys it to GitHub Pages (workflow `.github/workflows/deploy.yml`):
https://bojanantonovic.github.io/sdp-exam/ – in the repository settings, *Pages → Source* must be set to «GitHub Actions».

## Notes

Independent practice app, not affiliated with Scaled Agile, Inc. SAFe and Scaled Agile Framework are registered trademarks of Scaled Agile, Inc.. The questions are not questions from the real exam.
