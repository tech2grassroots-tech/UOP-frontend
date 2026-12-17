import { ArrowRight, Check, Star } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Avatar,
  Badge,
  Breadcrumb,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Separator,
  Skeleton,
  SkeletonText,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui'
import { SiteHeader } from '@/components/layout'
import { SignInDialog, useSession } from '@/features/auth'
import { useCourse } from '@/api/queries'
import { formatCurrency, formatDurationShort } from '@/lib/format'
import type { CourseDetail, Module } from '@/api/types'

function moduleMeta(module: Module) {
  const minutes = module.lessons.reduce((total, lesson) => total + lesson.durationMinutes, 0)
  return `${module.lessons.length} Lessons · ${formatDurationShort(minutes)}`
}

function Hero({ course }: { course: CourseDetail }) {
  return (
    <div className="relative overflow-hidden rounded-md bg-ink">
      {course.heroImageUrl ? (
        <img
          src={course.heroImageUrl}
          alt=""
          className="absolute inset-0 size-full object-cover opacity-45"
        />
      ) : null}
      <div className="relative flex flex-col gap-3 p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-3">
          {course.isBestseller ? <Badge size="sm">BESTSELLER</Badge> : null}
          {course.rating ? (
            <span className="flex items-center gap-1.5 text-label-sm font-semibold text-white">
              <Star aria-hidden className="size-3.5 fill-[#F5A623] text-[#F5A623]" />
              {course.rating.toFixed(1)}
              <span className="font-normal text-white/70">
                ({course.ratingCount?.toLocaleString('en-NG')} reviews)
              </span>
            </span>
          ) : null}
        </div>

        <h1 className="max-w-xl text-heading-page font-bold text-white">{course.title}</h1>
        <p className="max-w-lg text-ui-md text-white/80">{course.summary}</p>

        <div className="flex items-center gap-2.5 pt-2">
          <Avatar size="sm" name={course.instructor.name} src={course.instructor.avatarUrl} />
          <div>
            <p className="text-label-xs text-white/70">Instructor</p>
            <p className="text-ui-md font-semibold text-white">{course.instructor.name}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

function PriceCard({
  course,
  onEnroll,
}: {
  course: CourseDetail
  onEnroll: () => void
}) {
  return (
    <Card className="flex flex-col gap-4 p-5">
      <div className="flex flex-wrap items-baseline gap-2">
        <span className="text-heading-page font-bold text-ink">
          {formatCurrency(course.price.amount, course.price.currency)}
        </span>
        {course.originalPrice ? (
          <span className="text-heading-md text-ink-muted line-through">
            {formatCurrency(course.originalPrice.amount, course.originalPrice.currency)}
          </span>
        ) : null}
      </div>

      {course.discountEndsLabel ? (
        <p className="text-label-sm font-semibold text-danger">{course.discountEndsLabel}</p>
      ) : null}

      <Button fullWidth onClick={onEnroll}>
        Enroll Now
      </Button>

      {course.guaranteeLabel ? (
        <p className="text-center text-label-sm text-ink-muted">{course.guaranteeLabel}</p>
      ) : null}
    </Card>
  )
}

export function CourseDetailsPage() {
  const { slug = '' } = useParams()
  const navigate = useNavigate()
  const { isSignedIn } = useSession()
  const [authOpen, setAuthOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('overview')
  const { data: course, isLoading, isError, error, refetch } = useCourse(slug)

  /** Signed-out learners authenticate first, then continue to enrollment. */
  const startEnrollment = () => {
    if (isSignedIn) {
      navigate(`/courses/${slug}/enroll`)
      return
    }

    setAuthOpen(true)
  }

  return (
    <div className="min-h-dvh bg-surface">
      <SiteHeader />

      <div className="border-b border-border">
        <div className="mx-auto max-w-[1217px] px-6 py-2.5">
          <Breadcrumb
            items={[
              { label: 'Courses', href: '/courses' },
              { label: course?.title ?? 'Course' },
            ]}
          />
        </div>
      </div>

      <div className="mx-auto max-w-[1060px] px-6 py-8">
        {isLoading ? (
          <div className="grid gap-8 lg:grid-cols-[minmax(0,700px)_280px]">
            <div className="flex flex-col gap-6">
              <Skeleton className="aspect-[700/259] w-full rounded-md" />
              <Skeleton className="h-10 w-80" />
              <SkeletonText lines={4} />
            </div>
            <div className="flex flex-col gap-5">
              <Skeleton className="h-44 w-full rounded-md" />
              <Skeleton className="h-56 w-full rounded-md" />
            </div>
          </div>
        ) : isError ? (
          <ErrorState error={error} onRetry={() => void refetch()} />
        ) : !course ? (
          <EmptyState
            title="Course not found"
            description="That course may have been unpublished. Browse the catalogue for what is available now."
            action={
              <Button asChild variant="secondary" size="sm">
                <Link to="/courses">Browse courses</Link>
              </Button>
            }
          />
        ) : (
          <div className="grid gap-8 lg:grid-cols-[minmax(0,700px)_280px]">
            <div className="flex min-w-0 flex-col gap-6">
              <Hero course={course} />

              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList>
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="curriculum">Curriculum</TabsTrigger>
                  <TabsTrigger value="reviews">Reviews</TabsTrigger>
                  <TabsTrigger value="faqs">FAQs</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="flex flex-col gap-8 pt-6">
                  <section>
                    <h2 className="text-heading-lg font-semibold text-ink">About This Course</h2>
                    <p className="pt-3 text-ui-md leading-6 text-ink-muted">{course.about}</p>
                  </section>

                  <section>
                    <h2 className="text-heading-lg font-semibold text-ink">What You Will Learn</h2>
                    <ul className="grid gap-4 pt-4 sm:grid-cols-2">
                      {course.outcomes.map((outcome) => (
                        <li key={outcome} className="flex gap-2.5">
                          <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-brand text-on-brand">
                            <Check aria-hidden className="size-2.5" strokeWidth={3} />
                          </span>
                          <span className="text-ui-md leading-6 text-ink-muted">{outcome}</span>
                        </li>
                      ))}
                    </ul>
                  </section>

                  <section>
                    <div className="flex items-center justify-between gap-4">
                      <h2 className="text-heading-lg font-semibold text-ink">
                        Curriculum Highlights
                      </h2>
                      <Button variant="link" onClick={() => setActiveTab('curriculum')}>
                        View Full Curriculum
                      </Button>
                    </div>
                    <div className="flex flex-col gap-3 pt-4">
                      {course.modules.map((module, index) => (
                        <Card key={module.id} className="px-4">
                          <Accordion type="single" collapsible defaultValue={index === 0 ? module.id : undefined}>
                            <AccordionItem value={module.id}>
                              <AccordionTrigger>
                                <span className="flex items-center gap-3">
                                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-border text-label-sm font-semibold text-ink-muted">
                                    {index + 1}
                                  </span>
                                  {module.title}
                                </span>
                                <span className="ml-auto pr-3 text-label-sm font-normal text-ink-muted">
                                  {moduleMeta(module)}
                                </span>
                              </AccordionTrigger>
                              <AccordionContent>
                                <ul className="flex flex-col gap-2">
                                  {module.lessons.map((lesson) => (
                                    <li
                                      key={lesson.id}
                                      className="flex items-center justify-between gap-4 text-ui-md"
                                    >
                                      <span className="text-ink-muted">{lesson.title}</span>
                                      <span className="shrink-0 text-label-sm text-ink-muted">
                                        {formatDurationShort(lesson.durationMinutes)}
                                      </span>
                                    </li>
                                  ))}
                                </ul>
                              </AccordionContent>
                            </AccordionItem>
                          </Accordion>
                        </Card>
                      ))}
                    </div>
                  </section>
                </TabsContent>

                <TabsContent value="curriculum" className="flex flex-col gap-4 pt-6">
                  <Card className="divide-y divide-border">
                    {course.modules.map((module, index) => (
                      <div key={module.id} className="p-5">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h3 className="text-heading-md font-semibold text-ink">
                            Module {index + 1}: {module.title}
                          </h3>
                          <span className="text-label-sm text-ink-muted">{moduleMeta(module)}</span>
                        </div>
                        <ul className="flex flex-col gap-2 pt-3">
                          {module.lessons.map((lesson) => (
                            <li
                              key={lesson.id}
                              className="flex items-center justify-between gap-4 text-ui-md text-ink-muted"
                            >
                              <span className="flex items-center gap-2">
                                <Badge variant="neutral" size="sm" shape="square">
                                  {lesson.type}
                                </Badge>
                                {lesson.title}
                              </span>
                              <span className="shrink-0 text-label-sm">
                                {formatDurationShort(lesson.durationMinutes)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </Card>

                  <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
                    <div>
                      <p className="text-heading-md font-semibold text-ink">Final assessment</p>
                      <p className="pt-0.5 text-ui-md text-ink-muted">
                        Pass it to earn your certificate.
                      </p>
                    </div>
                    <Button asChild variant="secondary">
                      <Link to={`/courses/${course.slug}/assessment`}>Take assessment</Link>
                    </Button>
                  </Card>
                </TabsContent>

                <TabsContent value="reviews" className="pt-6">
                  {course.reviews.length ? (
                    <div className="flex flex-col gap-4">
                      {course.reviews.map((review) => (
                        <Card key={review.id} className="p-5">
                          <div className="flex items-center gap-1">
                            {Array.from({ length: 5 }).map((_, index) => (
                              <Star
                                key={index}
                                aria-hidden
                                className={
                                  index < review.rating
                                    ? 'size-3.5 fill-[#F5A623] text-[#F5A623]'
                                    : 'size-3.5 text-border'
                                }
                              />
                            ))}
                            <span className="sr-only">{review.rating} out of 5</span>
                          </div>
                          <p className="pt-3 text-ui-md leading-6 text-ink-muted">{review.body}</p>
                          <Separator className="my-4" />
                          <p className="text-label-sm font-semibold text-ink">{review.author}</p>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <EmptyState
                      title="No reviews yet"
                      description="Reviews appear once learners complete the course."
                    />
                  )}
                </TabsContent>

                <TabsContent value="faqs" className="pt-6">
                  <Card className="px-5">
                    <Accordion type="single" collapsible>
                      {course.faqs.map((faq) => (
                        <AccordionItem key={faq.question} value={faq.question}>
                          <AccordionTrigger>{faq.question}</AccordionTrigger>
                          <AccordionContent>{faq.answer}</AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>

            <aside className="flex flex-col gap-5">
              <PriceCard course={course} onEnroll={startEnrollment} />

              <Card className="p-5">
                <h2 className="text-heading-md font-semibold text-ink">What&rsquo;s Included</h2>
                <ul className="flex flex-col gap-3 pt-4">
                  {course.includes.map((item) => (
                    <li key={item} className="flex gap-2.5">
                      <ArrowRight aria-hidden className="mt-1 size-3.5 shrink-0 text-brand" />
                      <span className="text-ui-md leading-5 text-ink-muted">{item}</span>
                    </li>
                  ))}
                </ul>
              </Card>

              <Card className="p-5">
                <h2 className="text-heading-md font-semibold text-ink">Your Instructor</h2>
                <div className="flex items-center gap-3 pt-4">
                  <Avatar size="md" name={course.instructor.name} src={course.instructor.avatarUrl} />
                  <div>
                    <p className="text-ui-md font-semibold text-ink">
                      {course.instructor.hasProfile ? (
                        <Link to={`/experts/${course.instructor.id}`} className="hover:text-brand hover:underline">
                          {course.instructor.name}
                        </Link>
                      ) : (
                        course.instructor.name
                      )}
                    </p>
                    <p className="text-label-sm text-ink-muted">{course.instructor.title}</p>
                  </div>
                </div>
                <p className="pt-4 text-ui-md leading-5 text-ink-muted">{course.instructor.bio}</p>
                {/* Only approved experts have a profile page; catalogue instructors show the bio above only. */}
                {course.instructor.hasProfile ? (
                  <Button asChild variant="link" className="mt-3">
                    <Link to={`/experts/${course.instructor.id}`}>View profile</Link>
                  </Button>
                ) : null}
              </Card>
            </aside>
          </div>
        )}
      </div>

      <SignInDialog
        open={authOpen}
        onOpenChange={setAuthOpen}
        returnTo={`/courses/${slug}`}
        onAuthenticated={() => navigate(`/courses/${slug}/enroll`)}
        context={
          course
            ? {
                courseTitle: course.title,
                price: course.price,
                originalPrice: course.originalPrice,
              }
            : undefined
        }
      />
    </div>
  )
}
