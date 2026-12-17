import { Award, ExternalLink, FolderKanban, MapPin, UserX } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { usePortfolio } from '@/api/queries'
import type { LearnerPortfolio } from '@/api/types'
import { SiteHeader } from '@/components/layout'
import { Avatar, Badge, Button, Card, EmptyState, ErrorState, Skeleton } from '@/components/ui'
import { formatDate } from '@/lib/format'
import { isApiError } from '@/lib/http'

/**
 * Public learner portfolio at `/portfolio/:learnerId`. Shown only when the
 * learner has opted in; private and unknown learners get the same answer.
 */
export function PortfolioPage() {
  const { learnerId = '' } = useParams()
  const portfolio = usePortfolio(learnerId)
  const isMissing =
    portfolio.isError && isApiError(portfolio.error) && [400, 404].includes(portfolio.error.status)

  return (
    <div className="min-h-dvh bg-surface">
      <SiteHeader />

      <main className="mx-auto max-w-250 px-6 py-8">
        {portfolio.isLoading ? (
          <PortfolioSkeleton />
        ) : isMissing ? (
          <EmptyState
            title="Portfolio not available"
            description="This portfolio is private or does not exist."
            icon={<UserX aria-hidden strokeWidth={1.5} />}
            action={
              <Button asChild variant="secondary" size="sm">
                <Link to="/courses">Explore courses</Link>
              </Button>
            }
          />
        ) : portfolio.isError || !portfolio.data ? (
          <ErrorState
            title="We could not load this portfolio"
            error={portfolio.error}
            onRetry={() => void portfolio.refetch()}
          />
        ) : (
          <Portfolio portfolio={portfolio.data} />
        )}
      </main>
    </div>
  )
}

function Portfolio({ portfolio }: { portfolio: LearnerPortfolio }) {
  const name = `${portfolio.firstName} ${portfolio.lastName}`.trim()

  return (
    <div className="flex flex-col gap-6">
      <Card className="flex flex-col gap-5 rounded-lg p-5 sm:flex-row sm:items-start md:p-7">
        <Avatar size="xl" src={portfolio.avatarUrl} name={name} />
        <div className="flex min-w-0 flex-col gap-2">
          <h1 className="text-heading-page font-bold wrap-break-word text-ink">{name}</h1>
          {portfolio.headline && <p className="text-body-lg text-ink-muted">{portfolio.headline}</p>}
          {portfolio.location && (
            <p className="flex items-center gap-1.5 text-label-sm text-ink-muted">
              <MapPin aria-hidden className="size-4" />
              {portfolio.location}
            </p>
          )}
          {portfolio.bio && (
            <p className="pt-2 text-body-md whitespace-pre-line text-ink">{portfolio.bio}</p>
          )}
        </div>
      </Card>

      {(portfolio.skills.length > 0 || portfolio.interests.length > 0) && (
        <Card className="flex flex-col gap-5 rounded-lg p-5 md:p-7">
          <TagList title="Skills" items={portfolio.skills} />
          <TagList title="Interests" items={portfolio.interests} />
        </Card>
      )}

      <section aria-labelledby="portfolio-projects" className="flex flex-col gap-3">
        <h2 id="portfolio-projects" className="text-heading-section font-bold text-ink">
          Projects
        </h2>
        {portfolio.projects.length ? (
          <ul className="grid gap-4 md:grid-cols-2">
            {portfolio.projects.map((project) => (
              <li key={project.id}>
                <Card className="flex h-full flex-col gap-3 rounded-lg p-5">
                  <h3 className="text-heading-md font-semibold wrap-break-word text-ink">{project.title}</h3>
                  <p className="text-ui-md whitespace-pre-line text-ink-muted">{project.description}</p>
                  {project.technologies.length > 0 && (
                    <ul className="flex flex-wrap gap-2" aria-label="Technologies">
                      {project.technologies.map((technology) => (
                        <li key={technology}>
                          <Badge variant="neutral" size="sm">
                            {technology}
                          </Badge>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-auto flex flex-wrap items-center gap-3 pt-2 text-label-sm text-ink-muted">
                    {project.completedAt && (
                      // Date-only value: read as a local calendar date, not UTC midnight.
                      <span>Completed {formatDate(new Date(`${project.completedAt}T00:00:00`))}</span>
                    )}
                    {project.projectUrl && (
                      <a
                        href={project.projectUrl}
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                        className="inline-flex items-center gap-1 font-semibold text-brand hover:underline"
                      >
                        View project
                        <ExternalLink aria-hidden className="size-3.5" />
                      </a>
                    )}
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            title="No projects yet"
            icon={<FolderKanban aria-hidden strokeWidth={1.5} />}
          />
        )}
      </section>

      <section aria-labelledby="portfolio-certificates" className="flex flex-col gap-3">
        <h2 id="portfolio-certificates" className="text-heading-section font-bold text-ink">
          Certificates
        </h2>
        {portfolio.certificates.length ? (
          <ul className="flex flex-col gap-3">
            {portfolio.certificates.map((certificate) => (
              <li key={certificate.verificationCode}>
                <Card className="flex flex-col gap-3 rounded-lg p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <Award aria-hidden className="mt-0.5 size-5 shrink-0 text-brand" />
                    <div>
                      <Link
                        to={`/courses/${certificate.courseSlug}`}
                        className="text-heading-md font-semibold text-ink hover:underline"
                      >
                        {certificate.courseTitle}
                      </Link>
                      <p className="text-label-sm text-ink-muted">
                        Issued {formatDate(certificate.issuedAt)}
                        {certificate.creditHours ? ` · ${certificate.creditHours} credit hours` : ''}
                      </p>
                    </div>
                  </div>
                  <Button asChild variant="secondary" size="sm">
                    <Link to={`/verify/${encodeURIComponent(certificate.verificationCode)}`}>
                      Verify {certificate.verificationCode}
                    </Link>
                  </Button>
                </Card>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="No certificates yet" icon={<Award aria-hidden strokeWidth={1.5} />} />
        )}
      </section>
    </div>
  )
}

function TagList({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null
  return (
    <div className="flex flex-col gap-2">
      <h2 className="text-label-sm font-semibold text-ink">{title}</h2>
      <ul className="flex flex-wrap gap-2">
        {items.map((item) => (
          <li key={item}>
            <Badge variant="neutral" className="text-ink">
              {item}
            </Badge>
          </li>
        ))}
      </ul>
    </div>
  )
}

function PortfolioSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <Card className="flex gap-5 rounded-lg p-5 md:p-7">
        <Skeleton className="size-20 shrink-0 rounded-full" />
        <div className="flex flex-1 flex-col gap-3">
          <Skeleton className="h-8 w-64 max-w-full" />
          <Skeleton className="h-4 w-80 max-w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      </Card>
      <Skeleton className="h-32 w-full rounded-lg" />
      <Skeleton className="h-32 w-full rounded-lg" />
    </div>
  )
}
