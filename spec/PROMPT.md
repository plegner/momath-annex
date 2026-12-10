# Creating a Digital Annex exhibit — brief for AI agents

Use this brief to create or revise an exhibit in this repository. It covers research, pedagogy,
design and mathematical quality. [AGENTS.md](../AGENTS.md) covers the mechanics of the repo; read
both before you start.

> **Status:** working draft, adapted from the brief used for the standalone ZIP prototypes.
> Sections marked _(placeholder)_ will be expanded by the MoMath team.

## How to use this brief

Start a session in this repo and ask, for example:

> Read PROMPT.md. Create a new exhibit `square-wheels` about the _Square-Wheeled Tricycle_.
> Mathematical insight to emphasise: the road must be built from inverted catenaries.

Or, to revise one:

> Read PROMPT.md. In `global-golf`, add a guided-discovery step that compares two holes.

Fill in what you know; the agent researches the rest:

- **Exhibit slug and title:**
- **Physical exhibit it companions (if any):**
- **Mathematical insight to emphasise:**
- **Requested changes or emphasis:**
- **Reference exhibits to borrow patterns from:** (e.g. the lab card in `coaster-rollers`)

## 1. Research before you design

Explore the web for substantive content about the exhibit and its mathematics before choosing the
explanation, interaction and challenges.

- Start with MoMath's exhibit directory, <https://momath.org/explore/exhibits/>, and search
  <https://momath.org/> for exhibit descriptions, educator resources, activity sheets, talks and
  videos. Search the Math Midway resources at <https://mathmidway.org/>, including facilitator and
  training guides. Distinguish historical material from the current exhibit.
- Research complementary explanations, videos, interactives, making activities and places to
  visit. Read or watch what you cite; don't rely on search snippets.
- Establish what visitors actually do at the exhibit, the relationship an online visitor could
  discover, which action would reveal it, and what explains it.
- Verify mathematical claims and challenge examples independently. Distinguish verified exhibit
  facts, your own proposed extensions and unresolved questions. Don't invent physical exhibit
  details; label conservative assumptions.
- For a new exhibit proposal, research prior art and credit the original creators and licences.
- Record sources in the page's _Go further_ section and in the pull request description.

## 2. Purpose and editorial direction

The Digital Annex is a set of outstanding interactive companions to selected MoMath exhibits. Each
should deepen a museum visit (a QR-linked mobile route) and stand on its own for visitors,
families and classrooms anywhere.

Every page should **invite a prediction, make the result visible, help the visitor understand why
it happened, and offer a meaningful next question.** It is a genuine mathematical experience, not
a description of an exhibit or a list of links.

The shared visitor grammar: _Guided discovery_; _Explore & experiment_; a topic-specific _Create_
or _Design_ stage (only when it fits, e.g. "Design a roller"); _Questions to ponder_; _Why it
works_; _Go further_. _At the exhibit_ and _For educators & families_ are contextual routes, not
compulsory stages.

Use clear, direct, mathematically specific language. Let each topic keep its own character inside
the shared MoMath system.

## 3. Visual direction

The design system is already implemented: use the shared components and Tailwind tokens rather
than restyling.

- **Gotham** everywhere (loaded in `../app/layout.tsx`). Never add another typeface.
- White background, generous spacing, dark readable text, restrained pale panels.
- The four **MoMath colours** only: red `#8B0028`, yellow `#D69A11`, green `#1E7537`, blue
  `#074785` (Tailwind `red`, `yellow`, `green`, `blue` and their `-50` tints).
- A question-led opening with exhibit imagery, plain section headings and a sticky in-page nav.
- **Keep it simple.** No eyebrow labels or decorative kickers. Don't write instructions the UI already makes obvious (e.g. "Pick a question").
- Comfortable touch targets; layouts that stack naturally on phones.
- Icons should resemble the implemented mathematical objects and be reused consistently.
- Remove decoration and controls that compete with the mathematical question.
- Label photorealistic mockups as AI-generated concept renderings, and product ideas as concepts.

## 4. Page structure

A flexible structure; don't include a section just to fill the template. The template
(`../app/exhibit/template/page.tsx`) shows each section with the matching component.

