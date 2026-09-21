# UOP Frontend, Learner Platform

React + TypeScript frontend for the University of Purpose platform.

It holds the shared component layer that both frontend developers build on, and
the learner screens built on top of it.

- [`docs/components.md`](docs/components.md) documents every shared component.
- [`docs/screens.md`](docs/screens.md) documents every screen, its Figma node
  and its data flow.
- [`AGENTS.md`](AGENTS.md) is the entry point for coding agents.

## Built so far

| Route | Screen |
| --- | --- |
| `/dashboard` | Learner dashboard |
| `/courses/:slug` | Course details with Overview, Curriculum, Reviews and FAQs |
| `/courses/:slug/enroll` | Enrollment checkout, card, bank transfer and USSD |
| (modal) | Sign up and log in |
| `/ui` | Shared component reference, every component in every state |

Screens are built to the **Edited screens** page of the Figma file, the 1440px
set. `Page 1` is an older 1280px set kept for reference.

---

## Getting started

```bash
npm install
npm run dev      # http://localhost:5173, redirects to /ui
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Vite dev server with hot reload |
| `npm run build` | Typecheck with `tsc -b`, then production build |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | oxlint |

Open **`/ui`**. It renders every shared component in every state. Check there
before you build anything new. If it already exists, use it.

---

## Stack

| Concern | Choice |
| --- | --- |
| Build | Vite + React + TypeScript |
| Styling | Tailwind CSS v4, tokens in `src/styles/index.css` |
| Primitives | Radix UI for behaviour, `class-variance-authority` for variants |
| Routing | React Router, every route lazy loaded |
| Data | TanStack Query on top of one axios instance |
| Forms | react-hook-form + zod |
| Icons | lucide-react |
| Toasts | sonner, restyled to our tokens |

Radix handles the parts that are easy to get wrong: focus trapping in dialogs,
keyboard navigation in menus and selects, `aria` wiring. The markup and every
class name is ours, so the components are styled to the Figma rather than to
someone else's theme.

---

## Project structure

```
src/
  api/            Data layer
    types.ts        Domain models (Course, Enrollment, Certificate, ...)
    client.ts       UopClient interface, picks the active implementation
    mock-client.ts  Fixtures used while there is no backend
    http-client.ts  Real endpoints
    queries.ts      TanStack Query hooks and query keys
  components/
    ui/           Shared component kit, both developers import from here
    layout/       AppShell, Sidebar, Topbar, PageHeader
  features/       Feature screens, one folder per area
    auth/           Sign up and log in modal, session state
    courses/        Course details
    dashboard/      Learner dashboard and its sidebar shell
    enrollment/     Checkout
  hooks/          Shared hooks
  lib/            cn(), axios instance, query client, formatters
  routes/         Router and the /ui kitchen sink
  styles/         Design tokens
```

Import through the barrel:

```tsx
import { Button, Card, EmptyState } from '@/components/ui'
import { AppShell, Sidebar } from '@/components/layout'
```

---

## Design tokens

Everything comes from the **Foundations + Core** frame in the UOP Figma file
(node `29:7088`). The values were pulled through the Figma REST API, not
eyeballed off a screenshot, so they match the file exactly. A PNG export of
that frame is in `docs/figma-design-system.png` if you want to compare.

All tokens live in one file: `src/styles/index.css`.

### Colour

| Figma token | Utility | Hex | Used for |
| --- | --- | --- | --- |
| brand/primary | `brand` | `#316bf3` | Buttons, icon fills, active nav, progress |
| brand/secondary | `brand-secondary` | `#0051d5` | Links, action text, outline buttons |
| brand/tint | `brand-tint` | `#dbe1ff` | Trend pill background, used at 50% |
| brand/dark | `brand-dark` | `#0b1f3a` | Dark badge |
| (new) | `brand-subtle` | `#f0f4ff` | Active sidebar item |
| text/primary | `ink` | `#000615` | Headings, primary labels |
| text/muted | `ink-muted` | `#44474d` | Body text, table cells |
| text/on-brand | `on-brand` | `#fefcff` | Text on brand fills |
| text/on-dark-muted | `on-dark-muted` | `#7587a7` | Muted text on dark surfaces |
| bg/surface | `surface` | `#ffffff` | Cards, content area |
| bg/surface/subtle | `surface-subtle` | `#f5f3f6` | Page background, table headers |
| bg/avatar | `avatar` | `#e4e2e5` | Avatar placeholders |
| border/default | `border` | `#c4c6ce` | Borders, dividers, inputs |
| status/error | `danger` | `#ba1a1a` | Destructive actions, error text |
| status/error/dark | `danger-dark` | `#93000a` | Error icon fill |
| status/error/tint | `danger-tint` | `#ffdad6` | Error accent background |
| status/success | `success` | `#1b873a` | Paid badge, checkmarks |
| status/success/tint | `success-tint` | `#d3f5e1` | Success badge background |
| surface/course | `course-surface` | `#321800` | Course icon container |
| icon/course | `course-icon` | `#a87e59` | Course icon fill |

