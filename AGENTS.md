# AGENTS.md

Entry point for coding agents working in this repository. Read this before
touching anything. Human contributors should read `README.md` first, then
`docs/components.md` and `docs/screens.md`.

## What this is

Frontend for the University of Purpose learner platform. React + TypeScript +
Vite + Tailwind v4. Two developers share it: one owns the learner experience
(auth, dashboard, courses, lessons, assessments, certificates), the other owns
everything else. The shared component kit is the contract between them.

## Commands

```bash
npm install
npm run dev      # dev server on :5173
npm run build    # tsc -b then vite build, must pass before you hand work over
npm run lint     # oxlint, must be clean
npm run preview  # serve the production build
```

There is no test runner configured yet. Verification is: typecheck, build,
lint, then load the affected routes in a browser and look at them.

## Non-negotiables

1. **Never invent a design.** Every screen comes from the Figma file. Node ids
   are listed in `docs/screens.md`. If a screen is not in the file, say so and
   ask rather than guessing a layout.
2. **Tokens only.** No raw hex, no arbitrary pixel values for anything the
   token scale already covers. Tokens live in `src/styles/index.css`. If the
   design needs a value that does not exist, add the token there **and**
   register its name in `src/lib/cn.ts`, then use it.
3. **Do not fork a shared component.** If a screen needs a different look, add
   a variant to the component in `src/components/ui`. Copying it into a feature
   folder is how a product ends up with two button styles.
4. **Three states, always.** Anything that loads data renders loading
   (`Skeleton`), failure (`ErrorState` with a retry), and empty (`EmptyState`
   with a way out). This is in the project brief and the components exist.
5. **No hard-coded data inside components.** Data arrives through props or a
   query hook from `src/api/queries.ts`.
6. **No em dashes in UI copy.** Use a middot, a comma, or split the sentence.
7. **Do not commit or push.** Leave the working tree dirty and report what you
   changed. A human decides what lands.

## Where things go

```
src/
  api/              Data layer, the only place that knows about the network
    types.ts          Domain models
    client.ts         UopClient interface, chooses mock or http
    mock-client.ts    Fixtures, active while VITE_API_BASE_URL is unset
    http-client.ts    Real endpoints
    queries.ts        TanStack Query hooks and query keys
  components/
    ui/             Shared kit, both developers import from here
    layout/         AppShell, Sidebar, Topbar, SiteHeader, PageHeader
  features/<area>/  Screens. One folder per area, no cross-feature imports
                    auth, dashboard, courses, enrollment, learning,
                    assessment, certificates
  hooks/            Shared hooks
  lib/              cn(), axios instance, query client, formatters
  routes/router.tsx Route table, every route lazy loaded
  styles/index.css  Design tokens
```

Import through the barrels:

```tsx
import { Button, Card, EmptyState } from '@/components/ui'
import { AppShell, SiteHeader } from '@/components/layout'
```

A feature may import from `components`, `lib`, `api` and `hooks`. A feature may
not import from another feature. If two features need the same thing, promote
it to `components` or `lib`.

## Adding a screen

1. Find its node id in `docs/screens.md` and look at the design.
2. Add or extend the domain types in `src/api/types.ts`.
3. Add the method to the `UopClient` interface in `src/api/client.ts`, then
   implement it in **both** `mock-client.ts` and `http-client.ts`. The mock is
   what runs today, the http one is what ships.
4. Add a query hook and a query key in `src/api/queries.ts`.
5. Build the screen in `src/features/<area>/`, composed from
   `@/components/ui`. Handle the three states.
6. Register the route in `src/routes/router.tsx`, lazy loaded.
7. Add it to `/ui` if you introduced a new shared component, and document it in
   `docs/components.md`.
8. Run typecheck, build and lint. Then open the route and look at it.

## Gotchas that have already bitten us

- **tailwind-merge does not know our tokens.** `src/lib/cn.ts` registers the
  custom colour and font-size names. Skip that and `twMerge` treats
  `text-on-brand` and `text-ui-md` as the same class group and drops one, which
  shows up as invisible button text. Add every new token name there.
- **Do not create named spacing tokens.** `--spacing-sm` would also redefine
  `max-w-sm`, `w-lg` and friends. Tailwind's numeric scale already matches the
  Figma values: 4px is `1`, 8px is `2`, 12px is `3`, 16px is `4`, 24px is `6`,
  32px is `8`.
- **`Progress` takes `className` for its wrapper and `trackClassName` for the
  bar.** Passing `flex-1` to the wrong one collapses the bar to zero height.
- **The design file has two pages.** `Page 1` is an older 1280px set, `Edited
  screens` is the current 1440px set. Build to Edited screens. Course learning
  (`3-3678`) and portfolio only exist on Page 1, so they are built at 1280 with
  the same tokens until someone redraws them.
- **Effects that call setState trip oxlint.** `react(set-state-in-effect)` is on.
  Reset per-item state with a `key` on the component instead, which is how the
  lesson player resets its video stage between lessons.
- **Auth is a modal, not routes.** There is no `/login` or `/signup`. See
  `src/features/auth/auth-modal.tsx`.

## Data layer

There is no backend contract yet.

```
Screen -> query hook -> UopClient -> mock-client | http-client
```

`VITE_API_BASE_URL` unset uses the mock, which adds a short artificial delay so
loading states are visible. Set it in `.env.local` to hit the real API. When
the contract lands, only `types.ts` and `http-client.ts` change. No screen is
touched.

Errors are normalised by the interceptor in `src/lib/http.ts` into
`{ status, message, fieldErrors }`, which is the shape `ErrorState` reads.

## Forms

react-hook-form plus a zod resolver, always wrapped in `Field` so the label,
hint, error and `aria-describedby` wiring is identical everywhere:

```tsx
<Field label="Email address" error={errors.email?.message}>
  {(props) => <Input type="email" {...register('email')} {...props} />}
</Field>
```
