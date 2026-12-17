import { useState } from 'react'
import {
  AlertTriangle,
  BookOpen,
  FileText,
  GraduationCap,
  LayoutGrid,
  LifeBuoy,
  Settings,
  ShoppingBag,
  Users,
  Wallet,
} from 'lucide-react'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Alert,
  Avatar,
  AvatarGroup,
  Badge,
  Breadcrumb,
  Button,
  Card,
  Checkbox,
  ContentCard,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  EmptyState,
  ErrorState,
  Field,
  IconBox,
  FileInput,
  Input,
  Label,
  MetricCard,
  Pagination,
  PasswordInput,
  Progress,
  ProgressRing,
  RadioGroup,
  RadioGroupItem,
  SearchInput,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
  Skeleton,
  Spinner,
  Stepper,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  toast,
} from '@/components/ui'
import { PageHeader, Sidebar, Topbar } from '@/components/layout'

/* ------------------------------------------------------------------ layout */

const SECTIONS = [
  { id: 'colour', label: 'Colour' },
  { id: 'type', label: 'Type scale' },
  { id: 'spacing', label: 'Spacing & radius' },
  { id: 'button', label: 'Button' },
  { id: 'input', label: 'Inputs & fields' },
  { id: 'controls', label: 'Controls' },
  { id: 'card', label: 'Cards' },
  { id: 'badge', label: 'Badges' },
  { id: 'avatar', label: 'Avatar' },
  { id: 'feedback', label: 'States & feedback' },
  { id: 'navigation', label: 'Navigation' },
  { id: 'data', label: 'Data display' },
  { id: 'overlay', label: 'Overlays' },
  { id: 'shell', label: 'App shell' },
]

function Section({
  id,
  title,
  note,
  children,
}: {
  id: string
  title: string
  note?: string
  children: React.ReactNode
}) {
  return (
    <section id={id} className="scroll-mt-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
        <h2 className="text-heading-lg font-semibold text-ink">{title}</h2>
        {note ? <p className="text-label-sm text-ink-muted">{note}</p> : null}
      </div>
      <div className="pt-6">{children}</div>
    </section>
  )
}

