---
name: Spaghetti Bytes
description: A building-block set for long technical reads that don't take themselves too seriously
colors:
  putty: "#DFD9CB"
  putty-deep: "#D3CCBC"
  putty-shade: "#C4BCAA"
  ink: "#1E1E16"
  ink-muted: "#4A4840"
  chalk: "#E9E4D6"
  charcoal: "#1C1B16"
  charcoal-raised: "#24231C"
  charcoal-shade: "#302E25"
  chalk-muted: "#B5AE9C"
  action-red: "#C94143"
  link-red: "#A82B28"
  link-red-dark: "#F08A85"
  logo-red: "#D8494B"
  block-yellow: "#EAB73A"
  block-blue: "#3E94AD"
  block-green: "#64A552"
  code-surface: "#1E1E16"
typography:
  display:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "clamp(2.6rem, 6vw, 4.5rem)"
    fontWeight: 800
    lineHeight: 1.04
    letterSpacing: "-0.02em"
    fontVariation: "'wdth' 108"
  headline:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.25
  body:
    fontFamily: "Atkinson Hyperlegible Next Variable, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.7
  label:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "0.7rem"
    fontWeight: 800
    letterSpacing: "0.025em"
    fontVariation: "'wdth' 125"
  spec:
    fontFamily: "Atkinson Hyperlegible Next Variable, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    fontFeature: "'tnum'"
  code:
    fontFamily: "JetBrains Mono Variable, ui-monospace, monospace"
    fontSize: "0.875rem"
    lineHeight: 1.6
rounded:
  block: "0.375rem"
  brick: "3px"
spacing:
  page-x: "1.25rem"
  page-x-md: "2rem"
  block-pad: "1.25rem"
  block-pad-lg: "2rem"
  section: "5rem"
  section-md: "7rem"
components:
  button-action:
    backgroundColor: "{colors.action-red}"
    textColor: "#FFFFFF"
    rounded: "{rounded.block}"
    padding: "0 1.25rem"
    height: "2.75rem"
  button-neutral:
    backgroundColor: "{colors.putty}"
    textColor: "{colors.ink}"
    rounded: "{rounded.block}"
    padding: "0 1.25rem"
    height: "2.75rem"
  post-block-ai:
    backgroundColor: "{colors.block-yellow}"
    textColor: "{colors.ink}"
    rounded: "{rounded.block}"
    padding: "{spacing.block-pad}"
  post-block-data:
    backgroundColor: "{colors.block-blue}"
    textColor: "{colors.ink}"
    rounded: "{rounded.block}"
    padding: "{spacing.block-pad}"
  post-block-craft:
    backgroundColor: "{colors.block-green}"
    textColor: "{colors.ink}"
    rounded: "{rounded.block}"
    padding: "{spacing.block-pad}"
  input:
    backgroundColor: "{colors.putty}"
    textColor: "{colors.ink}"
    rounded: "{rounded.block}"
    padding: "0 0.75rem"
    height: "2.75rem"
  nav-current:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.putty}"
    rounded: "{rounded.block}"
    height: "2.5rem"
---

# Design System: Spaghetti Bytes

## Overview

**Creative North Star: "The Building-Block Set"**

The site is a box of construction blocks drawn from the logo: an isometric stack of red, yellow, blue and green slabs on a putty baseplate. Every surface is a block with an ink outline and a hard extruded shadow, so the page reads like pieces laid on a table. Posts are pieces of the set (numbered, colour-coded by topic), goals are towers of bricks, and the reading column is the one place nothing moves.

The voice sits between a lab notebook and a toy box: serious about the technical content, unserious about itself. Play comes from the material (flat colour, chunky type, bricks) and from the copy, never from decoration or motion. Density is generous; one idea per section.

Rejected on purpose: gradient text, glassmorphism, soft drop shadows, emoji used as icons, floating buttons, eyebrow labels above headings, and entrance animations on reading surfaces.

**Key Characteristics:**
- Putty baseplate (charcoal at night), ink outlines, 4px hard extrusion
- Four flat colours from the logo, each with one job
- Archivo (wide, heavy) for structure, Atkinson Hyperlegible Next for reading
- Tabular numerals for every number, date and count
- Pressable things sink into their shadow; nothing else animates

## Colors

Flat, slightly warm, printed-material colour: no gradients, no tints of tints.

