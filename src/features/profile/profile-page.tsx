import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Copy, ExternalLink, Sparkles } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { z } from 'zod'
import { useProfile, useUpdateProfile } from '@/api/queries'
import type { LearnerProfile } from '@/api/types'
import {
  Badge,
  Button,
  Card,
  ErrorState,
  Field,
  Input,
  Skeleton,
  Switch,
  Textarea,
  toast,
} from '@/components/ui'
import { errorMessage } from '@/lib/http'
import { LearnerShell } from '@/features/dashboard/learner-shell'

const listText = (noun: string) =>
  z
    .string()
    .max(1100, `${noun} input is too long.`)
    .superRefine((value, context) => {
      const items = value.split(',').map((item) => item.trim()).filter(Boolean)
      if (items.length > 20) {
        context.addIssue({ code: 'custom', message: `You can add a maximum of 20 ${noun.toLowerCase()}.` })
      }
      if (items.some((item) => item.length > 50)) {
        context.addIssue({ code: 'custom', message: `Each entry must be 50 characters or fewer.` })
      }
    })

const profileSchema = z.object({
  firstName: z.string().trim().min(1, 'Enter your first name.').max(80, 'Maximum 80 characters.'),
  lastName: z.string().trim().max(80, 'Maximum 80 characters.'),
  headline: z.string().trim().max(120, 'Maximum 120 characters.'),
  bio: z.string().trim().max(500, 'Maximum 500 characters.'),
  location: z.string().trim().max(120, 'Maximum 120 characters.'),
  interestsText: listText('Interests'),
})

type ProfileFormValues = z.infer<typeof profileSchema>

function toProfileFormValues(profile: LearnerProfile): ProfileFormValues {
  return {
    firstName: profile.firstName ?? '',
    lastName: profile.lastName ?? '',
    headline: profile.headline ?? '',
    bio: profile.bio ?? '',
    location: profile.location ?? '',
    interestsText: (profile.interests ?? []).join(', '),
  }
}

/** Comma list to array. Duplicates ignoring case are dropped, as the API rejects them. */
function toStringArray(value: string): string[] {
  const seen = new Set<string>()
  return value
    .split(',')
    .map((item) => item.trim())
    .filter((item) => {
      const key = item.toLowerCase()
      if (!item || seen.has(key)) return false
      seen.add(key)
      return true
    })
}

