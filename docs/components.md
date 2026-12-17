# Shared components

Everything in `src/components/ui` and `src/components/layout`, what each one is
for, what props it takes, and where it came from in the Figma file.

Run `npm run dev` and open `/ui` to see all of this rendered. This document is
the reference you read when you want to know *why* something is shaped the way
it is, or what props exist without opening the source.

Import everything through the barrels:

```tsx
import { Button, Card, Field, Input } from '@/components/ui'
import { AppShell, Sidebar, Topbar, PageHeader } from '@/components/layout'
```

Sections marked with a `§` number map to a numbered section of the
"Foundations + Core" frame in Figma. Components without one are not in the
design file. They exist because the brief asks for loading, error and empty
handling, and because screens need tables, overlays and steppers. They are built
from the same tokens, so they sit next to the designed pieces without looking
bolted on.

---

## Conventions every component follows

**`className` is always merged, never replaced.** Each component runs its
classes through `cn()`, so anything you pass wins over the defaults. That means
you can nudge layout at the call site without forking the component:

```tsx
<Card className="p-4">...</Card>
```

**Variants come from `class-variance-authority`.** Variant props are typed, so
your editor will list the valid values and a typo is a build error, not a
silently unstyled element.

**Refs are forwarded** on anything react-hook-form needs to register.

**Icons are lucide-react.** Components size icons themselves through
`[&_svg]:size-*`, so pass the icon without a size class and it comes out right:

```tsx
<Button><Plus aria-hidden /> Add module</Button>
```

**Accessibility is not optional.** Interactive components are built on Radix, so
focus trapping, escape handling, arrow key navigation and `aria` attributes are
already correct. Decorative icons get `aria-hidden`. Icon-only buttons need an
`aria-label` from you.

---

## Button

Figma §4. One component covers the whole button set in the design file.

```tsx
<Button>Enroll Now</Button>
<Button variant="secondary">Watch Demo</Button>
<Button variant="secondary" size="sm">Review</Button>
<Button variant="destructive">Suspend Account</Button>
<Button variant="link">View All</Button>
<Button variant="ghost" size="icon" aria-label="Notifications"><Bell aria-hidden /></Button>
```

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `variant` | `primary \| secondary \| destructive \| link \| ghost` | `primary` | |
| `size` | `sm \| md \| icon` | `md` | |
| `fullWidth` | `boolean` | `false` | Stretches to the container |
| `isLoading` | `boolean` | `false` | Shows a spinner, disables the button, sets `aria-busy` |
| `asChild` | `boolean` | `false` | Renders the child element instead of a `<button>` |
| plus all native `<button>` props | | | |

The design file's **"Action / sm"** button is `variant="secondary" size="sm"`.
It is not a separate variant, it is the small size of the outline button. Same
border colour, same text colour, smaller padding and type.

Sizes, straight from Figma: `md` is 10px vertical and 16px horizontal padding at
14/600, which renders 41px tall. `sm` is 5px and 13px at 12/600, which renders
29px tall. `icon` is a 4px square padding around an 18px icon.

`disabled` drops opacity to 45% and kills pointer events. The design file shows
disabled buttons as faded versions of themselves rather than a separate grey
fill, which is what this does.

Use `asChild` to make a router link look like a button without nesting an `<a>`
inside a `<button>`:

```tsx
<Button asChild>
  <Link to="/courses">Browse courses</Link>
</Button>
```

---

## Inputs and fields

Figma §5.

### Field

`Field` is the wrapper. It owns the label, the 4px gap, the hint or error
message, and the id wiring. **Use it for every form control**, so that error
handling looks and behaves identically on every screen.

It takes a render function and hands back the props the control needs:

```tsx
<Field label="Email" error={errors.email?.message} required>
  {(props) => <Input placeholder="you@example.com" {...register('email')} {...props} />}
</Field>
```

| Prop | Type | Notes |
| --- | --- | --- |
| `label` | `ReactNode` | Rendered as a `<Label>` tied to the control |
| `hint` | `ReactNode` | Helper text, hidden while an error is showing |
| `error` | `string` | Switches the field to its error state and announces it |
| `required` | `boolean` | Adds the red asterisk |
| `disabled` | `boolean` | Greys the label, passed down to the control |
| `children` | `(props) => ReactNode` | Receives `id`, `invalid`, `disabled`, `aria-describedby` |

