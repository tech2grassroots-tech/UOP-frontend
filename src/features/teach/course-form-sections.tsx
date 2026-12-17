import { useState } from 'react'
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react'
import {
  Controller,
  get,
  useFieldArray,
  useFormContext,
  useFormState,
  useWatch,
} from 'react-hook-form'
import { useProgrammeOptions, useUploadCourseImage } from '@/api/queries'
import { COURSE_LIMITS as L } from '@/api/types'
import {
  Button,
  Card,
  Field,
  FileInput,
  Input,
  RadioGroup,
  RadioGroupItem,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
  Skeleton,
  Textarea,
} from '@/components/ui'
import { errorMessage, isApiError } from '@/lib/http'
import { useEditor } from './course-editor-context'
import { newLesson, newQuestion, type CourseFormValues } from './course-form-model'

/* Shared editor context ---------------------------------------------------- */

/** The zod message for a path, or else the API's. */
function useFieldError(path: string): string | undefined {
  const { errors } = useFormState<CourseFormValues>()
  const { serverErrors } = useEditor()
  const local = get(errors, path) as { message?: string } | undefined
  return local?.message ?? serverErrors[path]
}

function ListError({ path }: { path: string }) {
  const message = useFieldError(path)
  if (!message) return null
  return (
    <p role="alert" className="text-label-sm text-danger">
      {message}
    </p>
  )
}

function Section({
  id,
  title,
  description,
  children,
}: {
  id: string
  title: string
  description?: string
  children: React.ReactNode
}) {
  return (
    <Card className="flex flex-col gap-5 rounded-lg p-5 md:p-7" aria-labelledby={`${id}-heading`} role="region">
      <div>
        <h2 id={`${id}-heading`} className="text-heading-md font-semibold text-ink">
          {title}
        </h2>
        {description ? <p className="mt-1 text-ui-md text-ink-muted">{description}</p> : null}
      </div>
      {children}
    </Card>
  )
}

/** Up, down and remove buttons for an item in a list. */
function ItemTools({
  label,
  index,
  count,
  onMove,
  onRemove,
}: {
  label: string
  index: number
  count: number
  onMove: (from: number, to: number) => void
  onRemove: () => void
}) {
  const { readOnly } = useEditor()
  if (readOnly) return null
  return (
    <div className="flex shrink-0 items-center gap-1">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={`Move ${label} up`}
        disabled={index === 0}
        onClick={() => onMove(index, index - 1)}
      >
        <ArrowUp aria-hidden className="size-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={`Move ${label} down`}
        disabled={index === count - 1}
        onClick={() => onMove(index, index + 1)}
      >
        <ArrowDown aria-hidden className="size-4" />
      </Button>
      <Button type="button" variant="ghost" size="icon" aria-label={`Remove ${label}`} onClick={onRemove}>
        <Trash2 aria-hidden className="size-4" />
      </Button>
    </div>
  )
}

function AddButton({ children, disabled, onClick }: { children: React.ReactNode; disabled?: boolean; onClick: () => void }) {
  const { readOnly } = useEditor()
  if (readOnly) return null
  return (
    <div>
      <Button type="button" variant="secondary" size="sm" disabled={disabled} onClick={onClick}>
        <Plus aria-hidden className="size-4" />
        {children}
      </Button>
    </div>
  )
}

/** A text input registered at `path`, inside `Field`. */
function TextField({
  path,
  label,
  hint,
  required,
  maxLength,
  multiline,
  rows,
  placeholder,
  inputMode,
  className,
}: {
  path: string
  label: string
  hint?: React.ReactNode
  required?: boolean
  maxLength?: number
  multiline?: boolean
  rows?: number
  placeholder?: string
  inputMode?: 'numeric' | 'url'
  className?: string
}) {
  const { register } = useFormContext<CourseFormValues>()
  const error = useFieldError(path)
  // Paths are built from indexes at run time, so they cannot be typed statically.
  const field = register(path as 'title')
  return (
    <Field label={label} hint={hint} error={error} required={required} className={className}>
      {(props) =>
        multiline ? (
          <Textarea rows={rows ?? 4} maxLength={maxLength} placeholder={placeholder} {...field} {...props} />
        ) : (
          <Input
            maxLength={maxLength}
            placeholder={placeholder}
            inputMode={inputMode}
            {...field}
            {...props}
          />
        )
      }
    </Field>
  )
}

/* Details ------------------------------------------------------------------ */