function Panel({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-md border border-border bg-surface p-6 ${className}`}>{children}</div>
  )
}

function Spec({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-label-xs font-medium tracking-[0.05em] text-ink-muted uppercase">
        {label}
      </span>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </div>
  )
}

/* ------------------------------------------------------------------ tokens */

const COLOURS = [
  ['brand/primary', '#316bf3', 'bg-brand', 'Buttons, icon fills, active nav, progress'],
  ['brand/secondary', '#0051d5', 'bg-brand-secondary', 'Links, action text, outline buttons'],
  ['brand/tint', '#dbe1ff', 'bg-brand-tint', 'Trend pill background (50% in use)'],
  ['brand/dark', '#0b1f3a', 'bg-brand-dark', 'Expert badge, dark chips'],
  ['brand/subtle', '#f0f4ff', 'bg-brand-subtle', 'Active sidebar item'],
  ['text/primary', '#000615', 'bg-ink', 'Headings, primary labels'],
  ['text/muted', '#44474d', 'bg-ink-muted', 'Body text, table cells'],
  ['text/on-dark-muted', '#7587a7', 'bg-on-dark-muted', 'Muted text on dark surfaces'],
  ['bg/surface', '#ffffff', 'bg-surface', 'Cards, main content'],
  ['bg/surface/subtle', '#f5f3f6', 'bg-surface-subtle', 'Table headers, page background'],
  ['bg/avatar', '#e4e2e5', 'bg-avatar', 'Avatar placeholders'],
  ['border/default', '#c4c6ce', 'bg-border', 'Card borders, dividers, inputs'],
  ['status/error', '#ba1a1a', 'bg-danger', 'Destructive actions, error text'],
  ['status/error/dark', '#93000a', 'bg-danger-dark', 'Error icon fill'],
  ['status/error/tint', '#ffdad6', 'bg-danger-tint', 'Error accent background'],
  ['status/success', '#1b873a', 'bg-success', 'Paid badge, checkmarks'],
  ['status/success/tint', '#d3f5e1', 'bg-success-tint', 'Success badge background'],
  ['surface/course', '#321800', 'bg-course-surface', 'Course icon container'],
  ['icon/course', '#a87e59', 'bg-course-icon', 'Course icon fill'],
] as const

const TYPE_SCALE = [
  ['heading-2xl', 'text-heading-2xl font-bold', '36 / 700 / -0.02em'],
  ['heading-xl', 'text-heading-xl font-semibold', '30 / 600 / -0.01em'],
  ['heading-lg', 'text-heading-lg font-semibold', '20 / 600'],
  ['heading-md', 'text-heading-md font-semibold', '16 / 600'],
  ['body-md', 'text-body-md', '14 / 400'],
  ['ui-md', 'text-ui-md font-semibold', '14 / 600'],
  ['nav', 'text-nav font-medium', '13 / 500'],
  ['label-sm', 'text-label-sm font-semibold', '12 / 600'],
  ['label-xs', 'text-label-xs font-medium', '11 / 500'],
] as const

const SPACING = [
  ['space/xs', 4],
  ['space/sm', 8],
  ['space/md', 12],
  ['space/lg', 16],
  ['space/xl', 24],
  ['space/2xl', 25],
  ['space/3xl', 32],
] as const

/**
 * Demo routes. They resolve to the catch-all in the router, which sends the
 * browser back to /ui - the point here is to show the active/inactive states.
 */
const NAV_ITEMS = [
  { label: 'Dashboard', to: '/ui', icon: LayoutGrid, end: true },
  { label: 'My Learning', to: '/demo/my-learning', icon: BookOpen },
  { label: 'Programs', to: '/demo/programs', icon: GraduationCap },
  { label: 'Marketplace', to: '/demo/marketplace', icon: ShoppingBag },
  { label: 'Settings', to: '/demo/settings', icon: Settings },
]

/* ------------------------------------------------------------------- page */

export function KitchenSinkPage() {
  const [page, setPage] = useState(3)
  const [invalid, setInvalid] = useState(true)

  return (
    <div className="min-h-dvh bg-surface-subtle">
      <div className="mx-auto flex max-w-[1280px] gap-8 px-4 py-8 lg:px-8">
        <nav className="sticky top-8 hidden h-fit w-56 shrink-0 flex-col gap-1 xl:flex">
          <p className="mb-2 px-3 text-label-xs font-semibold tracking-[0.05em] text-ink-muted uppercase">
            Components
          </p>
          {SECTIONS.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className="rounded-sm px-3 py-1.5 text-nav font-medium text-ink-muted transition-colors hover:bg-surface hover:text-ink"
            >
              {section.label}
            </a>
          ))}
        </nav>

        <div className="flex min-w-0 flex-1 flex-col gap-8">
          <PageHeader
            title="UOP UI kit"
            description="Every shared component, in every state. Built from the Foundations + Core frame in Figma."
            actions={
              <Badge variant="neutral" size="sm">
                v0.1
              </Badge>
            }
          />

          {/* -------------------------------------------------------- colour */}
          <Section id="colour" title="1. Colour palette" note="Design System §1">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {COLOURS.map(([name, hex, bg, usage]) => (
                <div key={name} className="overflow-hidden rounded-sm border border-border bg-surface">
                  <div className={`h-14 w-full ${bg}`} />
                  <div className="flex flex-col gap-0.5 p-3">
                    <span className="text-label-sm font-semibold text-ink">{name}</span>
                    <span className="text-label-xs text-ink-muted">{hex}</span>
                    <span className="mt-1 text-label-xs leading-4 text-ink-muted">{usage}</span>
                  </div>
                </div>
              ))}
            </div>
          </Section>

          {/* ---------------------------------------------------------- type */}
          <Section id="type" title="2. Type scale" note="Inter · Design System §2">
            <Panel>
              <div className="flex flex-col divide-y divide-border">
                {TYPE_SCALE.map(([name, cls, spec]) => (
                  <div key={name} className="flex flex-wrap items-baseline gap-4 py-3 first:pt-0 last:pb-0">
                    <span className="w-32 shrink-0 text-label-xs text-ink-muted">{name}</span>
                    <span className={`${cls} text-ink`}>Almost before we knew it</span>
                    <span className="ml-auto text-label-xs text-ink-muted">{spec}</span>
                  </div>
                ))}
              </div>
            </Panel>
          </Section>

          {/* ------------------------------------------------------- spacing */}
          <Section id="spacing" title="3. Spacing & radius" note="Design System §3">
            <div className="grid gap-4 md:grid-cols-2">
              <Panel>
                <p className="mb-4 text-label-sm font-semibold text-ink">Spacing</p>
                <div className="flex flex-col gap-3">
                  {SPACING.map(([name, value]) => (
                    <div key={name} className="flex items-center gap-3">
                      <span className="w-24 text-label-sm font-semibold text-ink">{name}</span>
                      <span className="h-4 rounded-xs bg-brand" style={{ width: value }} />
                      <span className="text-label-sm text-ink-muted">{value}px</span>
                    </div>
                  ))}
                </div>
              </Panel>
              <Panel>
                <p className="mb-4 text-label-sm font-semibold text-ink">Radius</p>
                <div className="flex flex-col gap-4">
                  {[
                    ['radius/xs - 6px', 'rounded-xs', 'Logo tile, square badge'],
                    ['radius/sm - 8px', 'rounded-sm', 'Buttons, icon boxes, inputs'],
                    ['radius/md - 12px', 'rounded-md', 'Cards, panels, nav bars'],
                    ['radius/full', 'rounded-full', 'Pills, avatars, trend chips'],
                  ].map(([name, cls, usage]) => (
                    <div key={name} className="flex items-center gap-3">
                      <span className={`size-12 shrink-0 bg-brand ${cls}`} />
                      <div>
                        <p className="text-label-sm font-semibold text-ink">{name}</p>
                        <p className="text-label-xs text-ink-muted">{usage}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Panel>
            </div>
          </Section>

          {/* -------------------------------------------------------- button */}
          <Section id="button" title="4. Button" note="Design System §4">
            <Panel className="flex flex-col gap-6">
              <Spec label="Primary">
                <Button>Enroll Now</Button>
                <Button isLoading>Enrolling</Button>
                <Button disabled>Disabled</Button>
              </Spec>
              <Separator />
              <Spec label="Secondary">
                <Button variant="secondary">Watch Demo</Button>
                <Button variant="secondary" disabled>
                  Disabled
                </Button>
              </Spec>
              <Separator />
              <Spec label="Action / sm - secondary + size sm">
                <Button variant="secondary" size="sm">
                  Review
                </Button>
                <Button variant="secondary" size="sm" disabled>
                  Review
                </Button>
              </Spec>
              <Separator />
              <Spec label="Brand / inverse / on-dark (landing)">
                <Button variant="brand">Explore</Button>
                <span className="inline-flex rounded-md bg-brand-dark p-3">
                  <Button variant="inverse" size="sm">
                    Start Learning
                  </Button>
                </span>
                <span className="inline-flex rounded-md bg-brand-dark p-3">
                  <Button variant="on-dark" size="sm">
                    Talk to an advisor
                  </Button>
                </span>
                <Button variant="primary" size="lg">
                  Join Now
                </Button>
              </Spec>
              <Separator />
              <Spec label="Destructive">
                <Button variant="destructive">Suspend Account</Button>
                <Button variant="destructive" disabled>
                  Disabled
                </Button>
              </Spec>
              <Separator />
              <Spec label="Text / link + icon">
                <Button variant="link">View All</Button>
                <Button variant="link" disabled>
                  Disabled
                </Button>
                <Button variant="ghost" size="icon" aria-label="Settings">
                  <Settings aria-hidden />
                </Button>
              </Spec>
              <Separator />
              <Spec label="Full width">
                <div className="w-full max-w-sm">
                  <Button fullWidth>Continue</Button>
                </div>
              </Spec>
            </Panel>
          </Section>

          {/* --------------------------------------------------------- input */}
          <Section id="input" title="5. Text input / search input" note="Design System §5">
            <Panel className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <Field label="Email">
                {(props) => <Input placeholder="sarah.jenkins@example.com" {...props} />}
              </Field>

              <Field label="Search">{() => <SearchInput aria-label="Search" />}</Field>

              <Field
                label="Student ID"
                error={invalid ? 'Invalid student ID format' : undefined}
                required
              >
                {(props) => (
                  <Input
                    defaultValue="invalid-id"
                    onChange={() => setInvalid(false)}
                    {...props}
                  />
                )}
              </Field>

              <Field label="Location" disabled>
                {(props) => <Input placeholder="Nairobi, KE" {...props} disabled />}
              </Field>

              <Field label="Password" hint="At least 8 characters.">
                {(props) => <PasswordInput placeholder="••••••••" {...props} />}
              </Field>

              <Field label="CV" hint="PDF, up to 10 MB.">
                {(props) => (
                  <FileInput
                    accept="application/pdf,.pdf"
                    buttonLabel="Choose PDF"
                    fileName="Amara-Diallo-CV.pdf"
                    onFileSelect={() => undefined}
                    {...props}
                  />
                )}
              </Field>

              <Field label="Level">
                {() => (
                  <Select>
                    <SelectTrigger aria-label="Level">
                      <SelectValue placeholder="Choose a level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="beginner">Beginner</SelectItem>
                      <SelectItem value="intermediate">Intermediate</SelectItem>
                      <SelectItem value="advanced">Advanced</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </Field>

              <div className="sm:col-span-2 lg:col-span-3">
                <Field label="Why do you want to join this programme?" hint="Max 500 characters.">
                  {(props) => <Textarea placeholder="Tell us a little about your goals…" {...props} />}
                </Field>
              </div>
            </Panel>
          </Section>

          {/* ------------------------------------------------------ controls */}
          <Section id="controls" title="Selection controls">
            <Panel className="flex flex-wrap gap-8">
              <Spec label="Checkbox">
                <label className="flex items-center gap-2 text-body-md text-ink">
                  <Checkbox defaultChecked /> Remember me
                </label>
                <label className="flex items-center gap-2 text-body-md text-ink-muted">
                  <Checkbox disabled /> Disabled
                </label>
              </Spec>
              <Spec label="Radio">
                <RadioGroup defaultValue="video" className="flex-row gap-4">
                  <label className="flex items-center gap-2 text-body-md text-ink">
                    <RadioGroupItem value="video" /> Video
                  </label>
                  <label className="flex items-center gap-2 text-body-md text-ink">
                    <RadioGroupItem value="reading" /> Reading
                  </label>
                </RadioGroup>
              </Spec>
              <Spec label="Switch">
                <div className="flex items-center gap-2">
                  <Switch id="emails" defaultChecked />
                  <Label htmlFor="emails">Email reminders</Label>
                </div>
              </Spec>
            </Panel>
          </Section>

          {/* ---------------------------------------------------------- card */}
          <Section id="card" title="6. Card" note="Design System §6">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <MetricCard
                label="Total Users"
                value="24,592"
                icon={<Users aria-hidden />}
                trend={{ value: '+12%', direction: 'up' }}
              />
              <MetricCard
                label="Pending Reviews"
                value="34"
                tone="alert"
                icon={<AlertTriangle aria-hidden />}
                alert="Requires Action"
              />
              <MetricCard
                label="Monthly Revenue"
                value="$142.5k"
                tone="dark"
                icon={<Wallet aria-hidden />}
                trend={{ value: '+18%', direction: 'up' }}
              />
              <MetricCard label="Loading" value="-" isLoading />
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <ContentCard
                title="What You Will Learn"
                description="Adapt global UX frameworks for local African contexts and cultural nuances."
                action={{ label: 'View Full Curriculum' }}
              />
              <Card className="p-6">
                <p className="text-label-sm font-semibold text-ink">Course progress</p>
                <div className="mt-4 flex items-center gap-4">
                  <ProgressRing value={40} />
                  <div className="flex-1">
                    <Progress value={40} label="Designing for African Markets" showValue />
                  </div>
                </div>
              </Card>
              <Card className="flex items-center gap-4 p-6">
                <IconBox tone="course">
                  <BookOpen aria-hidden />
                </IconBox>
                <div>
                  <p className="text-heading-md font-semibold text-ink">18 lessons</p>
                  <p className="text-body-md text-ink-muted">5 hr 20 min total</p>
                </div>
              </Card>
            </div>
          </Section>

          {/* --------------------------------------------------------- badge */}
          <Section id="badge" title="7. Badge / status pill" note="Design System §7">
            <Panel className="flex flex-col gap-6">
              <Spec label="Type badges">
                <Badge>Course Submit</Badge>
                <Badge variant="dark">Expert Profile</Badge>
                <Badge size="sm">Active Student</Badge>
                <Badge size="sm">Bestseller</Badge>
                <Badge shape="square" size="sm">
                  Video
                </Badge>
              </Spec>
              <Separator />
              <Spec label="Status">
                <Badge variant="success">Paid</Badge>
                <Badge variant="danger">Requires Action</Badge>
                <Badge variant="trend">+12%</Badge>
                <Badge variant="neutral">Draft</Badge>
              </Spec>
              <Separator />
              <Spec label="Module label">
                <span className="text-label-xs font-semibold text-ink">Module 1</span>
                <span className="text-label-xs font-semibold text-ink">Module 2</span>
              </Spec>
            </Panel>
          </Section>

          {/* -------------------------------------------------------- avatar */}
          <Section id="avatar" title="8. Avatar" note="Design System §8">
            <Panel>
              <div className="flex flex-wrap items-end gap-8">
                <Spec label="Sizes">
                  <Avatar size="sm" />
                  <Avatar size="md" name="Sarah Jenkins" />
                  <Avatar size="lg" />
                  <Avatar size="xl" />
                </Spec>
                <Spec label="Icon boxes">
                  <IconBox size="sm" tone="brand">
                    <GraduationCap aria-hidden />
                  </IconBox>
                  <IconBox size="sm" tone="dark">
                    <Users aria-hidden />
                  </IconBox>
                  <IconBox size="sm" tone="danger">
                    <AlertTriangle aria-hidden />
                  </IconBox>
                  <IconBox size="sm" tone="course">
                    <BookOpen aria-hidden />
                  </IconBox>
                </Spec>
                <Spec label="Group">
                  <AvatarGroup max={3}>
                    <Avatar size="sm" />
                    <Avatar size="sm" />
                    <Avatar size="sm" />
                    <Avatar size="sm" />
                    <Avatar size="sm" />
                  </AvatarGroup>
                </Spec>
              </div>
            </Panel>
          </Section>

          {/* ------------------------------------------------------ feedback */}
          <Section
            id="feedback"
            title="States & feedback"
            note="Every list screen ships loading, error and empty"
          >
            <div className="grid gap-4 lg:grid-cols-3">
              <Panel className="flex flex-col gap-3">
                <span className="text-label-xs font-medium tracking-[0.05em] text-ink-muted uppercase">
                  Loading
                </span>
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
                <div className="flex items-center gap-2 pt-2 text-ink-muted">
                  <Spinner size="sm" />
                  <span className="text-body-md">Fetching courses…</span>
                </div>
              </Panel>
              <EmptyState
                title="No courses yet"
                description="Browse the academy catalogue to enroll in your first course."
                action={
                  <Button variant="secondary" size="sm">
                    Browse courses
                  </Button>
                }
              />
              <ErrorState
                error={{ status: 500, message: 'We could not load your courses.' }}
                onRetry={() => toast.success('Retrying…')}
              />
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-3">
              <Alert variant="info" title="Assessment unlocked">
                You have completed every lesson in this module.
              </Alert>
              <Alert variant="success" title="Certificate issued">
                Your certificate is available in the Certificates tab.
              </Alert>
              <Alert variant="danger" title="Attempt failed">
                You scored 55%. The pass mark is 70% - you have 2 attempts left.
              </Alert>
            </div>

            <div className="mt-4 flex flex-wrap gap-3">
              <Button variant="secondary" size="sm" onClick={() => toast('Lesson marked complete')}>
                Toast
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => toast.success('Enrolled in Designing for African Markets')}
              >
                Success toast
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => toast.error('Could not submit your assessment')}
              >
                Error toast
              </Button>
            </div>
          </Section>

          {/* ---------------------------------------------------- navigation */}
          <Section id="navigation" title="Navigation">
            <Panel className="flex flex-col gap-6">
              <Spec label="Breadcrumb">
                <Breadcrumb
                  items={[
                    { label: 'Academy', href: '#' },
                    { label: 'UX Design Professional', href: '#' },
                    { label: 'Designing for African Markets' },
                  ]}
                />
              </Spec>
              <Separator />
              <Spec label="Stepper">
                <div className="w-full max-w-xl">
                  <Stepper steps={['Account', 'Profile', 'Interests', 'Done']} current={1} />
                </div>
              </Spec>
              <Separator />
              <Spec label="Tabs">
                <div className="w-full">
                  <Tabs defaultValue="overview">
                    <TabsList>
                      <TabsTrigger value="overview">Overview</TabsTrigger>
                      <TabsTrigger value="curriculum">Curriculum</TabsTrigger>
                      <TabsTrigger value="reviews">Reviews</TabsTrigger>
                      <TabsTrigger value="locked" disabled>
                        Certificate
                      </TabsTrigger>
                    </TabsList>
                    <TabsContent value="overview" className="text-body-md text-ink-muted">
                      A practical course on adapting global frameworks to local realities.
                    </TabsContent>
                    <TabsContent value="curriculum" className="text-body-md text-ink-muted">
                      2 modules · 18 lessons · 5 hr 20 min
                    </TabsContent>
                    <TabsContent value="reviews" className="text-body-md text-ink-muted">
                      4.8 average from 213 learners.
                    </TabsContent>
                  </Tabs>
                </div>
              </Spec>
              <Separator />
              <Spec label="Pagination">
                <Pagination page={page} pageCount={12} onPageChange={setPage} />
              </Spec>
            </Panel>
          </Section>

          {/* ---------------------------------------------------------- data */}
          <Section id="data" title="Data display">
            <div className="flex flex-col gap-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Learner</TableHead>
                    <TableHead>Course</TableHead>
                    <TableHead>Progress</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[
                    ['Sarah Jenkins', 'Designing for African Markets', 40, 'In progress'],
                    ['Tunde Bello', 'Foundations of UX Research', 100, 'Completed'],
                    ['Ngozi Eze', 'React for Product Teams', 0, 'Not started'],
                  ].map(([name, course, progress, status]) => (
                    <TableRow key={name as string}>
                      <TableCell className="font-medium text-ink">
                        <span className="flex items-center gap-2">
                          <Avatar size="sm" name={name as string} />
                          {name}
                        </span>
                      </TableCell>
                      <TableCell>{course}</TableCell>
                      <TableCell className="w-48">
                        <Progress value={progress as number} />
                      </TableCell>
                      <TableCell>
                        {status === 'Completed' ? (
                          <Badge variant="success" size="sm">
                            Completed
                          </Badge>
                        ) : status === 'In progress' ? (
                          <Badge size="sm">In progress</Badge>
                        ) : (
                          <Badge variant="neutral" size="sm">
                            Not started
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="secondary" size="sm">
                          Review
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              <Panel>
                <Accordion type="single" collapsible defaultValue="mod-1">
                  <AccordionItem value="mod-1">
                    <AccordionTrigger>Module 1 - Context and constraints</AccordionTrigger>
                    <AccordionContent>
                      3 lessons · 26 min. Covers infrastructure realities and why local context
                      changes the brief.
                    </AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="mod-2">
                    <AccordionTrigger>Module 2 - Research in the field</AccordionTrigger>
                    <AccordionContent>
                      2 lessons · 30 min. Recruiting participants and interviewing across languages.
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </Panel>
            </div>
          </Section>

          {/* ------------------------------------------------------- overlay */}
          <Section id="overlay" title="Overlays">
            <Panel>
              <Spec label="Dialog, menu, tooltip">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="secondary">Open dialog</Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Submit assessment?</DialogTitle>
                      <DialogDescription>
                        You have answered 8 of 10 questions. You cannot change your answers after
                        submitting.
                      </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                      <Button variant="secondary">Keep answering</Button>
                      <Button>Submit</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="secondary">Open menu</Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start">
                    <DropdownMenuLabel>Account</DropdownMenuLabel>
                    <DropdownMenuItem>
                      <FileText aria-hidden /> My portfolio
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <LifeBuoy aria-hidden /> Help centre
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem destructive>Log out</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" aria-label="Help">
                      <LifeBuoy aria-hidden />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Contact support</TooltipContent>
                </Tooltip>
              </Spec>
            </Panel>
          </Section>

          {/* --------------------------------------------------------- shell */}
          <Section id="shell" title="App shell" note="Design System §9 + §10">
            <div className="overflow-hidden rounded-md border border-border bg-surface">
              <div className="flex h-[460px]">
                <Sidebar
                  className="py-6"
                  items={NAV_ITEMS}
                  footerItems={[{ label: 'Help Center', to: '/demo/help', icon: LifeBuoy }]}
                  cta={{ label: 'Upgrade to Pro' }}
                  onLogout={() => toast('Logged out')}
                />
                <div className="flex min-w-0 flex-1 flex-col">
                  <Topbar user={{ name: 'Sarah Jenkins' }}>
                    <p className="text-heading-lg font-semibold text-ink">Dashboard</p>
                    <p className="text-body-md text-ink-muted">
                      Welcome back, Sarah. You have 2 lessons left this week.
                    </p>
                  </Topbar>
                  <div className="flex-1 overflow-auto bg-surface-subtle p-6">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <MetricCard
                        label="Courses in progress"
                        value="3"
                        icon={<BookOpen aria-hidden />}
                        trend={{ value: '+1', direction: 'up' }}
                      />
                      <MetricCard
                        label="Certificates earned"
                        value="1"
                        icon={<GraduationCap aria-hidden />}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Section>
        </div>
      </div>
    </div>
  )
}
