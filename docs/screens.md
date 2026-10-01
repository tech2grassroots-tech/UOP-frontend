# Screens

What is built, where its design lives, and how the data reaches it.

The design file is `WThnDbXmPRt5nP4n8NyhuJ`. Open a node with:

```
https://www.figma.com/design/WThnDbXmPRt5nP4n8NyhuJ/UOP?node-id=<node-id>
```

We build to the **Edited screens** page, the 1440px set. `Page 1` is an older
1280px set kept for reference only. Where a screen exists on both, Edited
screens wins.

---

## Route table

| Route | Screen | Design node |
| --- | --- | --- |
| `/dashboard` | Learner dashboard | `148-7631` |
| `/courses/:slug` | Course details | `148-6469`, `148-6705`, `148-6856`, `148-7007` |
| `/courses/:slug/enroll` | Enrollment checkout | `148-7158`, `148-7316`, `148-7476` |
| `/courses/:slug/learn` | Resumes at the first unfinished lesson | `3-3678` |
| `/courses/:slug/learn/:lessonId` | Lesson player | `3-3678` |
| (modal) | Sign up and log in | `148-7790` |
| `/courses/:slug/assessment` | Assessment: intro, quiz, result | none, composed |
| `/certificates` | Certificate listing | none, composed |
| `/certificates/:id` | Certificate details | none, composed |
| `/verify` and `/verify/:code` | Public certificate verification | none, composed |
| `/forgot-password` | Request a reset link | none, composed |
| `/reset-password?token=` | Choose a new password | none, composed |
| `/verify-email?token=` | Confirm an email address | none, composed |
| `/ui` | Shared component reference | none, internal |
| `/` | Redirects to `/dashboard` | |

Screens marked "composed" are not in the Figma file. They are built only from
the existing shared components and tokens, so they inherit the designer's
visual decisions without inventing new ones. Nothing in `src/styles/index.css`
was added for them. They should be reviewed by whoever owns the design before
anyone treats them as final.

`/` will become the marketing landing page once that branch merges. It is a
redirect for now so the app has a usable entry point.

---

## Learner dashboard

`src/features/dashboard/dashboard-page.tsx`

Sidebar plus content, wrapped by `LearnerShell` in the same folder. The sidebar
is 219px and the content column caps at 933px, matching the design. Below the
`lg` breakpoint the sidebar is hidden and content runs full width.

Three blocks:

1. **Welcome header.** Greets by first name from `useProfile()`. Shows a
   skeleton for the name while the profile loads rather than flashing a
   placeholder name.
2. **In Progress.** `useInProgress()` returns course plus enrollment pairs. Each
   row is a card with the thumbnail, title, instructor, a `Progress` bar and a
   button that reads "Start Learning" at 0% and "Continue Learning" after that.
   Empty state points at the catalogue.
3. **Recommended for You.** `useRecommended()`. Cards carry a level badge
   coloured by level, rating and price.

All three states are wired on both data blocks.

**Not in the design, still on the brief:** certificates, portfolio summary,
upcoming webinars and the mentor section. Those blocks were never drawn. They
need a design before they can be built faithfully.

---

## Course details

`src/features/courses/course-details-page.tsx`

Full width `SiteHeader`, a breadcrumb bar, then a two column body: 700px main
and 280px aside with a 32px gap, capped at 1060px.

**Main column**

- Hero: cover image at 45% opacity over `ink`, bestseller badge, rating and
  review count, title, summary, instructor.
- Tabs: Overview, Curriculum, Reviews, FAQs.
  - Overview holds About This Course, a two column What You Will Learn
    checklist, and Curriculum Highlights as accordions showing lesson count and
    total duration per module.
  - Curriculum lists every module and lesson with type and duration.
  - Reviews renders star ratings and author attribution.
  - FAQs is an accordion.

The design draws Curriculum, Reviews and FAQs as empty placeholder panels. They
are built out here because the data model supports them and the brief asks for
API-driven screens. If the designer intended something different, these three
tabs are the parts to revisit.

**Aside**

- Price card: discounted price, original struck through, urgency line, Enroll
  Now, guarantee line.
