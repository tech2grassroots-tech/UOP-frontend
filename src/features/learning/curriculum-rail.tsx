import {
  CheckCircle2,
  ChevronDown,
  Clock,
  FileText,
  HelpCircle,
  ListFilter,
  Lock,
  PlayCircle,
} from 'lucide-react'
import { useState } from 'react'
import { Badge, Button, Skeleton } from '@/components/ui'
import { cn } from '@/lib/cn'
import { formatDurationShort } from '@/lib/format'
import type { CoursePlayer, Lesson, LessonType, PlayerModule } from '@/api/types'

const TYPE_LABEL: Record<LessonType, string> = {
  video: 'Video',
  reading: 'Reading',
  quiz: 'Quiz',
}

const TYPE_ICON: Record<LessonType, typeof FileText> = {
  video: PlayCircle,
  reading: FileText,
  quiz: HelpCircle,
}

function lessonMeta(lesson: Lesson) {
  const duration = formatDurationShort(lesson.durationMinutes)
  return lesson.type === 'video' ? duration : `${TYPE_LABEL[lesson.type]} (${duration})`
}

interface LessonRowProps {
  lesson: Lesson
  index: number
  isCurrent: boolean
  onSelect: (lessonId: string) => void
}

/**
 * One row in the curriculum rail. Three states, exactly as drawn: done (check,
 * struck title), playing (brand left border and tinted background) and locked
 * (lock icon, not clickable).
 */
function LessonRow({ lesson, index, isCurrent, onSelect }: LessonRowProps) {
  const MetaIcon = TYPE_ICON[lesson.type]
  const locked = Boolean(lesson.isLocked) && !isCurrent

  return (
    <button
      type="button"
      disabled={locked}
      aria-current={isCurrent ? 'true' : undefined}
      onClick={() => onSelect(lesson.id)}
      className={cn(
        'flex w-full items-start gap-3 border-l-2 border-transparent px-4 py-3 text-left transition-colors',
        'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand',
        isCurrent && 'border-brand bg-brand-subtle',
        !isCurrent && !locked && 'hover:bg-surface-subtle',
        locked && 'cursor-not-allowed',
      )}
    >
      <span aria-hidden className="mt-0.5 shrink-0">
        {lesson.isComplete ? (
          <CheckCircle2 className="size-5 fill-brand text-white" />
        ) : locked ? (
          <Lock className="size-5 text-ink-muted" strokeWidth={1.75} />
        ) : (
          <PlayCircle className="size-5 text-brand" strokeWidth={1.75} />
        )}
      </span>

      <span className="min-w-0 flex-1">
        <span
          className={cn(
            'block text-ui-md',
            lesson.isComplete && 'text-ink-muted line-through',
            locked && 'text-ink-muted',
            isCurrent && 'font-semibold text-ink',
            !isCurrent && !lesson.isComplete && !locked && 'text-ink',
          )}
        >
          {index}. {lesson.title}
        </span>

        {isCurrent ? (
          <span className="mt-1 flex items-center gap-1.5 text-label-xs font-semibold text-brand">
            <PlayCircle aria-hidden className="size-3.5" />
            Playing
          </span>
        ) : (
          <span className="mt-1 flex items-center gap-1.5 text-label-xs text-ink-muted">
            {lesson.type === 'video' ? (
              <Clock aria-hidden className="size-3.5" />
            ) : (
              <MetaIcon aria-hidden className="size-3.5" />
            )}
            {lessonMeta(lesson)}
          </span>
        )}
      </span>
    </button>
  )
}

interface ModuleCardProps {
  module: PlayerModule
  index: number
  isOpen: boolean
  currentLessonId: string
  onToggle: (moduleId: string) => void
  onSelectLesson: (lessonId: string) => void
}

function ModuleCard({
  module,
  index,
  isOpen,
  currentLessonId,
  onToggle,
  onSelectLesson,
}: ModuleCardProps) {
  const panelId = `curriculum-${module.id}`
  const done = module.lessons.filter((lesson) => lesson.isComplete).length

  return (
    <section className="overflow-hidden rounded-md border border-border bg-surface">
      <h3>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={() => onToggle(module.id)}
          className={cn(
            'flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-surface-subtle',
            isOpen && 'bg-surface-subtle',
          )}
        >
          <span className="min-w-0 flex-1">
            <span className="block text-label-xs font-semibold tracking-wide text-ink-muted uppercase">
              Module {index}
            </span>
            <span className="mt-0.5 block text-heading-md font-semibold text-ink">
              {module.title}
            </span>
          </span>
          {done === module.lessons.length ? (
            <Badge variant="success" size="sm">
              Done
            </Badge>
          ) : null}
          <ChevronDown
            aria-hidden
            className={cn(
              'size-4 shrink-0 text-ink-muted transition-transform',
              isOpen && 'rotate-180',
            )}
          />
        </button>
      </h3>

      {isOpen ? (
        <ul id={panelId} className="divide-y divide-border border-t border-border">
          {module.lessons.map((lesson, lessonIndex) => (
            <li key={lesson.id}>
              <LessonRow
                lesson={lesson}
                index={lessonIndex + 1}
                isCurrent={lesson.id === currentLessonId}
                onSelect={onSelectLesson}
              />
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  )
}

export interface CurriculumRailProps {
  player: CoursePlayer
  currentLessonId: string
  onSelectLesson: (lessonId: string) => void
}

/**
 * The right rail of the lesson player. Opens on the module holding the current
 * lesson and lets the learner open any other module without leaving the page.
 */
export function CurriculumRail({ player, currentLessonId, onSelectLesson }: CurriculumRailProps) {
  const moduleOfCurrent =
    player.modules.find((module) =>
      module.lessons.some((lesson) => lesson.id === currentLessonId),
    )?.id ?? player.modules[0]?.id

  const [openId, setOpenId] = useState<string | undefined>(moduleOfCurrent)
  const [showRemainingOnly, setShowRemainingOnly] = useState(false)

  const modules = showRemainingOnly
    ? player.modules.filter((module) => module.lessons.some((lesson) => !lesson.isComplete))
    : player.modules

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-heading-lg font-bold text-ink">Course Curriculum</h2>
        <Button
          variant="ghost"
          size="icon"
          aria-pressed={showRemainingOnly}
          aria-label={showRemainingOnly ? 'Show all modules' : 'Show modules still to do'}
          onClick={() => setShowRemainingOnly((value) => !value)}
          className={cn(showRemainingOnly && 'bg-brand-subtle text-brand')}
        >
          <ListFilter aria-hidden className="size-4" />
        </Button>
      </div>

      <div className="flex flex-col gap-3">
        {modules.map((module) => (
          <ModuleCard
            key={module.id}
            module={module}
            index={player.modules.indexOf(module) + 1}
            isOpen={openId === module.id}
            currentLessonId={currentLessonId}
            onToggle={(id) => setOpenId((current) => (current === id ? undefined : id))}
            onSelectLesson={onSelectLesson}
          />
        ))}
      </div>
    </div>
  )
}

/** Rail placeholder, same shape as the real thing so nothing jumps on load. */
export function CurriculumRailSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <Skeleton className="h-7 w-48" />
      <Skeleton className="h-64 w-full rounded-md" />
      <Skeleton className="h-20 w-full rounded-md" />
      <Skeleton className="h-20 w-full rounded-md" />
    </div>
  )
}
