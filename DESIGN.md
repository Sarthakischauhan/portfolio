# Portfolio design

The source of truth for how the site looks and moves. Tokens live in `app/globals.css` and `tailwind.config.js`.

## Direction

A quiet page where the work supplies the color. One narrow column, one typeface, two type weights. References: Benji Taylor (interactions that reward curiosity), Lee Robinson (plain text, no ornament), Vercel's design team (small, precise state changes).

The page should answer three questions fast: who is this, what have they built, how do I reach them. Résumé, email and profiles sit above the first project as plain text links, with no buttons or icons.

The top holds four things only: face, name, one sentence, links. Work history is plain text. The dog and the clock sign off at the bottom.

## Color

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `paper` | `#fdfdfb` | `#0c0c0b` | Page ground |
| `ink` | `#141413` | `#eeeeea` | Text. Secondary text is `ink/65`, never lighter |
| `ink/8` | | | Hairlines |

The theme follows the system until the visitor picks one, and the choice is stored as `theme` in local storage.

There is no accent color. Color comes from the products.

Diagrams, code and the Chat SDK stage keep a dark ground. Give their container the `plate` class. `text-white` and `border-white` belong inside a plate only.

## Type

**Schibsted Grotesk**, variable, self-hosted. Its capital I has serifs, so "AI" never reads as "Al", and this site says "AI" a lot. IBM Plex Mono is for code.

Home is one size (15/24). Hierarchy comes from weight (400 and 600) and ink opacity, not size.

## Product shots

Every shot is the whole product in a Mac window, floating on a painted landscape. Each project owns a place: Osmo a mountain lake, Somnia a sea of clouds, Symphony a desert. Light theme is day and dark theme is night, for the scene and the product together.

- Captures come from each project's own site; never mock up a product. Symphony is always the TUI.
- Captures live in `public/home/<name>-{light,dark}.webp`, scenes in `public/home/scenes/` at 1200x750.
- The window is CSS (`.mac-window`), so captures should not include their own title bar.
- Keep the scene's detail near the edges. The window covers the middle.

## Motion

Every animation answers something the visitor did, or reports a real change. Nothing loops at rest and nothing animates on scroll.

| Element | Trigger | What it does |
| --- | --- | --- |
| Name | Hover | A pulse of weight runs through the letters |
| Clock | The minute changes | Only the changed digits roll |
| Dog | Click | Trots and brings the next status |
| Theme button | Click | The new theme opens from the button, product shots included |
| Windows | Hover, click | Lift off the scene; grow out of the card, and shrink back on close |
| Lists | Hover | One highlight glides between rows |
| Install command | Click | Copies, and the icon becomes a check |

Ease with `--ease-out`, 200 to 420 ms. Animate `transform` and `opacity`; the name is the one exception. All of it is off under `prefers-reduced-motion`.

## Content

Captures are real product screenshots. Don't invent metrics, quotes or logos.
