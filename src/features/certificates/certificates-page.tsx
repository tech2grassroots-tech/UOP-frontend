import { Award, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  IconBox,
  Skeleton,
} from '@/components/ui'
import { LearnerShell } from '@/features/dashboard/learner-shell'
import { useCertificates } from '@/api/queries'
import { formatDate } from '@/lib/format'

function RowSkeleton() {
  return (
    <Card className="flex items-center gap-4 p-5">
      <Skeleton className="size-10 rounded-sm" />
      <div className="flex flex-1 flex-col gap-2">
        <Skeleton className="h-5 w-64" />
        <Skeleton className="h-4 w-40" />
      </div>
      <Skeleton className="h-9 w-24" />
    </Card>
  )
}

export function CertificatesPage() {
  const { data, isLoading, isError, error, refetch } = useCertificates()

  return (
    <LearnerShell>
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-heading-page font-bold text-ink">Certificates</h1>
          <p className="pt-1 text-body-lg text-ink-muted">
            Everything you have finished, ready to share.
          </p>
        </div>
        <Button asChild variant="secondary" size="sm">
          <Link to="/verify">Verify a certificate</Link>
        </Button>
      </header>

      <div className="flex flex-col gap-4 pt-8">
        {isLoading ? (
          <>
            <RowSkeleton />
            <RowSkeleton />
          </>
        ) : isError ? (
          <ErrorState error={error} onRetry={() => void refetch()} />
        ) : data?.length ? (
          data.map((certificate) => (
            <Card key={certificate.id} className="flex flex-wrap items-center gap-4 p-5">
              <IconBox tone="brand" size="sm">
                <Award aria-hidden strokeWidth={1.5} />
              </IconBox>

              <div className="min-w-0 flex-1">
                <p className="text-heading-md font-semibold text-ink">
                  {certificate.courseTitle}
                </p>
                <p className="pt-0.5 text-ui-md text-ink-muted">
                  Issued {formatDate(certificate.issuedAt)} · {certificate.verificationCode}
                </p>
              </div>

              <Button asChild variant="secondary" size="sm">
                <Link to={`/certificates/${certificate.id}`}>
                  View
                  <ArrowRight aria-hidden />
                </Link>
              </Button>
            </Card>
          ))
        ) : (
          <EmptyState
            title="No certificates yet"
            description="Finish a course and pass its assessment to earn your first certificate."
            icon={<Award aria-hidden strokeWidth={1.5} />}
            action={
              <Button asChild variant="secondary" size="sm">
                <Link to="/courses">Browse courses</Link>
              </Button>
            }
          />
        )}
      </div>
    </LearnerShell>
  )
}
