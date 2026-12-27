# Kayas Portfolio Workbench

Developer portfolio for [Ayan Salmani](https://github.com/kayas881) (`kayas881`).  
Vite + React site with a recruiter overview, an engineering workbench, and a system topology view.

Project cards are compiled from each project folder’s `project.json`. The generated catalog supplies the same project records to the landing page, workbench and topology views.

The landing page selects its lead projects by ID. The compiler still uses `featuredPriority` for the shared catalog. Share a project with `?project=<slug>`. When editing a project record, run the compiler and check the direct URL, its media and its source links in the workbench.

## Stack

- React 18 + TypeScript
- Vite 6
- Tailwind CSS
- Framer Motion

## Setup

```bash
npm install
npm run dev
```

The compile step runs automatically before `dev` and `build`.

```bash
npm run compile   # refresh src/data/projects.generated.json and public/projects
npm run build     # production build
npm run preview   # serve dist/
```

## Layout

```
src/                 App, views, and UI
public/              Favicon, résumé PDF, compiled project media
scripts/             Project compiler and regression tests
resume/              Editable Markdown, PDF renderer and reviewed PDF
assets/              Portrait source files
project-schema.json  Shared project metadata schema

college chatbot/
cpi-research/
dental system management/
elevenlabs-cli/
gymnos/
heardcheck/
Kayas-assistant/
kayas-watch/
numerical-asr-fidelity/
raceos/
speaking-up-in-time/
Wangp-new-kaggle/
```

Each project folder holds `project.json` plus that project’s screenshots or walkthrough media. Edit those inputs and use [the schema](project-schema.json) when adding fields. [The compiler](scripts/compile-projects.mjs) checks the records, copies referenced media into `public/projects/` and writes [the generated catalog](src/data/projects.generated.json). Regenerate the catalog after editing the inputs, then open the case’s direct link and check its media in the landing page and workbench.

## Résumé and research materials

Edit [the résumé source](resume/Ayan-Salmani-Resume.md) and run `python resume/render.py` with Python 3.11 and PyMuPDF installed. Review the one-page PDF in `resume/` before copying it to `public/Ayan-Salmani-Resume.pdf`. The build serves the public copy directly.

The [CPI project](cpi-research/project.json) uses the optional `artifacts` array for HTTPS links to the technical report and datasets. Its gallery contains the published figures, first report page and collection preview. The human speech dataset contains 48 primary recordings from one speaker across 12 problem groups and four reserved retakes. Only the 48 primary recordings entered the evaluation. The retakes have no independent listening judgments. Keep audio, annotations and experiment files outside the portfolio.

## Deploy

This is a static Vite app. On Vercel, import the repo and use the default Vite settings (`npm run build`, output `dist`). No serverless functions or Fluid CPU are required.