The message element gets `role="alert"` when it is an error, so screen readers
announce validation failures as they appear.

### Input

38px tall, 8px by 12px padding, 8px radius, 1px `border` border, placeholder in
`border` grey. Exactly the §5 spec.

| Prop | Type | Notes |
| --- | --- | --- |
| `invalid` | `boolean` | Red border plus a 3px 10% red ring, matching the Figma error state |
| `startIcon` | `ReactNode` | Rendered inside the field, before the text |
| `endIcon` | `ReactNode` | Rendered inside the field, after the text |
| plus all native `<input>` props | | |

When you pass an icon the component switches to a flex wrapper so the icon sits
inside the border rather than absolutely positioned on top of it. Focus, hover
and disabled states stay on the box either way.

### SearchInput

`Input` with a magnifier `startIcon`, `type="search"` and a `Search...`
placeholder. Same component underneath, so it inherits every state.

### PasswordInput

`Input` with a show and hide toggle in the `endIcon` slot. Not in the Figma
file, but sign up, login and reset password all need it and hand-rolling it per
screen would drift.

### Textarea

Same border, radius and focus treatment as `Input`, vertically resizable, 4 rows
by default. Takes `invalid`.

### Select

Radix Select styled to match the text input exactly, which is why it reuses
`fieldBaseClass` from `input.tsx`. Keyboard navigation, typeahead and scroll
behaviour come from Radix.

```tsx
<Select onValueChange={setLevel}>
  <SelectTrigger aria-label="Level"><SelectValue placeholder="Choose a level" /></SelectTrigger>
  <SelectContent>
    <SelectItem value="beginner">Beginner</SelectItem>
    <SelectItem value="advanced">Advanced</SelectItem>
  </SelectContent>
</Select>
```

`SelectTrigger` also accepts `invalid`, so it errors the same way an input does.

### FileInput

A file picker that matches the other fields (it reuses `fieldBaseClass`). The
native input stays in the page, visually hidden, so labels, keyboard focus and
screen readers behave normally. Not in the Figma file; added for the expert
application's CV and ID uploads.

```tsx
<Field label="CV" required error={errors.cv} hint="PDF, up to 10 MB.">
  {(props) => (
    <FileInput
      accept="application/pdf,.pdf"
      buttonLabel="Choose PDF"
      fileName={cv?.fileName}
      isUploading={upload.isPending}
      onFileSelect={(file) => file && upload.mutate({ kind: 'cv', file })}
      {...props}
    />
  )}
</Field>
```

`onFileSelect` gets the chosen `File`, or `null` when the picker is cancelled.
The input resets after each choice, so picking the same file again still fires.

### Label

12/500, `ink` normally and `ink-muted` when disabled. Built on Radix Label, so
clicking it focuses the control. `Field` renders this for you; use it directly
only for checkboxes and switches.

### Checkbox, RadioGroup, Switch

Radix primitives in brand colours. 18px box for checkbox and radio, 36x20 track
for the switch. All three handle keyboard and `aria` state themselves.

---

## Cards

Figma §6.

### Card

The base surface: 12px radius, 1px `border` border, white background, a 1px 5%
shadow. `tone="dark"` swaps to the `ink` background used by the revenue card.

`CardHeader`, `CardTitle`, `CardDescription`, `CardBody` and `CardFooter` are
thin layout helpers. Use them when the content has a real header and footer,
otherwise just put your own markup inside `Card` with a padding class.

### MetricCard

The stat tile from the dashboard screens: icon box top left, trend pill or alert
label top right, label, big number.

```tsx
<MetricCard label="Total Users" value="24,592" icon={<Users aria-hidden />}
            trend={{ value: '+12%', direction: 'up' }} />

<MetricCard label="Pending Reviews" value="34" tone="alert"
            icon={<AlertTriangle aria-hidden />} alert="Requires Action" />

<MetricCard label="Monthly Revenue" value="$142.5k" tone="dark"
            icon={<Wallet aria-hidden />} trend={{ value: '+18%', direction: 'up' }} />

<MetricCard label="Total Users" value="" isLoading />
```

