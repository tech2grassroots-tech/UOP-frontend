import { Fragment, useMemo } from 'react'
import { cn } from '@/lib/cn'
import { parseLessonText, type InlinePart } from '@/lib/lesson-text'

function Inline({ parts }: { parts: InlinePart[] }) {
  return parts.map((part, index) =>
    part.kind === 'link' ? (
      <a
        key={index}
        href={part.href}
        target="_blank"
        rel="noopener noreferrer nofollow ugc"
        className="wrap-break-word text-brand underline hover:no-underline"
      >
        {part.text}
      </a>
    ) : (
      <Fragment key={index}>{part.text}</Fragment>
    ),
  )
}

/**
 * Lesson text in the expert's simple format (see `src/lib/lesson-text.ts`).
 * Built from React elements only: the text is never inserted as HTML.
 */
export function LessonText({ text, className }: { text: string; className?: string }) {
  const blocks = useMemo(() => parseLessonText(text), [text])
  if (!blocks.length) return null

  return (
    <div className={cn('flex max-w-prose flex-col gap-4 text-body-lg wrap-break-word text-ink', className)}>
      {blocks.map((block, index) => {
        if (block.kind === 'heading') {
          return block.level === 2 ? (
            <h3 key={index} className="pt-2 text-heading-md font-semibold text-ink">
              <Inline parts={block.parts} />
            </h3>
          ) : (
            <h4 key={index} className="pt-1 text-ui-md font-semibold text-ink">
              <Inline parts={block.parts} />
            </h4>
          )
        }
        if (block.kind === 'list') {
          const List = block.ordered ? 'ol' : 'ul'
          return (
            <List key={index} className={cn('flex flex-col gap-1.5 pl-6', block.ordered ? 'list-decimal' : 'list-disc')}>
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex}>
                  <Inline parts={item} />
                </li>
              ))}
            </List>
          )
        }
        return (
          <p key={index}>
            {block.lines.map((line, lineIndex) => (
              <Fragment key={lineIndex}>
                {lineIndex > 0 ? <br /> : null}
                <Inline parts={line} />
              </Fragment>
            ))}
          </p>
        )
      })}
    </div>
  )
}