export function ProfilePage() {
  const profile = useProfile()
  const updateProfile = useUpdateProfile()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      headline: '',
      bio: '',
      location: '',
      interestsText: '',
    },
  })

  // Populate the form when the learner's profile has loaded.
  // Avoid replacing anything the learner is currently editing.
  useEffect(() => {
    if (profile.data && !isDirty) {
      reset(toProfileFormValues(profile.data))
    }
  }, [profile.data, isDirty, reset])

  // Skills are managed on /skills and are not sent from here, so saving this
  // form can never overwrite them.
  const saveProfile = async (values: ProfileFormValues) => {
    try {
      const updatedProfile = await updateProfile.mutateAsync({
        firstName: values.firstName,
        lastName: values.lastName,
        headline: values.headline,
        bio: values.bio,
        location: values.location,
        interests: toStringArray(values.interestsText),
      })

      reset(toProfileFormValues(updatedProfile))
      toast.success('Your profile has been updated.')
    } catch (error) {
      toast.error(errorMessage(error, 'Unable to update your profile. Please try again.'))
    }
  }

  if (profile.isLoading) {
    return (
      <LearnerShell>
        <div className="flex flex-col gap-6">
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-80" />
          </div>
          <Card className="rounded-lg p-5 md:p-7">
            <div className="flex flex-col gap-5">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-32" />
            </div>
          </Card>
        </div>
      </LearnerShell>
    )
  }

  if (profile.isError || !profile.data) {
    return (
      <LearnerShell>
        <ErrorState
          title="Unable to load your profile"
          error={profile.error}
          onRetry={() => void profile.refetch()}
        />
      </LearnerShell>
    )
  }

  const learner = profile.data

  return (
    <LearnerShell>
      <div className="flex flex-col gap-6">
        <header>
          <h1 className="text-heading-page font-bold text-ink">My Profile</h1>
          <p className="pt-1 text-body-lg text-ink-muted">
            Manage the personal information displayed on your learner profile.
          </p>
        </header>

        <Card className="rounded-lg p-5 md:p-7">
          <div className="mb-6">
            <h2 className="text-heading-md font-semibold text-ink">Personal information</h2>
            <p className="mt-1 text-ui-md text-ink-muted">
              Keep your details accurate so people can understand who you are and what you do.
            </p>
          </div>

          <form
            className="flex flex-col gap-5"
            onSubmit={handleSubmit((values) => void saveProfile(values))}
          >
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <Field label="First name" required error={errors.firstName?.message}>
                {(props) => (
                  <Input
                    autoComplete="given-name"
                    placeholder="Enter your first name"
                    {...register('firstName')}
                    {...props}
                  />
                )}
              </Field>

              <Field label="Last name" error={errors.lastName?.message}>
                {(props) => (
                  <Input
                    autoComplete="family-name"
                    placeholder="Enter your last name"
                    {...register('lastName')}
                    {...props}
                  />
                )}
              </Field>
            </div>

            <Field label="Professional headline" error={errors.headline?.message}>
              {(props) => (
                <Input
                  placeholder="e.g. Software Developer | UI/UX Designer | Student"
                  maxLength={120}
                  {...register('headline')}
                  {...props}
                />
              )}
            </Field>

            <Field label="About me" error={errors.bio?.message}>
              {(props) => (
                <Textarea
                  placeholder="Write a short introduction about yourself, your experience and what you are working towards."
                  maxLength={500}
                  rows={4}
                  {...register('bio')}
                  {...props}
                />
              )}
            </Field>

            <Field label="Location" error={errors.location?.message}>
              {(props) => (
                <Input
                  placeholder="e.g. Lagos, Nigeria"
                  maxLength={120}
                  autoComplete="address-level2"
                  {...register('location')}
                  {...props}
                />
              )}
            </Field>

            <section aria-labelledby="profile-skills" className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 id="profile-skills" className="text-label-sm font-semibold text-ink">
                  Skills
                </h3>
                <Button asChild variant="secondary" size="sm">
                  <Link to="/skills">
                    <Sparkles aria-hidden />
                    Manage skills
                  </Link>
                </Button>
              </div>
              {learner.skills.length ? (
                <ul className="flex flex-wrap gap-2">
                  {learner.skills.map((skill) => (
                    <li key={skill}>
                      <Badge variant="neutral" className="text-ink">
                        {skill}
                      </Badge>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-ui-md text-ink-muted">You have not added any skills yet.</p>
              )}
            </section>

            <Field
              label="Interests"
              error={errors.interestsText?.message}
              hint="Separate each interest with a comma. You can add up to 20 interests."
            >
              {(props) => (
                <Input
                  placeholder="e.g. Technology, Entrepreneurship, Education"
                  maxLength={1100}
                  {...register('interestsText')}
                  {...props}
                />
              )}
            </Field>

            <Field
              label="Email address"
              hint="Your email address is managed through your account and cannot be changed here."
            >
              {(props) => <Input type="email" value={learner.email} readOnly {...props} />}
            </Field>

            <div className="flex flex-wrap items-center gap-3 border-t border-border pt-5">
              <Button
                type="submit"
                isLoading={updateProfile.isPending}
                disabled={!isDirty || updateProfile.isPending}
              >
                Save changes
              </Button>

              <Button
                type="button"
                variant="secondary"
                disabled={!isDirty || updateProfile.isPending}
                onClick={() => reset(toProfileFormValues(learner))}
              >
                Discard changes
              </Button>
            </div>
          </form>
        </Card>

        <PortfolioVisibilityCard learner={learner} />
      </div>
    </LearnerShell>
  )
}

/**
 * Opt in to the public portfolio. The switch saves immediately and sends only
 * `portfolioPublic`, so unsaved edits in the form above are not affected.
 */
function PortfolioVisibilityCard({ learner }: { learner: LearnerProfile }) {
  const updateProfile = useUpdateProfile()
  const path = `/portfolio/${learner.id}`
  const isPublic = learner.portfolioPublic

  const setPublic = async (portfolioPublic: boolean) => {
    try {
      await updateProfile.mutateAsync({ portfolioPublic })
      toast.success(portfolioPublic ? 'Your portfolio is now public.' : 'Your portfolio is now private.')
    } catch (error) {
      toast.error(errorMessage(error, 'We could not change your portfolio visibility. Please try again.'))
    }
  }

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(new URL(path, window.location.origin).toString())
      toast.success('Portfolio link copied.')
    } catch {
      toast.error('We could not copy the link. Open your portfolio and copy it from the address bar.')
    }
  }

  return (
    <Card className="flex flex-col gap-4 rounded-lg p-5 md:p-7">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id="portfolio-visibility" className="text-heading-md font-semibold text-ink">
            Public portfolio
          </h2>
          <p className="mt-1 text-ui-md text-ink-muted">
            When public, anyone with the link can see your name, headline, about, location, skills,
            interests, projects and certificates. Your email address and scores are never shown.
          </p>
        </div>
        <Switch
          aria-labelledby="portfolio-visibility"
          checked={isPublic}
          disabled={updateProfile.isPending}
          onCheckedChange={(checked) => void setPublic(checked)}
        />
      </div>

      {isPublic ? (
        <div className="flex flex-wrap gap-3">
          <Button asChild variant="secondary" size="sm">
            <Link to={path} target="_blank" rel="noopener">
              <ExternalLink aria-hidden />
              View portfolio
            </Link>
          </Button>
          <Button variant="secondary" size="sm" onClick={() => void copyLink()}>
            <Copy aria-hidden />
            Copy link
          </Button>
        </div>
      ) : (
        <p className="text-label-sm text-ink-muted">Your portfolio is private.</p>
      )}
    </Card>
  )
}