### Type, Inter

| Utility | Size / weight |
| --- | --- |
| `text-heading-2xl` | 36 / 700, tracking -0.02em |
| `text-heading-xl` | 30 / 600, tracking -0.01em |
| `text-heading-lg` | 20 / 600 |
| `text-heading-md` | 16 / 600 |
| `text-body-md` | 14 / 400 |
| `text-ui-md` | 14 / 600, buttons and field text |
| `text-nav` | 13 / 500, sidebar and nav items |
| `text-label-sm` | 12 / 600, field labels and badges |
| `text-label-xs` | 11 / 500, eyebrow labels |
| `text-heading-page` | 28 / 700, screen titles |
| `text-heading-section` | 18 / 600, section headings |
| `text-body-lg` | 15 / 400, screen subtitles |

The last three are not in the Foundations frame. The Edited screens use them,
so they are defined as tokens rather than inlined as arbitrary values. Same for
`rounded-lg` at 16px, which the dashboard cards use.

Inter is bundled through `@fontsource-variable/inter`, so there is no Google
Fonts request at runtime.

### Spacing

Tailwind's numeric scale already lands on the Figma values exactly, so there are
no custom spacing names. Defining `--spacing-sm` would also redefine `max-w-sm`,
`w-lg` and friends, which quietly breaks layouts. We hit that once already.

| Figma | Use |
| --- | --- |
| space/xs 4px | `1` |
| space/sm 8px | `2` |
| space/md 12px | `3` |
| space/lg 16px | `4` |
| space/xl 24px | `6` |
| space/2xl 25px | `[25px]`, metric card padding only |
| space/3xl 32px | `8` |

### Radius

`rounded-xs` 6px, `rounded-sm` 8px, `rounded-md` 12px, `rounded-full`.

These override Tailwind's defaults on purpose. They are the design system's
radius scale (`radius/sm`, `radius/md`, `radius/full` in Figma).

### One gotcha worth knowing

`src/lib/cn.ts` registers our custom colour and font-size names with
`tailwind-merge`. If you add a token to the `@theme` block, add it there too.
Without it, `twMerge` thinks `text-on-brand` and `text-ui-md` belong to the same
class group and silently drops one of them, which shows up as invisible button
text.

---

## Working agreements

1. **Use tokens.** No raw hex, no arbitrary pixel values. If the design needs a
   value we do not have a token for, add the token instead of inlining it.
2. **Do not fork shared components.** If you need a different look, add a
   variant to the component in `src/components/ui`. Copying it into a feature
   folder is how a product ends up with two button styles.
3. **Every list, table and detail screen ships three states:** loading with
   `Skeleton`, failure with `ErrorState`, nothing-to-show with `EmptyState`.
   It is in the brief and the components already exist.
4. **No hard-coded data inside components.** Data arrives through props or a
   query hook. Components render what they are given.
5. **Feature code lives in `src/features/<area>/`.** Shared code lives in
   `components/ui` and `components/layout`. That is the only place the two
   developers' work overlaps.
6. **Forms use `Field` plus react-hook-form and zod**, so labels, hints, errors
   and `aria-describedby` behave the same way on every screen.

---

## Data layer

There is no backend contract yet, so the app runs on fixtures that live in the
repo.

```
Screen  ->  query hook (src/api/queries.ts)  ->  UopClient  ->  mock | http
```

- `VITE_API_BASE_URL` unset: `mock-client.ts` serves fixtures with a small
  artificial delay, so loading states are actually visible in development.
- `VITE_API_BASE_URL` set: `http-client.ts` hits the real endpoints.

Copy `.env.example` to `.env.local` to switch. When the real contract lands,
only `src/api/types.ts` and `src/api/http-client.ts` change. No screen gets
touched.

Failed requests are normalised by the axios interceptor in `src/lib/http.ts`
into `{ status, message, fieldErrors }`, which is the shape `ErrorState` reads.
A 401 clears the stored token.

---

## Ownership

- **Learner experience:** auth, learner dashboard, academy, programme and course
  listings, course details, lessons, assessments, certificates.
- **Everything else:** the second frontend developer.

Shared components change by agreement, not unilaterally.