- What's Included.
- Your Instructor with bio and a Read full bio link.

**Enroll Now behaviour.** Signed in, it goes to checkout. Signed out, it opens
the auth modal with the course title and price in the footer, and lands on
checkout after authentication.

---

## Enrollment checkout

`src/features/enrollment/enroll-page.tsx`

`SiteHeader`, a Back to course bar, then a two column body: content and a 300px
order summary.

**Payment method** is a radio group of three cards. The selected card takes the
brand border and tint. Selecting one swaps the panel below it:

| Method | Panel |
| --- | --- |
| `card` | Card details form: cardholder name, card number, expiry, CVV |
| `bank-transfer` | Bank, account name, account number and reference to transfer to |
| `ussd` | Per bank USSD codes to dial |

The card form uses react-hook-form with a zod schema: 16 digits, `MM / YY`,
3 or 4 digit CVV. When card is the selected method the Complete Enrollment
button submits that form, so validation runs before the mutation fires. For the
other two methods it calls the mutation directly, since there is nothing to
validate.

**Order summary** shows the course, original price, discount, a promo code
field, the total, the urgency line and the guarantee. `UOP10` is the promo code
the mock accepts; anything else returns an inline error.

On success it toasts and routes to the dashboard.

Nothing here talks to a payment provider. It calls `completeEnrollment` on the
client, which the mock fulfils. Wiring a real provider is a backend decision
that has not been made yet.

---

## Auth modal

`src/features/auth/auth-modal.tsx`

One dialog, two tabs. There are no `/login` or `/signup` routes because the
design does not have them.

- **Sign Up:** full name, email, password, Create Account & Continue.
- **Log In:** email, password, Forgot password link, Log In & Continue.
- Both: a divider and Continue with Google.
- Footer: the course being enrolled in and its price, passed in as `context`.

Session state is `src/features/auth/use-session.ts`, which only tracks whether
an access token exists. It is deliberately thin until the real auth endpoints
land. Screens branch on `isSignedIn` and never read storage directly.

**Not built, no design exists:** forgot password, reset password, account
verification. The Forgot password link is wired to a callback with nothing
behind it.

---

## Course learning

`src/features/learning/lesson-player-page.tsx`
`src/features/learning/curriculum-rail.tsx`

Figma node `3-3678`. This screen is only drawn on Page 1 at 1280px, while
everything else we built follows the Edited screens page at 1440px. It is built
as drawn, using the same tokens, so the two sets still agree on type, colour and
radius. If the designer redraws it at 1440 the layout numbers are the only thing
that needs to move.

Three columns: the learner sidebar, the lesson column, and a 372px curriculum
rail. `LearnerShell` grew an `aside` prop for this, which drops the 933px content
cap and puts the rail beside the content from `xl` up. Below `xl` the rail stacks
underneath the lesson, which keeps the whole curriculum reachable on a phone
without a drawer.

**Two routes, one page.** `/courses/:slug/learn` carries no lesson id. It waits
for the player payload and replaces itself with `currentLessonId`, which the API
defines as the first lesson the learner has not finished. That is what
"Continue Learning" on the dashboard points at, so the dashboard never has to
know which lesson anyone is up to. `/courses/:slug/learn/:lessonId` plays one
lesson, and is what the rail and the Prev/Next buttons link to, so every lesson
is linkable and the back button works.

**Data.** `useCoursePlayer(slug)` returns the whole curriculum plus progress and
`currentLessonId`. `useLesson(slug, lessonId)` returns the lesson body,
resources and its neighbours. Two calls rather than one so moving between
lessons refetches the small payload and leaves the rail alone.
`useCompleteLesson(courseId, slug)` invalidates enrollments, in-progress, the
player and the lesson, which is what makes the rail tick over and the progress
bar move without a reload.

**Lesson states in the rail**, exactly as drawn: complete is a filled check with
the title struck through, current is a play icon with a brand left border and a
tinted row reading "Playing", locked is a lock icon on a disabled button. The
mock locks a lesson until its predecessor is complete. If the real API decides
locking differently, it sets `isLocked` and nothing here changes.

### Product decisions made here, please confirm

