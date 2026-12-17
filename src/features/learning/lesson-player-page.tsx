import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Play,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Badge,
  Breadcrumb,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Progress,
  Skeleton,
  SkeletonText,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  toast,
} from '@/components/ui'
import { LessonText, YouTubePlayer } from '@/components/course'
import { LearnerShell } from '@/features/dashboard/learner-shell'
import { CurriculumRail, CurriculumRailSkeleton } from './curriculum-rail'
import { useCompleteLesson, useCoursePlayer, useLesson } from '@/api/queries'
import { formatDurationShort } from '@/lib/format'
import type { CoursePlayer, LessonDetail, LessonType } from '@/api/types'

const TYPE_LABEL: Record<LessonType, string> = {
  video: 'Video',
  reading: 'Reading',
  quiz: 'Quiz',
}

/**
 * 16:9 stage. The poster and the play button stand in for the real player: the
 * backend has no media URLs yet, so pressing play swaps in a `<video>` only
 * when `videoUrl` is set and otherwise says so rather than failing silently.
 */
function LessonStage({ lesson }: { lesson: LessonDetail }) {
  // Remounted per lesson by the `key` at the call site, so this resets itself.
  const [isPlaying, setIsPlaying] = useState(false)

  // Expert courses host their videos on YouTube.
  if (lesson.video?.provider === 'youtube') {
    return <YouTubePlayer videoId={lesson.video.id} title={lesson.title} posterUrl={lesson.posterUrl} />
  }

  if (isPlaying && lesson.videoUrl) {
    return (
      <video
        src={lesson.videoUrl}
        poster={lesson.posterUrl}
        controls
        autoPlay
        className="aspect-video w-full rounded-md bg-ink"
      >
        <track kind="captions" />
      </video>
    )
  }

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-md bg-ink">
      {lesson.posterUrl ? (
        <img
          src={lesson.posterUrl}
          alt=""
          className="absolute inset-0 size-full object-cover opacity-80"
        />
      ) : null}
      <button
        type="button"
        aria-label={`Play ${lesson.title}`}
        onClick={() =>
          lesson.videoUrl
            ? setIsPlaying(true)
            : toast('This lesson has no video uploaded yet.')
        }
        className="absolute inset-0 flex items-center justify-center focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
      >
        <span className="flex size-16 items-center justify-center rounded-full bg-black/55 backdrop-blur-sm transition-transform hover:scale-105">
          <Play aria-hidden className="size-6 translate-x-0.5 fill-white text-white" />
        </span>
      </button>
    </div>
  )
}

interface LessonBodyProps {
  lesson: LessonDetail
  isComplete: boolean
  isCompleting: boolean
  onComplete: () => void
  onPrevious?: () => void
  onNext?: () => void
}