| Prop | Type | Notes |
| --- | --- | --- |
| `label` | `string` | The 14/400 caption above the number |
| `value` | `ReactNode` | The 30/600 number |
| `icon` | `ReactNode` | Goes in the icon box, tone follows the card |
| `trend` | `{ value: string; direction: 'up' \| 'down' }` | Renders the pill with an arrow |
| `alert` | `string` | Replaces the trend pill with red attention text |
| `tone` | `default \| dark \| alert` | |
| `isLoading` | `boolean` | Renders a skeleton in the same footprint, so nothing jumps |

All three tones in the design file are this one component. The dark tone
switches the icon box and pill to 10% white and the label to 80% white, which is
what Figma specifies.

### ContentCard

Title, body copy, optional media slot, optional footer action separated by a
rule. This is the "What You Will Learn" card.

```tsx
<ContentCard
  title="What You Will Learn"
  description="Adapt global UX frameworks for local African contexts."
  action={{ label: 'View Full Curriculum', href: '/courses/x/curriculum' }}
/>
```

`action` takes either `href` for navigation or `onClick` for a handler.

---

## Badge

Figma §7. One component for every pill in the design file.

```tsx
<Badge>Course Submit</Badge>
<Badge variant="dark">Expert Profile</Badge>
<Badge size="sm">Bestseller</Badge>
<Badge shape="square" size="sm">Video</Badge>
<Badge variant="success">Paid</Badge>
<Badge variant="danger">Requires Action</Badge>
<Badge variant="trend"><TrendingUp aria-hidden className="size-2.5" /> +12%</Badge>
```

| Prop | Values | Default |
| --- | --- | --- |
| `variant` | `brand`, `dark`, `success`, `danger`, `trend`, `trendOnDark`, `neutral` | `brand` |
| `size` | `sm` (11/600, 2px by 8px), `md` (12/600, 4px by 8px) | `md` |
| `shape` | `pill`, `square` (6px radius) | `pill` |

`trendOnDark` exists for the dark metric card, where the pill is 10% white
instead of tinted blue.

---

## Avatar, AvatarGroup, IconBox

Figma §8.

### Avatar

Radix Avatar with a fallback chain: image, then initials from `name`, then a
person glyph. Sizes `sm` 32, `md` 40, `lg` 64, `xl` 80, all matching the design.

```tsx
<Avatar name="Sarah Jenkins" src={user.avatarUrl} />
<Avatar size="xl" />
```

The fallback only appears after a 300ms delay when a `src` was given, so a fast
image load does not flash initials first.

### AvatarGroup

Overlapping faces with a white ring, collapsing to a `+n` chip past `max`
(default 4). Used for enrolled learners and mentorship lists.

### IconBox

The rounded square that holds an icon: 8px radius, `sm` 40px, `md` 46px.

| Tone | Look |
| --- | --- |
| `brand` | Blue fill, white icon |
| `dark` | Navy fill |
| `danger` | Red tint fill, dark red icon |
| `course` | Brown fill, tan icon, the course and book container |
| `subtle` | Grey fill, used by `EmptyState` |
| `onDark` | 10% white, for dark cards |

---

## States and feedback

Not in the Figma file. These are what rule 3 in the README is about: every
screen that loads data has three outcomes and all three need a designed answer.

### Skeleton and SkeletonText

Pulsing grey placeholder. Size it to the content it is standing in for so the
layout does not shift when real data lands.

```tsx
{isLoading ? <SkeletonText lines={3} /> : <p>{course.summary}</p>}
```

### Spinner

Small inline spinner with `role="status"`. `Button` uses it for `isLoading`.
Sizes `sm`, `md`, `lg`.

### EmptyState

For a request that succeeded and returned nothing.

```tsx
<EmptyState
  title="No courses yet"
  description="Browse the academy catalogue to enroll in your first course."
  action={<Button variant="secondary" size="sm">Browse courses</Button>}
/>
```

Always give it a way out. An empty state with no action is a dead end.

