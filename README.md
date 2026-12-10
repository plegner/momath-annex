<img src="public/brand/annex-logo.svg" alt="MoMath Digital Annex" width="240">

# MoMath Digital Annex

Interactive digital exhibits from the National Museum of Mathematics in New York. **Private concept preview!**

## Getting started

You need Node.js 20.9 or later. Start a local development server with these two commands:

```bash
npm install
npm run dev        # http://localhost:3000
```

All exhibits live in a folder in the `app/exhibit` directory. To add a new exhibit, simply copy the `template` folder. Any illustrations for that exhibit (e.g. the thumbnail image) should go in the corresponding folder in `public/exhibits`.

Every exhibit folder needs to contain at least these two files:

- `exhibit.json`: title, tagline, description, accent, image, note, status: drives the hero, tile and metadata
- `page.tsx`: the HTML page, composed from shared sections, and using lots of shared components

Use [PROMPT.md](spec/PROMPT.md) to generate new exhibits using AI agents, including the full editorial, pedagogical and design brief.