function LessonBody({
  lesson,
  isComplete,
  isCompleting,
  onComplete,
  onPrevious,
  onNext,
}: LessonBodyProps) {
  // Notes are local-only until the backend exposes a notes endpoint.
  const [notes, setNotes] = useState('')

  return (
    <Card className="p-5 md:p-6">
      <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <Badge size="sm" shape="square">
              {TYPE_LABEL[lesson.type]}
            </Badge>
            <span className="flex items-center gap-1.5 text-label-sm text-ink-muted">
              <Clock aria-hidden className="size-3.5" />
              {formatDurationShort(lesson.durationMinutes)}
            </span>
          </div>
          <h2 className="mt-3 max-w-md text-heading-page font-bold text-ink">{lesson.title}</h2>
        </div>

        <div className="flex shrink-0 flex-col gap-2.5">
          <Button
            variant={isComplete ? 'secondary' : 'primary'}
            className={isComplete ? undefined : 'bg-brand-dark hover:bg-brand-dark/90'}
            isLoading={isCompleting}
            disabled={isComplete}
            onClick={onComplete}
          >
            <CheckCircle2 aria-hidden className="size-4" />
            {isComplete ? 'Completed' : 'Mark as Complete'}
          </Button>

          <div className="flex gap-2.5">
            <Button
              variant="secondary"
              size="sm"
              className="flex-1"
              disabled={!onPrevious}
              onClick={onPrevious}
            >
              <ArrowLeft aria-hidden className="size-4" />
              Prev
            </Button>
            <Button
              variant="secondary"
              size="sm"
              className="flex-1 border-brand text-brand"
              disabled={!onNext}
              onClick={onNext}
            >
              Next
              <ArrowRight aria-hidden className="size-4" />
            </Button>
          </div>
        </div>
      </div>

      <LessonText text={lesson.body} className="mt-4" />

      <Tabs defaultValue="overview" className="mt-6">
        <TabsList className="overflow-x-auto">
          <TabsTrigger value="overview" className="shrink-0">
            Overview
          </TabsTrigger>
          <TabsTrigger value="resources" className="shrink-0">
            Resources ({lesson.resources.length})
          </TabsTrigger>
          <TabsTrigger value="discussion" className="shrink-0">
            Discussion
          </TabsTrigger>
          <TabsTrigger value="notes" className="shrink-0">
            My Notes
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="flex flex-col gap-2 text-body-md text-ink-muted">
            <p>
              Part of {lesson.moduleTitle}. Lesson {lesson.indexInCourse} of {lesson.lessonCount} in{' '}
              {lesson.courseTitle}.
            </p>
          </div>
        </TabsContent>

        <TabsContent value="resources">
          {lesson.resources.length === 0 ? (
            <EmptyState
              title="No resources for this lesson"
              description="Downloads appear here when the instructor attaches them."
              icon={<FileText aria-hidden strokeWidth={1.5} />}
            />
          ) : (
            <ul className="flex flex-col gap-2">
              {lesson.resources.map((resource) => (
                <li key={resource.id}>
                  <a
                    href={resource.url}
                    download
                    className="flex items-center gap-3 rounded-sm border border-border px-4 py-3 transition-colors hover:bg-surface-subtle"
                  >
                    <FileText aria-hidden className="size-4 shrink-0 text-brand" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-ui-md font-medium text-ink">{resource.label}</span>
                      {resource.sizeLabel ? (
                        <span className="block text-label-xs text-ink-muted">
                          {resource.sizeLabel}
                        </span>
                      ) : null}
                    </span>
                    <Download aria-hidden className="size-4 shrink-0 text-ink-muted" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>

        <TabsContent value="discussion">
          <EmptyState
            title="Discussion is not open yet"
            description="Lesson discussions go live once the community service ships."
          />
        </TabsContent>

        <TabsContent value="notes">
          <div className="flex flex-col items-start gap-3">
            <Textarea
              rows={5}
              value={notes}
              placeholder="Write a note for this lesson"
              onChange={(event) => setNotes(event.target.value)}
            />
            <Button
              variant="secondary"
              size="sm"
              disabled={notes.trim().length === 0}
              onClick={() => toast('Notes are kept on this device until the notes API lands.')}
            >
              Save note
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </Card>
  )
}

function PlayerSkeleton() {
  return (
    <LearnerShell aside={<CurriculumRailSkeleton />}>
      <div className="flex flex-col gap-5">
        <Skeleton className="h-4 w-64" />
        <Skeleton className="h-9 w-80" />
        <Skeleton className="aspect-video w-full rounded-md" />
        <Card className="p-6">
          <Skeleton className="h-6 w-24" />
          <Skeleton className="mt-3 h-8 w-72" />
          <SkeletonText lines={3} className="mt-4" />
        </Card>
      </div>
    </LearnerShell>
  )
}

interface PlayerViewProps {
  player: CoursePlayer
  lesson: LessonDetail
  slug: string
}

function PlayerView({ player, lesson, slug }: PlayerViewProps) {
  const navigate = useNavigate()
  const complete = useCompleteLesson(player.courseId, slug)

  const goTo = (lessonId: string) => navigate(`/courses/${slug}/learn/${lessonId}`)

  const handleComplete = () => {
    complete.mutate(lesson.id, {
      onSuccess: () => {
        toast.success('Lesson marked complete')
        if (lesson.nextLessonId) goTo(lesson.nextLessonId)
      },
      onError: () => toast.error('Could not save that. Try again.'),
    })
  }

  return (
    <LearnerShell
      aside={
        <CurriculumRail player={player} currentLessonId={lesson.id} onSelectLesson={goTo} />
      }
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <Breadcrumb
            items={[
              { label: 'My Learning', href: '/dashboard' },
              { label: lesson.courseTitle, href: `/courses/${slug}` },
              { label: lesson.moduleTitle },
            ]}
          />

          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div className="min-w-0">
              <h1 className="max-w-sm text-heading-page font-bold text-ink">{lesson.title}</h1>
              <p className="mt-1 text-label-sm text-ink-muted">
                Lesson {lesson.indexInCourse} of {lesson.lessonCount}
              </p>
            </div>

            <Progress
              className="w-full max-w-[224px] gap-1.5"
              value={player.progress}
              label="Course Progress"
              showValue
            />
          </div>
        </div>

        {/* Reading lessons with no video skip the stage rather than showing an empty player. */}
        {lesson.type === 'reading' && !lesson.video && !lesson.videoUrl ? null : (
          <LessonStage key={lesson.id} lesson={lesson} />
        )}

        <LessonBody
          lesson={lesson}
          isComplete={lesson.isComplete}
          isCompleting={complete.isPending}
          onComplete={handleComplete}
          onPrevious={
            lesson.previousLessonId ? () => goTo(lesson.previousLessonId as string) : undefined
          }
          onNext={lesson.nextLessonId ? () => goTo(lesson.nextLessonId as string) : undefined}
        />
      </div>
    </LearnerShell>
  )
}

/**
 * Course learning screen (Figma node 3:3678).
 *
 * Two routes land here. `/courses/:slug/learn` has no lesson in the URL, so it
 * waits for the player payload and redirects to `currentLessonId`, which is the
 * first lesson the learner has not finished. `/courses/:slug/learn/:lessonId`
 * plays that lesson directly, which is what the curriculum rail and the
 * prev/next buttons link to.
 */
export function LessonPlayerPage() {
  const { slug = '', lessonId } = useParams()
  const navigate = useNavigate()

  const playerQuery = useCoursePlayer(slug)
  const resolvedLessonId = lessonId ?? playerQuery.data?.currentLessonId ?? ''
  const lessonQuery = useLesson(slug, resolvedLessonId)

  // Land on the lesson the learner is actually up to, without a history entry.
  useEffect(() => {
    if (!lessonId && playerQuery.data) {
      navigate(`/courses/${slug}/learn/${playerQuery.data.currentLessonId}`, { replace: true })
    }
  }, [lessonId, playerQuery.data, navigate, slug])

  if (playerQuery.isError || lessonQuery.isError) {
    return (
      <LearnerShell>
        <ErrorState
          title="We could not open this lesson"
          error={playerQuery.error ?? lessonQuery.error}
          onRetry={() => {
            void playerQuery.refetch()
            void lessonQuery.refetch()
          }}
        />
      </LearnerShell>
    )
  }

  if (!playerQuery.data || !lessonQuery.data) return <PlayerSkeleton />

  return <PlayerView player={playerQuery.data} lesson={lessonQuery.data} slug={slug} />
}