const LEVELS = ['Beginner', 'Intermediate', 'Advanced'] as const

export function DetailsSection() {
  const { control } = useFormContext<CourseFormValues>()
  const { readOnly } = useEditor()
  const levelError = useFieldError('level')
  return (
    <Section id="details" title="Course details" description="What learners see in the catalogue and on the course page.">
      <TextField path="title" label="Title" required maxLength={L.titleMaxLength} />
      <TextField
        path="summary"
        label="Summary"
        required
        maxLength={L.summaryMaxLength}
        hint="One line shown on the course card. Up to 200 characters."
      />
      <TextField
        path="about"
        label="About this course"
        required
        multiline
        rows={6}
        maxLength={L.aboutMaxLength}
        hint="Who it is for and what it covers. Up to 5,000 characters."
      />
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <TextField
          path="category"
          label="Category"
          maxLength={L.categoryMaxLength}
          placeholder="e.g. Design"
          hint="Optional."
        />
        <Field label="Level" required error={levelError}>
          {({ invalid, ...props }) => (
            <Controller
              control={control}
              name="level"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange} disabled={readOnly}>
                  <SelectTrigger invalid={invalid} {...props} onBlur={field.onBlur}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {LEVELS.map((level) => (
                      <SelectItem key={level} value={level}>
                        {level}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          )}
        </Field>
      </div>
      <ProgrammeField />
    </Section>
  )
}

const NO_PROGRAMME = 'none'

function ProgrammeField() {
  const { control } = useFormContext<CourseFormValues>()
  const { readOnly } = useEditor()
  const options = useProgrammeOptions()
  const error = useFieldError('suggestedProgrammeId')
  const hint = 'Suggest where the course belongs. Our team confirms the academy and programme when they approve it.'

  if (options.isLoading) return <Skeleton className="h-16 w-full" />

  return (
    <Field
      label="Academy and programme"
      error={error ?? (options.isError ? errorMessage(options.error, 'We could not load the programmes.') : undefined)}
      hint={hint}
    >
      {({ invalid, ...props }) => (
        <Controller
          control={control}
          name="suggestedProgrammeId"
          render={({ field }) => (
            <Select
              value={field.value || NO_PROGRAMME}
              onValueChange={(value) => field.onChange(value === NO_PROGRAMME ? '' : value)}
              disabled={readOnly || options.isError}
            >
              <SelectTrigger invalid={invalid} {...props} onBlur={field.onBlur}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NO_PROGRAMME}>No suggestion</SelectItem>
                {(options.data ?? []).map(({ academy, programmes }) => (
                  <SelectGroup key={academy.id}>
                    <SelectLabel>{academy.name}</SelectLabel>
                    {programmes.map((programme) => (
                      <SelectItem key={programme.id} value={programme.id}>
                        {programme.title}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      )}
    </Field>
  )
}

/* Images ------------------------------------------------------------------- */

export function ImagesSection() {
  return (
    <Section
      id="images"
      title="Images"
      description="JPEG, PNG or WebP, up to 2 MB each. Images are public once uploaded, so use pictures you have the right to share."
    >
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <ImageField path="thumbnailMediaId" label="Card image" hint="Shown on the course card. A 16:9 picture works best." />
        <ImageField path="heroMediaId" label="Banner image" hint="Shown at the top of the course page." />
      </div>
    </Section>
  )
}

function ImageField({ path, label, hint }: { path: 'thumbnailMediaId' | 'heroMediaId'; label: string; hint: string }) {
  const { setValue } = useFormContext<CourseFormValues>()
  const { courseId, media, addMedia, readOnly } = useEditor()
  const mediaId = useWatch<CourseFormValues, typeof path>({ name: path })
  const serverError = useFieldError(path)
  const [uploadError, setUploadError] = useState<string>()
  const upload = useUploadCourseImage(courseId)
  const current = media.find((item) => item.id === mediaId)

  const choose = async (file: File | null) => {
    if (!file) return
    setUploadError(undefined)
    if (file.size > L.imageMaxBytes) {
      setUploadError('Images must be 2 MB or smaller.')
      return
    }
    try {
      const uploaded = await upload.mutateAsync(file)
      addMedia(uploaded)
      setValue(path, uploaded.id, { shouldDirty: true })
    } catch (error) {
      const fieldMessage = isApiError(error) ? error.fieldErrors?.file : undefined
      setUploadError(fieldMessage ?? errorMessage(error, 'The upload failed. Please try again.'))
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <Field label={label} hint={hint} error={uploadError ?? serverError}>
        {(props) => (
          <FileInput
            accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
            buttonLabel={current ? 'Replace image' : 'Choose image'}
            fileName={current ? 'Image uploaded' : undefined}
            isUploading={upload.isPending}
            onFileSelect={(file) => void choose(file)}
            {...props}
            disabled={readOnly}
          />
        )}
      </Field>
      {current ? (
        <div className="flex flex-col gap-2">
          <img src={current.url} alt="" className="aspect-video w-full rounded-md bg-surface-subtle object-cover" />
          {!readOnly ? (
            <div>
              <Button type="button" variant="ghost" size="sm" onClick={() => setValue(path, '', { shouldDirty: true })}>
                Remove image
              </Button>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

/* Outcomes and FAQs -------------------------------------------------------- */

export function OutcomesSection() {
  const { control } = useFormContext<CourseFormValues>()
  const { clearServerErrors } = useEditor()
  const { fields, append, remove, move } = useFieldArray({ control, name: 'outcomes' })
  const change = (action: () => void) => {
    clearServerErrors()
    action()
  }

  return (
    <Section
      id="outcomes"
      title="What learners will be able to do"
      description={`At least one, up to ${L.maxOutcomes}. Start each with a verb, such as "Plan a user interview".`}
    >
      <ListError path="outcomes" />
      {fields.map((field, index) => (
        <div key={field.id} className="flex items-start gap-2">
          <TextField
            path={`outcomes.${index}.value`}
            label={`Outcome ${index + 1}`}
            maxLength={L.outcomeMaxLength}
            className="flex-1"
          />
          <div className="pt-6">
            <ItemTools
              label={`outcome ${index + 1}`}
              index={index}
              count={fields.length}
              onMove={(from, to) => change(() => move(from, to))}
              onRemove={() => change(() => remove(index))}
            />
          </div>
        </div>
      ))}
      <AddButton disabled={fields.length >= L.maxOutcomes} onClick={() => append({ value: '' })}>
        Add an outcome
      </AddButton>
    </Section>
  )
}

export function FaqsSection() {
  const { control } = useFormContext<CourseFormValues>()
  const { clearServerErrors } = useEditor()
  const { fields, append, remove, move } = useFieldArray({ control, name: 'faqs' })
  const change = (action: () => void) => {
    clearServerErrors()
    action()
  }

  return (
    <Section id="faqs" title="Questions and answers" description={`Optional, up to ${L.maxFaqs}.`}>
      <ListError path="faqs" />
      {fields.map((field, index) => (
        <div key={field.id} className="flex flex-col gap-3 rounded-md border border-border p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-ui-md font-semibold text-ink">Question {index + 1}</p>
            <ItemTools
              label={`question ${index + 1}`}
              index={index}
              count={fields.length}
              onMove={(from, to) => change(() => move(from, to))}
              onRemove={() => change(() => remove(index))}
            />
          </div>
          <TextField path={`faqs.${index}.question`} label="Question" maxLength={L.faqQuestionMaxLength} />
          <TextField path={`faqs.${index}.answer`} label="Answer" multiline rows={3} maxLength={L.faqAnswerMaxLength} />
        </div>
      ))}
      <AddButton disabled={fields.length >= L.maxFaqs} onClick={() => append({ question: '', answer: '' })}>
        Add a question
      </AddButton>
    </Section>
  )
}

/* Modules and lessons ------------------------------------------------------ */

export function ModulesSection({ onRemoveModule }: { onRemoveModule: (index: number, remove: () => void) => void }) {
  const { control } = useFormContext<CourseFormValues>()
  const { clearServerErrors } = useEditor()
  const { fields, append, remove, move } = useFieldArray({ control, name: 'modules' })

  return (
    <Section
      id="modules"
      title="Modules and lessons"
      description="Group lessons into modules. Video lessons use an unlisted YouTube video; reading lessons are text you write here."
    >
      <ListError path="modules" />
      {fields.map((field, index) => (
        <div key={field.id} className="flex flex-col gap-4 rounded-md border border-border p-4">
          <div className="flex items-start gap-2">
            <TextField
              path={`modules.${index}.title`}
              label={`Module ${index + 1} title`}
              required
              maxLength={L.titleMaxLength}
              className="flex-1"
            />
            <div className="pt-6">
              <ItemTools
                label={`module ${index + 1}`}
                index={index}
                count={fields.length}
                onMove={(from, to) => {
                  clearServerErrors()
                  move(from, to)
                }}
                onRemove={() =>
                  onRemoveModule(index, () => {
                    clearServerErrors()
                    remove(index)
                  })
                }
              />
            </div>
          </div>
          <LessonList moduleIndex={index} />
        </div>
      ))}
      <AddButton
        disabled={fields.length >= L.maxModules}
        onClick={() => append({ title: '', lessons: [newLesson()] })}
      >
        Add a module
      </AddButton>
    </Section>
  )
}

function LessonList({ moduleIndex }: { moduleIndex: number }) {
  const { control } = useFormContext<CourseFormValues>()
  const { clearServerErrors } = useEditor()
  const { fields, append, remove, move } = useFieldArray({ control, name: `modules.${moduleIndex}.lessons` })
  const change = (action: () => void) => {
    clearServerErrors()
    action()
  }

  return (
    <div className="flex flex-col gap-3 border-l-2 border-border pl-4">
      <ListError path={`modules.${moduleIndex}.lessons`} />
      {fields.map((field, index) => (
        <LessonEditor
          key={field.id}
          path={`modules.${moduleIndex}.lessons.${index}`}
          heading={`Lesson ${index + 1}`}
          tools={
            <ItemTools
              label={`lesson ${index + 1} of module ${moduleIndex + 1}`}
              index={index}
              count={fields.length}
              onMove={(from, to) => change(() => move(from, to))}
              onRemove={() => change(() => remove(index))}
            />
          }
        />
      ))}
      <AddButton disabled={fields.length >= L.maxLessonsPerModule} onClick={() => append(newLesson())}>
        Add a lesson
      </AddButton>
    </div>
  )
}

const READING_HINT =
  'Leave a blank line between paragraphs. Start a line with ## for a heading, - for a bullet or 1. for a numbered list. Links: [link text](https://example.com). HTML is shown as plain text.'

function LessonEditor({ path, heading, tools }: { path: string; heading: string; tools: React.ReactNode }) {
  const { control } = useFormContext<CourseFormValues>()
  const { readOnly } = useEditor()
  const type = useWatch({ control, name: `${path}.type` as 'modules.0.lessons.0.type' })
  const typeError = useFieldError(`${path}.type`)

  return (
    <div className="flex flex-col gap-4 rounded-md bg-surface-subtle p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-ui-md font-semibold text-ink">{heading}</p>
        {tools}
      </div>
      <TextField path={`${path}.title`} label="Lesson title" required maxLength={L.titleMaxLength} />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Field label="Type" required error={typeError}>
          {({ invalid, ...props }) => (
            <Controller
              control={control}
              name={`${path}.type` as 'modules.0.lessons.0.type'}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange} disabled={readOnly}>
                  <SelectTrigger invalid={invalid} {...props} onBlur={field.onBlur}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="video">Video</SelectItem>
                    <SelectItem value="reading">Reading</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          )}
        </Field>
        <TextField
          path={`${path}.durationMinutes`}
          label="Minutes"
          required
          inputMode="numeric"
          hint="Roughly how long the lesson takes."
        />
      </div>
      {type === 'video' ? (
        <>
          <TextField
            path={`${path}.youtubeUrl`}
            label="YouTube link"
            required
            inputMode="url"
            maxLength={L.youtubeUrlMaxLength}
            placeholder="https://www.youtube.com/watch?v=..."
            hint="Upload the video to YouTube as Unlisted, then paste its link. Unlisted videos can be watched by anyone who has the link."
          />
          <TextField
            path={`${path}.body`}
            label="Notes under the video"
            multiline
            rows={3}
            maxLength={L.lessonBodyMaxLength}
            hint={`Optional. ${READING_HINT}`}
          />
        </>
      ) : (
        <TextField
          path={`${path}.body`}
          label="Lesson text"
          required
          multiline
          rows={10}
          maxLength={L.lessonBodyMaxLength}
          hint={READING_HINT}
        />
      )}
    </div>
  )
}

/* Final assessment --------------------------------------------------------- */

export function AssessmentSection() {
  const { control } = useFormContext<CourseFormValues>()
  const { clearServerErrors } = useEditor()
  const { fields, append, remove, move } = useFieldArray({ control, name: 'assessment.questions' })
  const change = (action: () => void) => {
    clearServerErrors()
    action()
  }

  return (
    <Section
      id="assessment"
      title="Final assessment"
      description={`Learners take it after finishing every lesson and get a certificate when they pass. Multiple choice, ${L.questions.min} to ${L.questions.max} questions, each with one correct answer.`}
    >
      <TextField path="assessment.title" label="Title" required maxLength={L.titleMaxLength} />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <TextField
          path="assessment.passMark"
          label="Pass mark (%)"
          required
          inputMode="numeric"
          hint={`${L.passMark.min} to ${L.passMark.max}.`}
        />
        <TextField
          path="assessment.durationMinutes"
          label="Time limit (minutes)"
          required
          inputMode="numeric"
          hint={`${L.assessmentMinutes.min} to ${L.assessmentMinutes.max}.`}
        />
        <TextField
          path="assessment.maxAttempts"
          label="Attempts allowed"
          required
          inputMode="numeric"
          hint={`${L.attempts.min} to ${L.attempts.max}.`}
        />
      </div>
      <ListError path="assessment.questions" />
      {fields.map((field, index) => (
        <QuestionEditor
          key={field.id}
          index={index}
          tools={
            <ItemTools
              label={`question ${index + 1}`}
              index={index}
              count={fields.length}
              onMove={(from, to) => change(() => move(from, to))}
              onRemove={() => change(() => remove(index))}
            />
          }
        />
      ))}
      <AddButton disabled={fields.length >= L.questions.max} onClick={() => append(newQuestion())}>
        Add a question
      </AddButton>
    </Section>
  )
}

function QuestionEditor({ index, tools }: { index: number; tools: React.ReactNode }) {
  const { control, getValues, setValue } = useFormContext<CourseFormValues>()
  const { readOnly, clearServerErrors } = useEditor()
  const path = `assessment.questions.${index}` as const
  const { fields, append, remove } = useFieldArray({ control, name: `${path}.options` })
  const correctError = useFieldError(`${path}.correct`)
  const optionsError = useFieldError(`${path}.options`)

  const removeOption = (optionIndex: number) => {
    clearServerErrors()
    // Keep the correct answer pointing at the same option.
    const correct = getValues(`${path}.correct`)
    if (correct !== '') {
      const marked = Number(correct)
      if (marked === optionIndex) setValue(`${path}.correct`, '', { shouldDirty: true })
      else if (marked > optionIndex) setValue(`${path}.correct`, String(marked - 1), { shouldDirty: true })
    }
    remove(optionIndex)
  }

  return (
    <div className="flex flex-col gap-4 rounded-md border border-border p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-ui-md font-semibold text-ink">Question {index + 1}</p>
        {tools}
      </div>
      <TextField path={`${path}.prompt`} label="Question" required multiline rows={2} maxLength={L.promptMaxLength} />
      <fieldset className="flex min-w-0 flex-col gap-3">
        <legend className="pb-1 text-label-sm font-semibold text-ink">
          Answers <span className="font-normal text-ink-muted">· select the correct one</span>
        </legend>
        <Controller
          control={control}
          name={`${path}.correct`}
          render={({ field }) => (
            <RadioGroup
              value={field.value}
              onValueChange={field.onChange}
              disabled={readOnly}
              className="flex flex-col gap-3"
              aria-label={`Correct answer for question ${index + 1}`}
            >
              {fields.map((option, optionIndex) => (
                <div key={option.id} className="flex items-start gap-3">
                  <RadioGroupItem
                    value={String(optionIndex)}
                    id={`${path}-correct-${optionIndex}`}
                    aria-label={`Answer ${optionIndex + 1} is correct`}
                    className="mt-3"
                  />
                  <TextField
                    path={`${path}.options.${optionIndex}.label`}
                    label={`Answer ${optionIndex + 1}`}
                    maxLength={L.optionMaxLength}
                    className="flex-1"
                  />
                  {!readOnly ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="mt-6"
                      aria-label={`Remove answer ${optionIndex + 1}`}
                      disabled={fields.length <= L.options.min}
                      onClick={() => removeOption(optionIndex)}
                    >
                      <Trash2 aria-hidden className="size-4" />
                    </Button>
                  ) : null}
                </div>
              ))}
            </RadioGroup>
          )}
        />
        {correctError || optionsError ? (
          <p role="alert" className="text-label-sm text-danger">
            {correctError ?? optionsError}
          </p>
        ) : null}
        <AddButton disabled={fields.length >= L.options.max} onClick={() => append({ label: '' })}>
          Add an answer
        </AddButton>
      </fieldset>
    </div>
  )
}