### ErrorState

For a request that failed. It takes the raw error and pulls the message out
safely, so you can hand it whatever the query gave you.

```tsx
const { data, error, isLoading, refetch } = useCourses()
if (error) return <ErrorState error={error} onRetry={refetch} />
```

| Prop | Type | Notes |
| --- | --- | --- |
| `error` | `unknown` | Reads `ApiError.message`, falls back to `Error.message`, then a generic line |
| `title` | `string` | Defaults to "Something went wrong" |
| `description` | `ReactNode` | Overrides the extracted message |
| `onRetry` | `() => void` | Renders the "Try again" button |

Carries `role="alert"`.

### Alert

Inline message inside a page, as opposed to a full-block state. Variants `info`,
`success`, `danger`, each with its own icon and tint.

### Toaster and toast

sonner, restyled so toasts read as our cards rather than sonner's defaults.
`<Toaster />` is already mounted in `main.tsx`. Call `toast()`,
`toast.success()` or `toast.error()` from anywhere.

Use a toast for the result of an action the user took. Use `Alert` for a
condition that persists on the page.

---

## Data display

### Table

`Table`, `TableHeader`, `TableBody`, `TableRow`, `TableHead`, `TableCell`,
`TableCaption`. `Table` wraps itself in a horizontally scrollable bordered box,
so wide tables do not blow out the page on a phone. Header row uses
`surface-subtle`, rows are split by `border`, which matches the admin and
learner tables in the design.

### Progress and ProgressRing

`Progress` is the linear bar, `ProgressRing` the circular one used on course
cards. Both clamp to 0 to 100 and animate. `Progress` optionally renders its own
label row and percentage:

```tsx
<Progress value={40} label="Designing for African Markets" showValue />
<ProgressRing value={40} size={64} />
```

`Progress` has two class hooks and it matters which you use. `className` styles
the **wrapper**, which holds the optional label row and the track, and is what
you want for layout. `trackClassName` styles the bar itself. Passing a flex
utility to the wrong one collapses the bar to zero height, which is silent
because the element is still in the DOM:

```tsx
<Progress value={40} className="min-w-0 flex-1" />        {/* correct */}
<Progress value={40} trackClassName="h-1" />              {/* thinner bar */}
```

`ProgressRing` carries the `progressbar` role and the aria value attributes.

### Accordion

Radix accordion for curriculum and FAQ lists. Chevron rotates on open.

### Separator

Radix separator, horizontal or vertical, 1px in `border`.

---

## Navigation

### Tabs

Radix tabs styled as an underline row. The active trigger gets a brand
underline and brand text. Supports disabled triggers, which the certificate tab
needs before a course is finished.

### Breadcrumb

Takes an array of `{ label, href? }`. The last item renders as the current page,
is not a link, and carries `aria-current="page"`.

### Pagination

Page numbers with ellipses, previous and next buttons. Renders nothing when
there is only one page, so you can drop it in unconditionally.

```tsx
<Pagination page={page} pageCount={pageCount} onPageChange={setPage} />
```

### Stepper

Horizontal step indicator for multi step flows like sign up and expert
application. Completed steps show a check, the current one is highlighted,
labels hide below the `sm` breakpoint so it stays usable on a phone.

---

## Overlays

### Dialog

Radix dialog. Focus is trapped, escape closes it, the background is inert, focus
returns to the trigger on close. All of that is Radix, none of it is ours to get
wrong.

