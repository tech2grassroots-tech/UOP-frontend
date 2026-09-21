import { ShieldAlert, ShieldCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import {
  Alert,
  Button,
  Card,
  Field,
  IconBox,
  Input,
  Spinner,
} from '@/components/ui'
import { SiteHeader } from '@/components/layout'
import { CertificatePreview } from './certificate-preview'
import { useVerifyCertificate } from '@/api/queries'
import { formatDate } from '@/lib/format'

/**
 * Public page. An employer pastes a code and gets a yes or no. It never
 * requires a session, so it must not be mounted behind the learner shell.
 */
export function VerifyCertificatePage() {
  const { code: codeFromUrl } = useParams()
  const [code, setCode] = useState(codeFromUrl ?? '')
  const verify = useVerifyCertificate()

  useEffect(() => {
    if (codeFromUrl) verify.mutate(codeFromUrl)
    // Runs once for a code that arrived in the URL.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [codeFromUrl])

  const result = verify.data

  return (
    <div className="min-h-dvh bg-surface-subtle">
      <SiteHeader showSearch={false} profileLabel="Sign In" />

      <div className="mx-auto max-w-[680px] px-6 py-10">
        <header className="text-center">
          <IconBox tone="brand" className="mx-auto">
            <ShieldCheck aria-hidden strokeWidth={1.5} />
          </IconBox>
          <h1 className="pt-4 text-heading-page font-bold text-ink">Verify a certificate</h1>
          <p className="pt-2 text-body-lg text-ink-muted">
            Enter the code printed on the certificate to confirm it was issued by University of
            Purpose.
          </p>
        </header>

        <Card className="mt-8 p-5">
          <form
            className="flex flex-col gap-4 sm:flex-row sm:items-end"
            onSubmit={(event) => {
              event.preventDefault()
              verify.mutate(code)
            }}
          >
            <Field label="Verification code" className="flex-1">
              {(props) => (
                <Input
                  placeholder="UOP-0000-0000"
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  autoComplete="off"
                  {...props}
                />
              )}
            </Field>
            <Button type="submit" isLoading={verify.isPending} disabled={!code.trim()}>
              Verify
            </Button>
          </form>
        </Card>

        <div className="pt-6">
          {verify.isPending ? (
            <div className="flex items-center justify-center gap-3 py-10 text-ink-muted">
              <Spinner />
              <span className="text-ui-md">Checking the register</span>
            </div>
          ) : verify.isError ? (
            <Alert variant="danger" title="We could not complete the check">
              Something went wrong on our side. Try again in a moment.
            </Alert>
          ) : result?.status === 'valid' && result.certificate ? (
            <div className="flex flex-col gap-5">
              <Alert variant="success" title="This certificate is genuine">
                Issued to {result.certificate.learnerName} on{' '}
                {formatDate(result.certificate.issuedAt)}. Checked{' '}
                {formatDate(result.checkedAt)}.
              </Alert>
              <CertificatePreview certificate={result.certificate} />
            </div>
          ) : result ? (
            <Card className="flex flex-col items-center gap-4 p-8 text-center">
              <IconBox tone="danger">
                <ShieldAlert aria-hidden strokeWidth={1.5} />
              </IconBox>
              <div>
                <p className="text-heading-md font-semibold text-ink">
                  {result.status === 'revoked'
                    ? 'This certificate has been revoked'
                    : 'No certificate matches that code'}
                </p>
                <p className="pt-1 text-ui-md text-ink-muted">
                  {result.status === 'revoked'
                    ? 'It was issued but has since been withdrawn. Contact us if you believe this is wrong.'
                    : 'Check the code for typos. Codes look like UOP-4F2A-91BD.'}
                </p>
              </div>
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  )
}
