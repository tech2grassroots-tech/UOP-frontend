import { z } from 'zod'
import { COURSE_LIMITS as L, type CourseDraftContent } from '@/api/types'

/*
 * The editor's form model. Saving a draft only checks types and maximums, so
 * unfinished work can be kept; the API applies the full rules on submission
 * and its messages are shown against the same fields.
 */

const tooLong = (max: number) => `Keep this to ${max.toLocaleString('en-GB')} characters or fewer.`
const text = (max: number) => z.string().max(max, tooLong(max))

const isWhole = (value: string, min: number, max: number) =>
  /^\d+$/.test(value.trim()) && Number(value) >= min && Number(value) <= max

const whole = (range: { min: number; max: number }) =>
  z
    .string()
    .refine((value) => isWhole(value, range.min, range.max), `Enter a whole number from ${range.min} to ${range.max}.`)

const lessonSchema = z.object({
  id: z.string().optional(),
  title: text(L.titleMaxLength),
  type: z.enum(['video', 'reading']),
  durationMinutes: z
    .string()
    .refine(
      (value) => !value.trim() || isWhole(value, 0, L.lessonMaxMinutes),
      `Enter a whole number of minutes, up to ${L.lessonMaxMinutes}.`,
    ),
  youtubeUrl: text(L.youtubeUrlMaxLength),
  body: text(L.lessonBodyMaxLength),
})

const questionSchema = z.object({
  id: z.string().optional(),
  prompt: text(L.promptMaxLength),
  /** Index of the correct answer, as a string for the radio group; '' when none is marked. */
  correct: z.string(),
  options: z.array(z.object({ label: text(L.optionMaxLength) })),
})

export const courseSchema = z.object({
  title: text(L.titleMaxLength),
  summary: text(L.summaryMaxLength),
  about: text(L.aboutMaxLength),
  category: text(L.categoryMaxLength),
  level: z.enum(['Beginner', 'Intermediate', 'Advanced']),
  thumbnailMediaId: z.string(),
  heroMediaId: z.string(),
  suggestedProgrammeId: z.string(),
  outcomes: z.array(z.object({ value: text(L.outcomeMaxLength) })),
  faqs: z.array(z.object({ question: text(L.faqQuestionMaxLength), answer: text(L.faqAnswerMaxLength) })),
  modules: z.array(
    z.object({ id: z.string().optional(), title: text(L.titleMaxLength), lessons: z.array(lessonSchema) }),
  ),
  assessment: z.object({
    title: text(L.titleMaxLength),
    passMark: whole(L.passMark),
    durationMinutes: whole(L.assessmentMinutes),
    maxAttempts: whole(L.attempts),
    questions: z.array(questionSchema),
  }),
})

export type CourseFormValues = z.infer<typeof courseSchema>
export type LessonFormValues = CourseFormValues['modules'][number]['lessons'][number]
export type QuestionFormValues = CourseFormValues['assessment']['questions'][number]

export const newLesson = (): LessonFormValues => ({
  title: '',
  type: 'video',
  durationMinutes: '',
  youtubeUrl: '',
  body: '',
})

export const newQuestion = (): QuestionFormValues => ({
  prompt: '',
  correct: '',
  options: [{ label: '' }, { label: '' }, { label: '' }, { label: '' }],
})

/** API content to form values. */
export function toForm(content: CourseDraftContent): CourseFormValues {
  return {
    title: content.title,
    summary: content.summary,
    about: content.about,
    category: content.category ?? '',
    level: content.level,
    thumbnailMediaId: content.thumbnailMediaId ?? '',
    heroMediaId: content.heroMediaId ?? '',
    suggestedProgrammeId: content.suggestedProgrammeId ?? '',
    outcomes: content.outcomes.map((value) => ({ value })),
    faqs: content.faqs.map((faq) => ({ question: faq.question, answer: faq.answer })),
    modules: content.modules.map((module) => ({
      id: module.id,
      title: module.title,
      lessons: module.lessons.map((lesson) => ({
        id: lesson.id,
        title: lesson.title,
        type: lesson.type,
        durationMinutes: lesson.durationMinutes ? String(lesson.durationMinutes) : '',
        youtubeUrl: lesson.youtubeUrl ?? '',
        body: lesson.body,
      })),
    })),
    assessment: {
      title: content.assessment.title,
      passMark: String(content.assessment.passMark),
      durationMinutes: String(content.assessment.durationMinutes),
      maxAttempts: String(content.assessment.maxAttempts),
      questions: content.assessment.questions.map((question) => {
        const correct = question.options.findIndex((option) => option.isCorrect)
        return {
          id: question.id,
          prompt: question.prompt,
          correct: correct < 0 ? '' : String(correct),
          options: question.options.map((option) => ({ label: option.label })),
        }
      }),
    },
  }
}

