import { ArrowLeft, Download, Link2, ShieldCheck } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import {
  Breadcrumb,
  Button,
  Card,
  ErrorState,
  Separator,
  Skeleton,
  toast,
} from '@/components/ui'
import { LearnerShell } from '@/features/dashboard/learner-shell'
import { CertificatePreview } from './certificate-preview'
import { useCertificate } from '@/api/queries'
import { formatDate } from '@/lib/format'
import { useState } from 'react'
import { http } from '@/lib/http'

export function CertificateDetailsPage() {
  const { id = '' } = useParams()
  const { data: certificate, isLoading, isError, error, refetch } = useCertificate(id)
    const [isDownloading, setIsDownloading] = useState(false)

  const verifyUrl = certificate
    ? `${window.location.origin}/verify/${certificate.verificationCode}`
    : ''

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(verifyUrl)
      toast.success('Verification link copied.')
    } catch {
      toast.error('Your browser blocked the copy. Select the link and copy it manually.')
    }
  }

    const download = async () => {
    if (!certificate || isDownloading) return

    setIsDownloading(true)

    try {
      const response = await http.get<Blob>(
        `/me/certificates/${certificate.id}/download`,
        { responseType: 'blob' },
      )

      const file = new Blob([response.data], {
        type: 'application/pdf',
      })

      const url = URL.createObjectURL(file)
      const anchor = document.createElement('a')

      anchor.href = url
      anchor.download = `UOP-Certificate-${certificate.verificationCode}.pdf`

      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()

      window.setTimeout(() => URL.revokeObjectURL(url), 1000)

      toast.success('Certificate downloaded successfully.')
    } catch {
      toast.error('Could not download certificate. Please try again.')
    } finally {
      setIsDownloading(false)
    }
  }

  return (
    <LearnerShell>
      <Breadcrumb
        items={[{ label: 'Certificates', href: '/certificates' }, { label: 'Certificate' }]}
      />

      {isLoading ? (
        <div className="flex flex-col gap-5 pt-4">
          <Skeleton className="h-72 w-full rounded-md" />
          <Skeleton className="h-40 w-full rounded-md" />
        </div>
      ) : isError || !certificate ? (
        <div className="pt-6">
          <ErrorState
            title="We could not load this certificate"
            error={error}
            onRetry={() => void refetch()}
          />
        </div>
      ) : (
        <div className="flex flex-col gap-5 pt-4">
          <CertificatePreview certificate={certificate} />

          <Card className="p-5">
            <h2 className="text-heading-md font-semibold text-ink">Details</h2>
            <dl className="grid gap-4 pt-4 sm:grid-cols-2">
              {[
                ['Course', certificate.courseTitle],
                ['Awarded to', certificate.learnerName],
                ['Issued', formatDate(certificate.issuedAt)],
                ['Instructor', certificate.instructorName],
                ...(certificate.finalScore
                  ? ([['Final score', `${certificate.finalScore}%`]] as [string, string][])
                  : []),
                ['Verification code', certificate.verificationCode],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-label-xs tracking-[0.05em] text-ink-muted uppercase">
                    {label}
                  </dt>
                  <dd className="pt-1 text-ui-md font-medium text-ink">{value}</dd>
                </div>
              ))}
            </dl>

            <Separator className="my-5" />

            <div className="flex flex-wrap gap-3">
                            <Button onClick={() => void download()} disabled={isDownloading}>
                <Download aria-hidden />
                {isDownloading ? 'Preparing PDF...' : 'Download PDF'}
              </Button>
              <Button variant="secondary" onClick={copyLink}>
                <Link2 aria-hidden />
                Copy verification link
              </Button>
              <Button asChild variant="secondary">
                <Link to={`/verify/${certificate.verificationCode}`}>
                  <ShieldCheck aria-hidden />
                  Check verification page
                </Link>
              </Button>
            </div>
          </Card>

          <div>
            <Button asChild variant="link">
              <Link to="/certificates">
                <ArrowLeft aria-hidden />
                All certificates
              </Link>
            </Button>
          </div>
        </div>
      )}
    </LearnerShell>
  )
}
