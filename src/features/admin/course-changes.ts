import type { CourseDraftContent, DraftLesson, DraftQuestion } from '@/api/types'

/**
 * What an edit to a published course changes, in plain words, so a reviewer
 * can see the edit at a glance before reading the full preview. Items are
 * matched by ID: the editor keeps the IDs of saved modules, lessons and questions.
 */
export function courseChanges(live: CourseDraftContent, next: CourseDraftContent): string[] {
  const changes: string[] = []
  const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

  const fields: [keyof CourseDraftContent, string][] = [
    ['title', 'Title'],
    ['summary', 'Summary'],
    ['about', 'About this course'],
    ['category', 'Category'],
    ['level', 'Level'],
    ['thumbnailMediaId', 'Card image'],
    ['heroMediaId', 'Banner image'],
    ['outcomes', 'Learning outcomes'],
    ['faqs', 'Questions and answers'],
  ]
  for (const [key, label] of fields) {
    if (!same(live[key] ?? null, next[key] ?? null)) changes.push(`${label} changed`)
  }

  const liveModules = new Map(live.modules.map((module) => [module.id, module]))
  const nextModuleIds = new Set(next.modules.map((module) => module.id))
  for (const module of next.modules) {
    const before = module.id ? liveModules.get(module.id) : undefined
    if (!before) changes.push(`Module added: ${module.title || 'Untitled'}`)
    else if (before.title !== module.title) changes.push(`Module renamed: ${before.title} to ${module.title}`)
  }
  for (const module of live.modules) {
    if (!nextModuleIds.has(module.id)) changes.push(`Module removed: ${module.title}`)
  }
  // Order of the modules both versions share.
  const liveOrder = live.modules.map((module) => module.id).filter((id) => nextModuleIds.has(id))
  const nextOrder = next.modules.map((module) => module.id).filter((id) => liveModules.has(id))
  if (!same(liveOrder, nextOrder)) changes.push('Modules reordered')

  const lessonsOf = (content: CourseDraftContent) =>
    new Map(content.modules.flatMap((module) => module.lessons.map((lesson) => [lesson.id, { lesson, moduleId: module.id }] as const)))
  const liveLessons = lessonsOf(live)
  const nextLessons = lessonsOf(next)
  const lessonDiff = (a: DraftLesson, b: DraftLesson) =>
    !same({ ...a, id: undefined }, { ...b, id: undefined })
  for (const [id, { lesson, moduleId }] of nextLessons) {
    const before = id ? liveLessons.get(id) : undefined
    if (!before) changes.push(`Lesson added: ${lesson.title || 'Untitled'}`)
    else if (lessonDiff(before.lesson, lesson)) changes.push(`Lesson changed: ${lesson.title}`)
    else if (before.moduleId !== moduleId) changes.push(`Lesson moved: ${lesson.title}`)
  }
  for (const [id, { lesson }] of liveLessons) {
    if (!nextLessons.has(id)) changes.push(`Lesson removed: ${lesson.title}`)
  }

  const settings = ({ assessment }: CourseDraftContent) => [
    assessment.title,
    assessment.passMark,
    assessment.durationMinutes,
    assessment.maxAttempts,
  ]
  if (!same(settings(live), settings(next))) changes.push('Assessment settings changed')
  const liveQuestions = new Map(live.assessment.questions.map((question) => [question.id, question]))
  const nextQuestionIds = new Set(next.assessment.questions.map((question) => question.id))
  const questionDiff = (a: DraftQuestion, b: DraftQuestion) => !same(
    { prompt: a.prompt, options: a.options },
    { prompt: b.prompt, options: b.options },
  )
  let added = 0
  let changed = 0
  for (const question of next.assessment.questions) {
    const before = question.id ? liveQuestions.get(question.id) : undefined
    if (!before) added++
    else if (questionDiff(before, question)) changed++
  }
  const removed = live.assessment.questions.filter((question) => !nextQuestionIds.has(question.id)).length
  const count = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`
  if (added) changes.push(`${count(added, 'question')} added`)
  if (changed) changes.push(`${count(changed, 'question')} changed`)
  if (removed) changes.push(`${count(removed, 'question')} removed`)

  return changes
}