```tsx
<Dialog>
  <DialogTrigger asChild><Button>Submit assessment</Button></DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Submit assessment?</DialogTitle>
      <DialogDescription>You cannot change your answers after submitting.</DialogDescription>
    </DialogHeader>
    <DialogFooter>
      <Button variant="secondary">Keep answering</Button>
      <Button>Submit</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

`DialogContent` takes `hideClose` if you need to force a decision. Use it
sparingly.

### DropdownMenu

Radix dropdown. `DropdownMenuItem` takes `destructive` for red items like log
out. Icons inside items are sized automatically.

### Tooltip

Radix tooltip on a dark `ink` bubble. The provider is already mounted in
`main.tsx` with a 200ms delay, so you only need `Tooltip`, `TooltipTrigger` and
`TooltipContent`.

Tooltips are for supplementary hints. Never put information a user needs to
complete a task in one, because touch devices cannot hover.

---

## Layout

Figma §9 and §10, plus the 280px by 1000px split used by the desktop screens.

### AppShell

Sidebar, top bar, scrollable content. The sidebar hides below `lg`, so mobile
gets the full width.

```tsx
<AppShell
  sidebar={<Sidebar items={NAV} cta={{ label: 'Upgrade to Pro' }} onLogout={logout} />}
  topbar={<Topbar user={user}><h1 className="text-heading-lg font-semibold">Dashboard</h1></Topbar>}
>
  {children}
</AppShell>
```

### Sidebar

280px wide, matching the real screens rather than the scaled down demo in the
design system frame. Brand tile or profile photo at the top, nav in the middle,
call to action and footer links at the bottom.

| Prop | Type | Notes |
| --- | --- | --- |
| `items` | `NavItem[]` | `{ label, to, icon, end? }`, rendered with `NavLink` |
| `footerItems` | `NavItem[]` | Help centre and similar |
| `profile` | `{ name, subtitle?, avatarUrl? }` | Swaps the lettered tile for a photo, the §9 second variant |
| `cta` | `{ label, onClick? }` | The "Upgrade to Pro" button |
| `onLogout` | `() => void` | Renders the red logout row |

Active items get the `brand-subtle` fill with a brand border and brand text.
Pass `end: true` on index routes, otherwise `/dashboard` stays active while you
are on `/dashboard/settings`.

### SiteHeader

Full width header, 60px tall, used by pages that run edge to edge rather than
sitting inside the sidebar shell. Logo, search field, nav links, notification
and apps buttons, and a profile button. Course details and enrollment use it.

| Prop | Type | Notes |
| --- | --- | --- |
| `links` | `{ label, to }[]` | Defaults to Explore, Academies, Resources |
| `showSearch` | `boolean` | Defaults to true |
| `onSearch` | `(value: string) => void` | Fires on change, debounce in the caller |
| `onProfileClick` | `() => void` | |
| `profileLabel` | `string` | Swap to "Sign In" when signed out |

Use `SiteHeader` for public and catalogue pages, `Topbar` plus `Sidebar` for
signed-in app screens.

### Topbar

97px tall, search field, notification and apps buttons, avatar. `children` fills
the left side, so page titles go there.

| Prop | Type | Notes |
| --- | --- | --- |
| `showSearch` | `boolean` | Defaults to true, the §10 "App (with Search)" bar |
| `onSearch` | `(value: string) => void` | Fires on change, debounce it in the caller |
| `user` | `{ name, avatarUrl? }` | |
| `actions` | `ReactNode` | Replaces the default icon buttons |

### PageHeader

Breadcrumbs, `heading-2xl` title, optional description, right aligned actions.
Put this at the top of every page body so headings stay consistent.

### LearnerShell

Lives in `src/features/dashboard/learner-shell.tsx` rather than `components/`
because it owns the learner nav items. Sidebar plus a content column capped at
933px, which is the Edited-screens measurement.

| Prop | Type | Notes |
| --- | --- | --- |
| `children` | `ReactNode` | The page body |
| `aside` | `ReactNode` | A right rail, e.g. the lesson player's curriculum. Drops the content cap and sits beside the content from `xl` up, stacking underneath below that |
| `contentClassName` | `string` | Overrides the 933px cap. Ignored when `aside` is set |

---

## Adding a component

1. Check `/ui` first. It probably exists.
2. If it is a new look for an existing component, add a variant to that
   component, do not copy it.
3. New component: one file in `src/components/ui`, named in kebab case, exported
   from `index.ts`.
4. Use tokens only. If the design needs a value we do not have, add the token in
   `src/styles/index.css` and register it in `src/lib/cn.ts`.
5. Accept and merge `className` through `cn()`, forward the ref if a form will
   register it.
6. Add it to `/ui` in every state it supports, then to this document.
7. Reach for a Radix primitive before writing focus or keyboard logic by hand.
