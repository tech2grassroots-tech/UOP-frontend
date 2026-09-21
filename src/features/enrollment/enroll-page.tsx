import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, Building2, CreditCard, ShieldCheck, Smartphone } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { z } from 'zod'
import {
  Alert,
  Button,
  Card,
  ErrorState,
  Field,
  Input,
  Skeleton,
  toast,
} from '@/components/ui'
import { SiteHeader } from '@/components/layout'
import { cn } from '@/lib/cn'
import { formatCurrency } from '@/lib/format'
import {
  useApplyPromoCode,
  useBankTransferDetails,
  useCompleteEnrollment,
  useOrderSummary,
  usePaymentMethods,
  useUssdCodes,
} from '@/api/queries'
import type { PaymentMethodId } from '@/api/types'

const METHOD_ICON: Record<PaymentMethodId, typeof CreditCard> = {
  card: CreditCard,
  'bank-transfer': Building2,
  ussd: Smartphone,
}

const cardSchema = z.object({
  cardholderName: z.string().min(2, 'Enter the name on the card.'),
  cardNumber: z
    .string()
    .transform((value) => value.replace(/\s+/g, ''))
    .pipe(z.string().regex(/^\d{16}$/, 'Card number must be 16 digits.')),
  expiry: z
    .string()
    .regex(/^(0[1-9]|1[0-2])\s?\/\s?\d{2}$/, 'Use MM / YY.'),
  cvv: z.string().regex(/^\d{3,4}$/, 'CVV must be 3 or 4 digits.'),
})

type CardForm = z.input<typeof cardSchema>

function CardDetailsForm({ formId, onValid }: { formId: string; onValid: () => void }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CardForm>({ resolver: zodResolver(cardSchema), mode: 'onBlur' })

  return (
    <form id={formId} onSubmit={handleSubmit(onValid)} className="flex flex-col gap-4">
      <Field label="Cardholder name" error={errors.cardholderName?.message}>
        {(props) => (
          <Input placeholder="Name as shown on card" {...register('cardholderName')} {...props} />
        )}
      </Field>

      <Field label="Card number" error={errors.cardNumber?.message}>
        {(props) => (
          <Input
            inputMode="numeric"
            autoComplete="off"
            placeholder="0000 0000 0000 0000"
            {...register('cardNumber')}
            {...props}
          />
        )}
      </Field>

      <div className="grid gap-4 sm:grid-cols-[1fr_120px]">
        <Field label="Expiry" error={errors.expiry?.message}>
          {(props) => (
            <Input inputMode="numeric" placeholder="MM / YY" {...register('expiry')} {...props} />
          )}
        </Field>
        <Field label="CVV" error={errors.cvv?.message}>
          {(props) => (
            <Input inputMode="numeric" autoComplete="off" placeholder="000" {...register('cvv')} {...props} />
          )}
        </Field>
      </div>
    </form>
  )
}

