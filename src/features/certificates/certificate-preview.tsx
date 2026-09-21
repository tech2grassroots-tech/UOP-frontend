import { GraduationCap } from 'lucide-react'
import { cn } from '@/lib/cn'
import { formatDate } from '@/lib/format'
import type { Certificate } from '@/api/types'

/**
 * On-screen representation of the certificate. There is no certificate design
 * in the Figma file, so this is composed from the existing tokens: brand-dark
 * ground, the same lettered logo tile as the sidebar, and the type scale.
 * Swap it wholesale once a designer draws one.
 */
export function CertificatePreview({
  certificate,
  className,
}: {
  certificate: Certificate
  className?: string
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center gap-5 rounded-md bg-brand-dark px-6 py-10 text-center sm:px-12',
        className,
      )}
    >
      <div className="flex items-center gap-2 text-on-brand">
        <GraduationCap aria-hidden className="size-5" />
        <span className="text-ui-md font-bold">University of Purpose</span>
      </div>

      <p className="text-label-xs tracking-[0.2em] text-on-dark-muted uppercase">
        Certificate of Completion
      </p>

      <div>
        <p className="text-label-sm text-on-dark-muted">This certifies that</p>
        <p className="pt-2 text-heading-xl font-bold text-on-brand">{certificate.learnerName}</p>
        <p className="pt-3 text-label-sm text-on-dark-muted">has successfully completed</p>
        <p className="pt-2 text-heading-lg font-semibold text-on-brand">
          {certificate.courseTitle}
        </p>
      </div>

      <dl className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 border-t border-white/15 pt-5 text-left">
        <div>
          <dt className="text-label-xs text-on-dark-muted">Issued</dt>
          <dd className="text-label-sm font-semibold text-on-brand">
            {formatDate(certificate.issuedAt)}
          </dd>
        </div>
        <div>
          <dt className="text-label-xs text-on-dark-muted">Instructor</dt>
          <dd className="text-label-sm font-semibold text-on-brand">
            {certificate.instructorName}
          </dd>
        </div>
        {certificate.creditHours ? (
          <div>
            <dt className="text-label-xs text-on-dark-muted">Hours</dt>
            <dd className="text-label-sm font-semibold text-on-brand">
              {certificate.creditHours}
            </dd>
          </div>
        ) : null}
        <div>
          <dt className="text-label-xs text-on-dark-muted">Verification code</dt>
          <dd className="text-label-sm font-semibold text-on-brand">
            {certificate.verificationCode}
          </dd>
        </div>
      </dl>
    </div>
  )
}
