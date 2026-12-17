import { Plus, Sparkles, X } from 'lucide-react'
import { useState } from 'react'
import { useProfile, useUpdateProfile } from '@/api/queries'
import { SKILL_LIMITS } from '@/api/types'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Field,
  Input,
  Skeleton,
  toast,
} from '@/components/ui'
import { errorMessage, isApiError } from '@/lib/http'
import { LearnerShell } from '@/features/dashboard/learner-shell'

const sameSkills = (a: string[], b: string[]) =>
  a.length === b.length && a.every((skill, index) => skill === b[index])

/** Why `candidate` cannot be added, or null when it can. Mirrors the API rules. */
function addError(candidate: string, skills: string[]): string | null {
  if (!candidate) return 'Enter a skill to add.'
  if (candidate.length > SKILL_LIMITS.maxLength) {
    return `Keep each skill to ${SKILL_LIMITS.maxLength} characters or fewer.`
  }
  const existing = skills.find((skill) => skill.toLowerCase() === candidate.toLowerCase())
  if (existing) return `"${existing}" is already on your list.`
  if (skills.length >= SKILL_LIMITS.maxCount) {
    return `You can list up to ${SKILL_LIMITS.maxCount} skills. Remove one to add another.`
  }
  return null
}

function SkillsSkeleton() {
  return (
    <Card className="flex flex-col gap-5 rounded-lg p-5 md:p-7">
      <Skeleton className="h-10 w-full" />
      <div className="flex flex-wrap gap-2">
        <Skeleton className="h-7 w-24 rounded-full" />
        <Skeleton className="h-7 w-32 rounded-full" />
        <Skeleton className="h-7 w-20 rounded-full" />
      </div>
      <Skeleton className="h-11 w-36" />
    </Card>
  )
}

/**
 * View, add and remove profile skills. Changes are held locally until the
 * learner saves, then sent as `{ skills }` through `PATCH /me`, which leaves
 * every other profile field as it is.
 */
export function SkillsPage() {
  const profile = useProfile()
  const updateProfile = useUpdateProfile()

  // null until the learner edits, so the saved list shows without copying it into state.
  const [draft, setDraft] = useState<string[] | null>(null)
  const [candidate, setCandidate] = useState('')
  const [inputError, setInputError] = useState<string | null>(null)

  const saved = profile.data?.skills ?? []
  const skills = draft ?? saved
  const isDirty = draft !== null && !sameSkills(draft, saved)
  const isFull = skills.length >= SKILL_LIMITS.maxCount

  const addSkill = () => {
    const value = candidate.trim()
    const problem = addError(value, skills)
    if (problem) {
      setInputError(problem)
      return
    }
    setDraft([...skills, value])
    setCandidate('')
    setInputError(null)
  }

  const removeSkill = (skill: string) => {
    setDraft(skills.filter((item) => item !== skill))
    setInputError(null)
  }

  const save = async () => {
    try {
      await updateProfile.mutateAsync({ skills })
      setDraft(null)
      toast.success('Your skills have been saved.')
    } catch (error) {
      const detail = isApiError(error) ? error.fieldErrors?.skills : undefined
      toast.error(detail ?? errorMessage(error, 'We could not save your skills. Please try again.'))
    }
  }

  return (
    <LearnerShell>
      <div className="flex flex-col gap-6">
        <header>
          <h1 className="text-heading-page font-bold text-ink">My Skills</h1>
          <p className="pt-1 text-body-lg text-ink-muted">
            List the skills you can put to work. They appear on your learner profile.
          </p>
        </header>

        {profile.isLoading ? (
          <SkillsSkeleton />
        ) : profile.isError || !profile.data ? (
          <ErrorState
            title="We could not load your skills"
            error={profile.error}
            onRetry={() => void profile.refetch()}
          />
        ) : (
          <Card className="flex flex-col gap-6 rounded-lg p-5 md:p-7">
            <form
              className="flex flex-col gap-2 sm:flex-row sm:items-start"
              onSubmit={(event) => {
                event.preventDefault()
                addSkill()
              }}
            >
              <Field
                label="Add a skill"
                className="flex-1"
                disabled={isFull}
                error={inputError ?? undefined}
                hint={`${skills.length} of ${SKILL_LIMITS.maxCount} skills. Press Enter to add.`}
              >
                {(props) => (
                  <Input
                    value={candidate}
                    maxLength={SKILL_LIMITS.maxLength}
                    placeholder="e.g. UI/UX Design"
                    autoComplete="off"
                    onChange={(event) => {
                      setCandidate(event.target.value)
                      if (inputError) setInputError(null)
                    }}
                    {...props}
                  />
                )}
              </Field>
              <Button type="submit" variant="secondary" disabled={isFull} className="sm:mt-6">
                <Plus aria-hidden />
                Add skill
              </Button>
            </form>

            <section aria-labelledby="skills-heading" className="flex flex-col gap-3">
              <h2 id="skills-heading" className="text-heading-md font-semibold text-ink">
                Your skills
              </h2>

              {skills.length ? (
                <ul className="flex flex-wrap gap-2">
                  {skills.map((skill) => (
                    <li key={skill}>
                      <Badge variant="neutral" className="gap-1.5 py-1 pr-1 pl-3 text-ink">
                        {skill}
                        <button
                          type="button"
                          aria-label={`Remove ${skill}`}
                          onClick={() => removeSkill(skill)}
                          className="flex size-5 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-border/60 hover:text-ink focus-visible:outline-2 focus-visible:outline-brand"
                        >
                          <X aria-hidden className="size-3.5" />
                        </button>
                      </Badge>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState
                  title="No skills yet"
                  description="Add the skills you have practised, one at a time, using the field above."
                  icon={<Sparkles aria-hidden strokeWidth={1.5} />}
                />
              )}
            </section>

            <div className="flex flex-wrap items-center gap-3 border-t border-border pt-5">
              <Button
                isLoading={updateProfile.isPending}
                disabled={!isDirty || updateProfile.isPending}
                onClick={() => void save()}
              >
                Save changes
              </Button>
              <Button
                variant="secondary"
                disabled={!isDirty || updateProfile.isPending}
                onClick={() => {
                  setDraft(null)
                  setInputError(null)
                }}
              >
                Discard changes
              </Button>
              {isDirty ? (
                <span className="text-label-sm text-ink-muted">You have unsaved changes.</span>
              ) : null}
            </div>
          </Card>
        )}
      </div>
    </LearnerShell>
  )
}