| Decision | What it does now |
| --- | --- |
| Video | There are no media URLs in the API yet. The poster and play button are real, and pressing play mounts a `<video>` only when `videoUrl` is set, otherwise it says the video is not uploaded. Swapping in a hosted player later touches one component |
| Mark as Complete | Marks the lesson, then moves to the next one. It is disabled once the lesson is complete, so progress cannot be double counted |
| Lesson locking | Locked until the previous lesson is complete. Decided in the API, not the page |
| Discussion tab | Drawn in the design, empty state for now. There is no community service to call |
| My Notes tab | Drawn in the design. The textarea works but notes stay on the device until there is a notes endpoint |
| Filter icon in the rail | Drawn with no behaviour attached. It toggles between all modules and modules with lessons still to do |

---

## Assessment

`src/features/assessment/assessment-page.tsx`

Not in the design file. One route with three phases held in local state:
intro, quiz, result. A single route keeps the in-flight attempt out of the URL,
so a refresh cannot resubmit or leak a half-finished attempt.

**Intro** shows the time limit, pass mark and attempts remaining, and blocks
starting when no attempts are left.

**Quiz** is one question at a time with a numbered navigator above it. The
navigator marks answered questions, so a learner can jump back without losing
their place. Answers are held in a `Record<questionId, optionId>` and stay
editable until submit. Submitting opens a confirmation dialog that says how
many questions are unanswered.

**Result** shows a `ProgressRing` with the score, the pass or fail heading,
correct count, attempt number, and the next action: view certificate on a pass,
try again while attempts remain.

### Product decisions made here, please confirm

These were not specified anywhere. They are implemented as follows and are the
things most likely to need changing:

| Decision | What it does now |
| --- | --- |
| Attempts | 3 total, tracked server side, enforced in the mock |
| Pass mark | 70%, comes from the assessment payload, not hard-coded |
| Unanswered questions | Marked wrong, the learner is warned before submitting |
| Answer breakdown | Released only on a pass or after the final attempt, so answers cannot be harvested by failing on purpose |
| Certificate | Issued automatically on a pass, the result carries the id |
| Timer | Duration is displayed but not enforced. Enforcing it needs a server-side deadline, not a client timer |

---

## Certificates

`src/features/certificates/`

Not in the design file.

- **Listing** `/certificates`: one row per certificate with the course, issue
  date and verification code. Empty state points at the catalogue.
- **Details** `/certificates/:id`: the certificate preview, a details table,
  and three actions. Download opens `downloadUrl` when the backend provides
  one and otherwise says so plainly rather than pretending. Copy verification
  link puts the public URL on the clipboard. Check verification page opens what
  a third party would see.
- **Verification** `/verify` and `/verify/:code`: public, no session. A code in
  the URL verifies on load, otherwise the visitor types one. Three outcomes:
  valid, not found, revoked.

`certificate-preview.tsx` is the on-screen certificate itself. It is composed
from `brand-dark`, the type scale and the same lettered logo as the sidebar.
It is the single most likely thing a designer will want to replace, which is
why it is one isolated component rather than markup inside a page.

The printable PDF is a backend concern. Nothing here generates one.

---

## Password and account pages

`src/features/auth/`

Not in the design file, and deliberately not in the modal: these are reached by
clicking a link in an email, where there is no page behind a dialog to return
to.

- `/forgot-password`: email field, then a confirmation state with a resend
  action. The success copy never confirms whether an account exists, which
  stops the form being used to enumerate addresses.
- `/reset-password?token=`: new password and confirm, with a mismatch check. No
  token in the URL renders an invalid-link state rather than a broken form.
- `/verify-email?token=`: verifies on load and shows confirming, confirmed or
  expired. With no token it shows the check-your-inbox state a new sign-up
  lands on, with a resend action.

All three share `auth-layout.tsx`.

---

## Still to build

Designed and unblocked:

- Course discovery and listing
- My portfolio, 1280px only so far

Still nothing built, and no design:

- Academy listing, programme listing
- Dashboard blocks for webinars and mentors

Built without a design, composed from the kit, awaiting review:

- The assessment flow
- Certificates: listing, details, verification, download and share
- Forgot password, reset password, account verification