|     | Section                                                                                                                                    | Component                         |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------- |
| A   | **Exhibit opener**: the exhibit name, a tagline with one inviting question, a short description, a strong image, all set in `exhibit.json` | `ExhibitHero`                     |
| B   | **At the exhibit**: notice, predict, try, ask (for QR visitors) _(placeholder: component to come)_                                         | `Section`                         |
| C   | **Central experience**: guided discovery, then explore & experiment, then create (if it fits)                                              | `Section` + `LabCard`             |
| C4  | **Questions to ponder**: try it, hint, answer with reason, extension                                                                       | `Ponder`                          |
| D   | **Why it works**: intuition, mechanism, deeper view; at least one proof or proof sketch; a short human history                             | `WhyItWorks`, `Panel`, `Timeline` |
| E   | **For educators & families**: one excellent investigation, curriculum links, misconceptions                                                | `MakeCard`                        |
| F   | **Take the idea home**: only with a genuine mathematical connection; label concepts                                                        | `MakeCard` + `ConceptBadge`       |
| G   | **Go further**: every resource says what it contributes; date news and research                                                            | `ResourceGrid`                    |

Throughout: keep the object, controls and result together on laptop and phone; make the next
action obvious; use progressive disclosure; support touch, mouse, keyboard, readable contrast and
reduced motion.

### Pedagogy _(placeholder)_

- Prediction before action; feedback that compares the prediction with the result.
- One idea per stage; each control must serve the learning goal.
- Make the invariant visible: show what changes and what stays the same.
- Separate evidence (numerical checks, animations) from proof.
- Offer a next question that extends rather than repeats.

## 5. Mathematical and functional quality

- **The interactive must calculate the mathematics it claims to show.** Keep it in `math.ts` and
  check representative examples and edge cases (a quick `node --experimental-strip-types` script
  is enough). Make sure explanations, labels, diagrams and readouts agree.
- Distinguish ideal mathematical objects from finite models and numerical approximations when it
  affects understanding (a cut through the tip of a finite cone gives a triangle because the base
  supplies the third edge).
- Use mathematical names that match the construction. In _Coaster Rollers_, a rotated Reuleaux
  triangle and a Meissner tetrahedron are different objects; pentagonal and heptagonal sources are
  rotated Reuleaux polygons, not "Meissner pentagons".
- Verify the exact claim behind each Ponder answer. Constant width does not keep a central axle
  level. A regular hexagonal cube section is not the largest section. A pentagonal cube section
  cannot be a regular pentagon.
- Downloads must be real, usable files. For STL files, use explicit units and check closed
  surfaces, orientation and dimensions; distinguish computational validation from a print test.
- For AI-related exhibits, distinguish working inference, genuine training and illustrative
  animation; predictions must come from the implemented model, and training controls must really
  update weights. Credit source models and data, and keep visitor drawings local.

## 6. Technical delivery (in this repo)

Exhibits are pages in this Next.js app, not standalone ZIPs.

- Create the exhibit by copying the `template` folders, and keep everything it owns in
  `app/exhibit/<slug>/` and `public/exhibits/<slug>/`.
- Compose the page and build the interactive from `@/components`. Don't edit shared components or `../app/globals.css` in an
  exhibit change; propose shared changes separately.
- Keep visitor-facing words used by scripts in `strings.ts`, apart from the mathematics, ready
  for translation.
- Bundle assets locally under `public/exhibits/<slug>/`. External videos and pages open in a new
  tab; never bypass a host's embedding restrictions.
- Keep planning notes and maintainer instructions out of visitor-facing pages.
- Before you hand over: `npm run format`, `npm run lint`, `npm run build`, and a manual check in a desktop and a
  phone-sized window, with the keyboard, and with reduced motion. Say which checks you could not
  run.

## 7. How to proceed

1. Read this brief, AGENTS.md, and the template and an existing exhibit for patterns.
2. Research (section 1). Then state briefly: the relationship visitors should discover, the action
   and observation that reveal it, the proposed scope, and a few sources with what each
   contributes.
3. Build a complete first version without waiting for approval of routine design choices. Ask
   only when a missing decision would materially change the result.
4. Check the mathematics, interactions, downloads, links and responsive layout.
5. Open a pull request (or hand back) with: what works, what is a concept, what was checked, what
   to review first, sources and credits.
6. Include a short review plan for a mathematician and a few families or educators: ask visitors
   to predict a new case, describe what changed or stayed fixed, and explain why. A working
   prototype has not yet demonstrated learning; describe user testing as proposed unless it was
   done.

Never publish or deploy. Before public release, the museum signs off on branding and content and
reviews font and media permissions.