### Primary
- **Action Red** (#C94143): the one colour that means "press this". Primary buttons (Subscribe, Read the blog, Try again, Save). White text at 4.9:1. Never a topic, never decoration.
- **Link Red** (#A82B28 on putty, #F08A85 on charcoal): inline links in running text, underlined.
- **Logo Red** (#D8494B): lives only inside the mark (`public/logo.svg`, top slab). It fails AA with white text, which is why actions use Action Red.

### Secondary: the topic families
- **Block Yellow** (#EAB73A): AI & ML.
- **Block Blue** (#3E94AD): Data & Infra.
- **Block Green** (#64A552): Craft & Career.

Text on all three is always ink (blue fails AA with white). Tags map to a family in `client/src/utils/topics.js`; a family keeps its colour everywhere.

### Neutral
- **Putty** (#DFD9CB): light baseplate (`base-100`). Ink text 11.9:1.
- **Putty Deep** (#D3CCBC) / **Putty Shade** (#C4BCAA): footer band, inline code, skeletons.
- **Ink** (#1E1E16): text, outlines, extrusion, the reading-progress line, the current nav item.
- **Ink Muted** (#4A4840): secondary text, 6.5:1 on putty.
- **Charcoal** (#1C1B16) / **Charcoal Raised** (#24231C) / **Charcoal Shade** (#302E25): the dark baseplate. In dark mode ink becomes Chalk (#E9E4D6) and outlines go near-black (#0A0A07) so blocks still read as solid.
- **Chalk Muted** (#B5AE9C): secondary text at night, 7.8:1.
- **Code Surface** (#1E1E16, #0F0F0B at night): every code block is dark in both themes, with an ink outline and the block extrusion.

### Named Rules
**The Red Means Go Rule.** Red appears only on things you can press (and as link text). If it isn't an action, it isn't red.

**The One Colour, One Meaning Rule.** Yellow, blue and green mean topics on posts, and goal state on the Goals page (yellow building, green finished; stalled is grey). A colour is never chosen by position in a list.

## Typography

**Display Font:** Archivo Variable (width axis), fallback system-ui
**Body Font:** Atkinson Hyperlegible Next Variable, fallback system-ui
**Mono Font:** JetBrains Mono Variable

**Character:** a wide, heavy grotesque for the parts you scan, a typeface designed for legibility for the parts you read. All three are self-hosted through Fontsource: no request to Google before consent.

### Hierarchy
- **Display** (800, 2.6rem → 4.5rem, line-height 1.04, -0.02em, width 108%): page titles and the post H1.
- **Headline** (800, 1.75rem–2.25rem, 1.2): section headings ("Latest from the set", "The record") and H2 in posts.
- **Title** (700, 1.125rem, 1.25): block titles (post blocks, goal entries).
- **Body** (400, 18px, line-height 1.7, measure 38rem ≈ 68 characters): article text. Lead paragraphs are 1.25–1.5rem in Ink Muted.
- **Label** (800, 0.7rem, uppercase, +0.025em, width 125%): topic family labels and small section labels in the footer. Never above a heading.
- **Spec** (700, 0.75rem, tabular): the fixed post spec line: `#06 · 10 min · 22 Apr 2026`.

### Named Rules
**The Tabular Rule.** Every number (post number, minutes, dates, counts, years, step tallies) uses tabular figures (`.tnum` or `<time>`). Dates have one format: `22 Apr 2026` (`utils/format.js`).

**The Measure Rule.** Reading text never exceeds `max-w-measure` (38rem). `68ch` was tried and gives ~95 characters, because `ch` is the width of "0".

## Layout

- Container: `max-w-6xl` (72rem) centred, side padding 1.25rem / 2rem from `md`.
- Sections are separated by 5rem (7rem from `md`); blocks inside a section use a 1.5rem gap.
- Article: a two-column grid from `lg` (`13rem` contents rail + text column), header, body and end matter all on the reading column. Below `lg` the contents become a collapsible block above the text.
- Blog index: posts grouped by year, a 7rem year column beside a two-column grid of blocks.
- Home: intro with the logo mark at the right, newest post as a tall block beside two smaller ones, goals, then "Off the keyboard" and the newsletter side by side.
- Goals: towers in a 5 / 3 / 2-column grid, each row sharing one ground line; the full record below.
- Header is sticky, 4.5rem tall, with a 2px ink bottom border. Anchored sections use `scroll-mt-24`.

## Elevation & Depth

Depth is physical, not atmospheric: a hard, unblurred offset shadow in the extrusion colour, as if each block were a slab of material. There is no ambient shadow, no blur and no layering by translucency.

### Shadow Vocabulary
- **Block** (`box-shadow: 4px 4px 0 0 var(--sb-extrude)`): every block at rest.
- **Block small** (`2px 2px 0 0 var(--sb-extrude)`): chips, square icon buttons, laid bricks.
- **Pressed** (`translate(4px, 4px)`, shadow 0): a block being pressed sinks into its own shadow. Hover lifts it by 1px (shadow 5px).

### Named Rules
**The Press Rule.** Only pressable things move (`.sb-press`, 160ms, `cubic-bezier(0.16, 1, 0.3, 1)`). The reading plane, headings and images never animate. `prefers-reduced-motion` removes even the press.

## Shapes

- Blocks: radius 0.375rem, 2px ink outline (`.sb-block`).
- Bricks on the Goals towers: radius 3px, 20px tall; laid bricks are solid with the small extrusion, unlaid bricks are a dashed outline at reduced opacity.
- Inputs share the block radius and 2px outline, without extrusion.
- Images inside posts get the same 2px outline and radius.
- Small square markers (10–14px, 2px outline) stand in for bullets where colour carries meaning (topic, goal state).

## Components

- **Block** (`.sb-block`): putty fill (`--sb-block` overrides it), ink outline, 4px extrusion. Fills: `.sb-topic-yellow/blue/green`, `.sb-action` (red, white text), `.sb-fill-ink` (selected neutral), `.sb-brick-stalled`.
- **PostBlock** (`Components/PostBlock.jsx`): a whole-block link filled with the post's topic colour: family label, title, optional summary, spec line. Shows "N% read" and a notch on the right edge when the reader is partway through.
- **Primary action**: `sb-block sb-press sb-action`, 2.75–3rem tall, Archivo bold. At most one per view.
- **Neutral button / chip**: `sb-block sb-block-sm sb-press`; pressed state (`aria-pressed`) takes the relevant fill.
- **Mark**: `public/logo.svg`, four slabs bottom to top green, blue, yellow, red, each nudged a couple of units sideways. Used unframed (no block around it); the wordmark beside it is Archivo 800 at 112% width.
- **Social links**: brand marks keep their brand colour (LinkedIn #0A66C2, #70B5F9 at night); GitHub and Medium are monochrome brands and stay ink.
- **Navigation**: plain Archivo links; the current page is an ink block (`aria-current="page"`). Mobile menu is a panel under the bar, not a drawer.
- **Newsletter**: heading, one-line promise ("One email when a new post is out"), labelled email field, red Subscribe; errors appear under the field and clear on edit; success tells the reader to confirm by email.
- **Reading progress**: a 3px ink line at the top of the viewport, `scaleX` only. Position is saved per post (`hooks/useReadingPosition.js`) and offered back as "Pick up where you left off".
- **Code block**: dark surface in both themes, outlined and extruded, copy button visible on focus.
- **States**: every data view has a loading skeleton (`aria-busy`), a retryable error with a red "Try again", and an empty state that says what to do next.
- **Admin (Operate mode)**: same blocks, quieter. Forms use `.sb-input` (2px ink outline, no extrusion: fields are slots, not pieces) with a visible `.sb-label`, a `.sb-hint` and a `.sb-error-text` in link red tied by `aria-describedby`. One red `sb-action` per screen (Publish, Create, Delete in a confirm); "Next" steps are ink. Lists are a bordered table on desktop and stacked blocks on mobile, actions last. Destructive actions confirm in a native `<dialog>`; outcomes report in a toast (errors stay until dismissed). The editor writes in the article typography, so drafting looks like reading.
- **Loading**: three small topic blocks filling in turn (static under reduced motion), with a plain sentence beside them.

## Do's and Don'ts

**Do**
- Build new surfaces from `.sb-block` and its fills; reach for a new colour only if it gets a new, single meaning.
- Keep reading text at the measure, ink on putty (or chalk on charcoal), at full opacity.
- Write copy that is specific and a little dry ("This byte got lost in the spaghetti.") and never invents facts or numbers.
- Check contrast for any new pairing; text on blue is always ink.

**Don't**
- Use red for anything that isn't an action or a link.
- Add gradients, glass, blur, soft shadows, or emoji icons.
- Animate entrances, the article body, or anything that isn't being pressed.
- Put an eyebrow or kicker label above a heading, or a thick coloured rule on the side of a card.
- Add floating buttons (donate, cookies, scroll-to-top): support and settings live at the end of posts and in the footer.
- Load third-party scripts before consent (`utils/consent.js`).
