import { useState } from 'react'
import { Play } from 'lucide-react'
import { cn } from '@/lib/cn'

/**
 * A YouTube video in a 16:9 frame. Nothing loads from YouTube until the
 * learner presses play; the player then comes from youtube-nocookie.com,
 * which does not set tracking cookies before playback.
 */
export function YouTubePlayer({
  videoId,
  title,
  posterUrl,
  className,
}: {
  videoId: string
  title: string
  posterUrl?: string
  className?: string
}) {
  // Reset per video by a `key` at the call site.
  const [isPlaying, setIsPlaying] = useState(false)
  const frame = cn('relative aspect-video w-full overflow-hidden rounded-md bg-ink', className)

  if (isPlaying) {
    const params = new URLSearchParams({ autoplay: '1', rel: '0', modestbranding: '1', playsinline: '1' })
    return (
      <div className={frame}>
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?${params}`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className="absolute inset-0 size-full border-0"
        />
      </div>
    )
  }

  return (
    <div className={frame}>
      {posterUrl ? (
        <img src={posterUrl} alt="" className="absolute inset-0 size-full object-cover opacity-80" />
      ) : null}
      <button
        type="button"
        aria-label={`Play ${title}`}
        onClick={() => setIsPlaying(true)}
        className="absolute inset-0 flex items-center justify-center focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
      >
        <span className="flex size-16 items-center justify-center rounded-full bg-black/55 backdrop-blur-sm transition-transform hover:scale-105">
          <Play aria-hidden className="size-6 translate-x-0.5 fill-white text-white" />
        </span>
      </button>
    </div>
  )
}