const optional = (value: string) => (value.trim() ? value : undefined)
const withId = (id: string | undefined) => (id ? { id } : {})

/** Form values to API content. Saved IDs are kept so learners' progress follows an edit. */
export function toContent(values: CourseFormValues): CourseDraftContent {
  return {
    title: values.title,
    summary: values.summary,
    about: values.about,
    category: optional(values.category),
    level: values.level,
    thumbnailMediaId: optional(values.thumbnailMediaId),
    heroMediaId: optional(values.heroMediaId),
    suggestedProgrammeId: optional(values.suggestedProgrammeId),
    outcomes: values.outcomes.map((outcome) => outcome.value),
    faqs: values.faqs,
    modules: values.modules.map((module) => ({
      ...withId(module.id),
      title: module.title,
      lessons: module.lessons.map((lesson) => ({
        ...withId(lesson.id),
        title: lesson.title,
        type: lesson.type,
        durationMinutes: lesson.durationMinutes.trim() ? Number(lesson.durationMinutes) : 0,
        ...(lesson.type === 'video' ? { youtubeUrl: lesson.youtubeUrl } : {}),
        body: lesson.body,
      })),
    })),
    assessment: {
      title: values.assessment.title,
      passMark: Number(values.assessment.passMark),
      durationMinutes: Number(values.assessment.durationMinutes),
      maxAttempts: Number(values.assessment.maxAttempts),
      questions: values.assessment.questions.map((question) => ({
        ...withId(question.id),
        prompt: question.prompt,
        options: question.options.map((option, index) => ({
          label: option.label,
          isCorrect: String(index) === question.correct,
        })),
      })),
    },
  }
}

/** API error paths that name a different form field. */
export function toFormPath(path: string): string {
  if (/^outcomes\.\d+$/.test(path)) return `${path}.value`
  return path.replace(/\.options\.\d+\.isCorrect$/, '.correct')
}

const FIELD_NAMES: Record<string, string> = {
  title: 'Title',
  summary: 'Summary',
  about: 'About this course',
  category: 'Category',
  level: 'Level',
  thumbnailMediaId: 'Card image',
  heroMediaId: 'Banner image',
  suggestedProgrammeId: 'Programme',
  outcomes: 'What learners will be able to do',
  faqs: 'Questions and answers',
  modules: 'Modules',
  lessons: 'Lessons',
  question: 'Question',
  answer: 'Answer',
  prompt: 'Question',
  options: 'Answers',
  correct: 'Correct answer',
  type: 'Lesson type',
  durationMinutes: 'Minutes',
  youtubeUrl: 'YouTube link',
  body: 'Text',
  passMark: 'Pass mark',
  maxAttempts: 'Attempts',
  questions: 'Questions',
  value: 'Outcome',
  label: 'Answer',
  id: 'Item',
  content: 'Course',
}

/** A readable place for an error, such as "Module 2, lesson 1: YouTube link". */
export function describePath(path: string): string {
  const parts = path.split('.')
  const places: string[] = []
  let field = ''
  for (let index = 0; index < parts.length; index++) {
    const part = parts[index]
    const next = parts[index + 1]
    const position = next !== undefined && /^\d+$/.test(next) ? Number(next) + 1 : null
    if (part === 'assessment') places.push('Final assessment')
    else if (position !== null) {
      const singular: Record<string, string> = {
        modules: 'Module',
        lessons: 'lesson',
        questions: 'question',
        options: 'answer',
        faqs: 'Question and answer',
        outcomes: 'Outcome',
      }
      places.push(`${singular[part] ?? part} ${position}`)
      index++
    } else field = FIELD_NAMES[part] ?? part
  }
  const place = places.join(', ')
  if (path === 'assessment.durationMinutes') return 'Final assessment: Time limit'
  if (path === 'assessment.title') return 'Final assessment: Title'
  if (!place) return field
  if (!field || /^\d+$/.test(parts[parts.length - 1])) return place.charAt(0).toUpperCase() + place.slice(1)
  return `${place.charAt(0).toUpperCase()}${place.slice(1)}: ${field}`
}
