# 202BBQ Design System

Reference: derived from three precedent families — Franklin Barbecue / Goldee's / Snow's (light, photography-led BBQ authority sites), Sweetgreen and DoorDash web ordering (persistent cart panel, CTA never leaves the viewport), and GOV.UK forms (older-audience transaction patterns). Typography lineage: Thorowgood Egyptian poster slabs via Alfa Slab One (fontsinuse.com/typefaces/156197/alfa-slab-one), the same wood-type genre as 19th-century butcher and market signage.

## The committed move

**The statutory flag grid.** DC Code §1-151 defines the flag by fractions of the hoist: white 3, red 2, white 1, red 2, white 2 (a 3:2:1:2:2 stack), stars at 2/10 of hoist. That geometry is the site's structural skeleton:

- Section dividers are the two-bars device: two red rules (2 units) separated by a 1-unit gap, in flag red on light surfaces, in ember on dark.
- The footer is the full 3:2:1:2:2 stack rendered as layout bands.
- A single red star is the list bullet. Three stars in a row is the section break.
- The hero baseline grid and the receipt/summary rules use the same fractions.
- The section divider draws the flag one to one (client decision 2026-09-08): three stars at 2/10 of hoist over the two bars, statute fractions exactly, monochrome in the surface's flag color. Everywhere else the geometry stays abstract.

**The content law: no naked prices.** Every dollar figure sitewide carries its headcount and, where a deposit applies, its split. `$185 · feeds 30–40 · $92.50 today`. Held on menu cards, cart lines, catering page, review step, confirmation, and email. Stated once near the menu: "Plan a half pound per person."

If any later decision conflicts with either move, the move wins.

## Theme polarity (decided, not a preference)

Dark ember owns the marketing shell: home hero, story, events, poster module.
Light cream owns every ordering surface: menu, cart, checkout, forms, confirmation.
Reason: every respected BBQ operation runs light and photography-led; dark condensed-caps-with-smoke is the mid-tier tell; older readers measurably lose acuity on dark surfaces. The brand stays dark where the brand lives. The money surfaces go light where legibility converts.

## Color

Three hues: ember orange, warm neutral, flag red. Extended only by tints/shades. All ratios below measured with scratchpad contrast script (WCAG 2.x).

### Dark shell tokens
| token | value | ratio on #0B0906 | use |
|---|---|---|---|
| `--bg-dark` | #0B0906 | — | page ground |
| `--surface-dark` | #171310 | — | raised panels (no borders) |
| `--ink-dark` | #F5F0EB | 17.56 | body text |
| `--muted-dark` | #B8AFA4 | 9.19 | secondary text |
| `--ember` | #E85D04 | 5.68 | display type 40px+, icons, rules, button fill ONLY |
| `--orange-text` | #F48C06 | 8.14 | headlines 24px+ |
| `--orange-small` | #FAA307 | 9.76 | small bold orange, focus ring |

### Light ordering tokens
| token | value | ratio on #FFF8F0 | use |
|---|---|---|---|
| `--bg-light` | #FFF8F0 | — | ordering ground (warm cream, never #fff page bg) |
| `--surface-light` | #FFFFFF | — | cards (separated by whitespace + shade shift, borderless) |
| `--ink` | #1F1300 | 17.32 | text |
| `--muted` | #5A5248 | 7.29 | secondary text |
| `--orange-link` | #B34700 | 5.22 | orange text/links on light |
| `--flag-red` | #E81B39 | 4.29 (4.52 on white) | flag devices ONLY: stars, bars, dividers. Never adjacent to ember. |

### Color law
- #E85D04 never appears as text below 40px and never carries white text. Buttons: ember or #F48C06 fill with `--ink` #1F1300 label (5.21 / 7.47).
- Links are never ember. #B34700 on light, #FAA307 on dark.
- Flag red lives only inside flag-geometry devices, only on light/white surfaces.

## Type

Display: **Alfa Slab One 400** (its only style), self-hosted WOFF2 via @fontsource. H1/H2, poster module, price figures.
Body: **Source Serif 4** variable, 400/500/600 + true italics, optical size axis on. Self-hosted.
(Approved alternate, one-swap decision: Hepta Slab + Public Sans — the "US government's own typeface" DC play. Swappable at the token level.)

- Body on dark: 500 weight (light-on-dark thins strokes). Body on light: 400.
- Base size 18px ordering surfaces, 17px marketing prose. Line height 1.6.
- Scale: 1.25 (product surfaces). Marketing display may take the poster jump (clamp to ~15vw hero).
- Measure 60–75ch. All-caps only in the poster module and small labels with letterspacing, never as the default section voice.

## Space

8pt grid, 4 as half-step. Section rhythm varies deliberately: marketing sections breathe (96–160px), ordering surfaces stay tight (32–48px). Flag-stack fractions govern the footer bands and section dividers, not the whole page grid.

## Surface

Cards are borderless. Separation: whitespace first, then background shift (#FFF8F0 → #FFFFFF on light, #0B0906 → #171310 on dark), then soft shadow (one elevation, `0 2px 12px rgb(31 19 0 / 0.08)`). Border only if all three fail.
Radius: 8px everywhere (chips 999px). The flag devices are square-cornered.

## Motion

Standard: 180ms ease-out, opacity/transform only. Nothing moves near a tappable target.
Hero video: home page only, muted, `playsinline`, visible pause control (WCAG 2.2.2), scrim `linear-gradient(180deg, rgb(11 9 6 / .2), rgb(11 9 6 / .75))` verified against the footage's lightest frames, static poster frame under `prefers-reduced-motion`.
Ordering surfaces: zero autonomous motion.

## Voice boundary

Personality (headlines, item names, story, poster module): DC vernacular allowed, confident, specific. Transactional layer (labels, hints, errors, buttons, prices, dates): GOV.UK plain register. Errors say what happened and how to fix it. Scarcity is stated as operational fact ("Order by Thursday night. We smoke Friday.") — no countdowns, no fake urgency.

## Component precedents (apply per component at build time)

- Menu cards: Porter Road (name / descriptor / price framing, waitlist instead of dead sold-out) + Snake River Farms (serves-N on card). Photo-optional card variant designed deliberately.
- Cart: Sweetgreen web (persistent right panel, pinned CTA, context header) + DoorDash (CTA at top of panel). Deposit CTA is never below the fold — panel pins it.
- Checkout flow: GOV.UK one-topic-per-step, "Step N of 5" caption, error summary "There is a problem" pattern, check-your-answers review, no disabled submits, autocomplete attributes everywhere, guest-only (no accounts).
- Menu availability voice: Franklin ("until sold out"), inline in the list.
- Hero: Savor (full-bleed footage, huge display type) with the a11y scrim + pause. Single authority quote strategy à la Franklin for social proof.
- Events: keep existing concept; add date-driven auto-sort into Upcoming/Past.
- Forms/dropdowns: GOV.UK styled selects and accessible autocomplete; no native-styled mismatches.

## Accessibility floor (non-negotiable)

WCAG 2.2 AA. Targets ≥44px (buttons/inputs 48px), 8px between targets. Focus: 3px #FAA307 (dark) / #B34700 (light) outline + offset. `scroll-padding` for sticky bars. Landmarks + skip link stay. Phone number as tel: link in the same header spot on every page — "Call us and we'll take your order" is a first-class path.