function BankTransferPanel({ slug }: { slug: string }) {
  const { data, isLoading, isError, error, refetch } = useBankTransferDetails(slug, true)

  if (isLoading) {
    return (
      <div className="flex flex-col gap-3">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-5 w-56" />
        <Skeleton className="h-5 w-48" />
      </div>
    )
  }
  if (isError) return <ErrorState error={error} onRetry={() => void refetch()} />
  if (!data) return null

  const rows = [
    ['Bank', data.bankName],
    ['Account name', data.accountName],
    ['Account number', data.accountNumber],
    ['Reference', data.reference],
  ]

  return (
    <div className="flex flex-col gap-3">
      <p className="text-ui-md text-ink-muted">
        Transfer the total to the account below, then confirm your enrollment here. Use the
        reference so we can match your payment.
      </p>
      <dl className="flex flex-col">
        {rows.map(([label, value]) => (
          <div
            key={label}
            className="flex items-center justify-between gap-4 border-b border-border py-2.5 last:border-0"
          >
            <dt className="text-ui-md font-medium text-ink">{label}</dt>
            <dd className="rounded-sm bg-brand-subtle px-2 py-1 text-label-sm font-semibold text-brand-secondary">
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function UssdPanel({ slug }: { slug: string }) {
  const { data, isLoading, isError, error, refetch } = useUssdCodes(slug, true)

  if (isLoading) {
    return (
      <div className="flex flex-col gap-3">
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-3/4" />
      </div>
    )
  }
  if (isError) return <ErrorState error={error} onRetry={() => void refetch()} />

  return (
    <div className="flex flex-col gap-3">
      <p className="text-ui-md text-ink-muted">
        Dial the code for your bank, follow the prompts, then confirm your enrollment here.
      </p>
      <dl className="flex flex-col">
        {data?.map((entry) => (
          <div
            key={entry.bank}
            className="flex items-center justify-between gap-4 border-b border-border py-2.5 last:border-0"
          >
            <dt className="text-ui-md font-medium text-ink">{entry.bank}</dt>
            <dd className="rounded-sm bg-brand-subtle px-2 py-1 text-label-sm font-semibold text-brand-secondary">
              {entry.code}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

export function EnrollPage() {
  const { slug = '' } = useParams()
  const navigate = useNavigate()
  const [method, setMethod] = useState<PaymentMethodId>('card')
  const [promo, setPromo] = useState('')

  const order = useOrderSummary(slug)
  const methods = usePaymentMethods()
  const applyPromo = useApplyPromoCode(slug)
  const complete = useCompleteEnrollment(slug)

  const submit = () => {
    complete.mutate(method, {
      onSuccess: () => {
        toast.success('You are enrolled. Your first lesson is ready.')
        navigate('/dashboard')
      },
      onError: () => toast.error('We could not complete your enrollment. Try again.'),
    })
  }

  return (
    <div className="min-h-dvh bg-surface">
      <SiteHeader onProfileClick={() => navigate('/dashboard')} />

      <div className="border-b border-border">
        <div className="mx-auto max-w-[1217px] px-6 py-2.5">
          <Link
            to={`/courses/${slug}`}
            className="inline-flex items-center gap-2 text-label-sm font-medium text-ink-muted hover:text-ink"
          >
            <ArrowLeft aria-hidden className="size-4" />
            Back to course
          </Link>
        </div>
      </div>

      <div className="mx-auto max-w-[900px] px-6 py-8">
        <h1 className="text-heading-page font-bold text-ink">Complete your enrollment</h1>

        {order.isError ? (
          <div className="pt-6">
            <ErrorState error={order.error} onRetry={() => void order.refetch()} />
          </div>
        ) : (
          <div className="grid gap-6 pt-6 lg:grid-cols-[minmax(0,1fr)_300px]">
            <div className="flex min-w-0 flex-col gap-6">
              <Card className="p-5">
                <h2 className="text-heading-md font-semibold text-ink">Payment method</h2>
                <fieldset className="flex flex-col gap-3 pt-4">
                  <legend className="sr-only">Choose how to pay</legend>
                  {methods.isLoading
                    ? [0, 1, 2].map((i) => <Skeleton key={i} className="h-[74px] w-full rounded-sm" />)
                    : methods.data?.map((option) => {
                        const Icon = METHOD_ICON[option.id]
                        const selected = method === option.id
                        return (
                          <label
                            key={option.id}
                            className={cn(
                              'flex cursor-pointer items-center gap-3 rounded-sm border p-4 transition-colors',
                              selected
                                ? 'border-brand bg-brand-subtle'
                                : 'border-border hover:bg-surface-subtle',
                            )}
                          >
                            <input
                              type="radio"
                              name="payment-method"
                              value={option.id}
                              checked={selected}
                              onChange={() => setMethod(option.id)}
                              className="size-[18px] shrink-0 accent-[var(--color-brand)]"
                            />
                            <Icon aria-hidden className="size-5 shrink-0 text-ink-muted" />
                            <span className="min-w-0">
                              <span className="block text-ui-md font-semibold text-ink">
                                {option.label}
                              </span>
                              <span className="block text-label-sm text-ink-muted">
                                {option.description}
                              </span>
                            </span>
                          </label>
                        )
                      })}
                </fieldset>
              </Card>

              <Card className="p-5">
                <h2 className="text-heading-md font-semibold text-ink">
                  {method === 'card'
                    ? 'Card details'
                    : method === 'bank-transfer'
                      ? 'Bank transfer'
                      : 'USSD payment'}
                </h2>
                <div className="pt-4">
                  {method === 'card' ? (
                    <CardDetailsForm formId="enroll-card-form" onValid={submit} />
                  ) : method === 'bank-transfer' ? (
                    <BankTransferPanel slug={slug} />
                  ) : (
                    <UssdPanel slug={slug} />
                  )}
                </div>
              </Card>
            </div>

            <aside>
              <Card className="flex flex-col gap-4 p-5">
                <h2 className="text-heading-md font-semibold text-ink">Order summary</h2>

                {order.isLoading || !order.data ? (
                  <>
                    <Skeleton className="h-14 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-11 w-full" />
                  </>
                ) : (
                  <>
                    <div className="flex gap-3">
                      <div className="h-12 w-16 shrink-0 overflow-hidden rounded-sm bg-avatar">
                        {order.data.course.thumbnailUrl ? (
                          <img
                            src={order.data.course.thumbnailUrl}
                            alt=""
                            className="size-full object-cover"
                          />
                        ) : null}
                      </div>
                      <div className="min-w-0">
                        <p className="text-ui-md font-semibold text-ink">
                          {order.data.course.title}
                        </p>
                        <p className="text-label-sm text-ink-muted">
                          {order.data.course.instructorName}
                        </p>
                      </div>
                    </div>

                    <dl className="flex flex-col gap-2 border-t border-border pt-4">
                      <div className="flex items-center justify-between gap-4 text-ui-md">
                        <dt className="text-ink-muted">Original price</dt>
                        <dd className="text-ink-muted line-through">
                          {formatCurrency(
                            order.data.originalPrice.amount,
                            order.data.originalPrice.currency,
                          )}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-4 text-ui-md">
                        <dt className="text-ink-muted">Discount</dt>
                        <dd className="font-medium text-success">
                          -
                          {formatCurrency(
                            order.data.discount.amount,
                            order.data.discount.currency,
                          )}
                        </dd>
                      </div>
                    </dl>

                    <div className="flex gap-2">
                      <Input
                        aria-label="Promo code"
                        placeholder="Promo code"
                        value={promo}
                        onChange={(event) => setPromo(event.target.value)}
                        className="min-w-0 flex-1"
                      />
                      <Button
                        variant="secondary"
                        onClick={() => applyPromo.mutate(promo)}
                        isLoading={applyPromo.isPending}
                        disabled={!promo.trim()}
                      >
                        Apply
                      </Button>
                    </div>

                    {applyPromo.data && !applyPromo.data.valid ? (
                      <Alert variant="danger">{applyPromo.data.message}</Alert>
                    ) : null}

                    <div className="flex items-baseline justify-between gap-4 border-t border-border pt-4">
                      <span className="text-heading-md font-semibold text-ink">Total</span>
                      <span className="text-heading-lg font-bold text-ink">
                        {formatCurrency(order.data.total.amount, order.data.total.currency)}
                      </span>
                    </div>

                    {order.data.discountEndsLabel ? (
                      <p className="text-label-sm font-semibold text-danger">
                        {order.data.discountEndsLabel}
                      </p>
                    ) : null}

                    <Button
                      fullWidth
                      type={method === 'card' ? 'submit' : 'button'}
                      form={method === 'card' ? 'enroll-card-form' : undefined}
                      onClick={method === 'card' ? undefined : submit}
                      isLoading={complete.isPending}
                    >
                      Complete Enrollment ·{' '}
                      {formatCurrency(order.data.total.amount, order.data.total.currency)}
                    </Button>

                    {order.data.guaranteeLabel ? (
                      <p className="flex items-center justify-center gap-1.5 text-label-sm text-ink-muted">
                        <ShieldCheck aria-hidden className="size-4 text-success" />
                        {order.data.guaranteeLabel}
                      </p>
                    ) : null}
                  </>
                )}
              </Card>
            </aside>
          </div>
        )}
      </div>
    </div>
  )
}
