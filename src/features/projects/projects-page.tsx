import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { ExternalLink, FolderKanban, Pencil, Plus, Trash2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import {
  useCreateProject,
  useDeleteProject,
  useProjects,
  useUpdateProject,
} from '@/api/queries'
import type { LearnerProject, LearnerProjectInput } from '@/api/types'
import {
  Badge,
  Button,
  Card,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  EmptyState,
  ErrorState,
  Field,
  Input,
  Skeleton,
  Textarea,
  toast,
} from '@/components/ui'
import { formatDate } from '@/lib/format'
import { errorMessage, isApiError } from '@/lib/http'
import { LearnerShell } from '@/features/dashboard/learner-shell'

/** Comma list to array, dropping blanks and exact repeats (the API rejects repeats). */
function toTechnologies(value: string): string[] {
  return [...new Set(value.split(',').map((item) => item.trim()).filter(Boolean))]
}

const isHttpUrl = (value: string) => {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}

/** Mirrors the API rules in ProjectInputDto so most mistakes are caught before sending. */
const projectSchema = z.object({
  title: z.string().trim().min(1, 'Enter a project title.').max(120, 'Maximum 120 characters.'),
  description: z
    .string()
    .trim()
    .min(1, 'Describe the project.')
    .max(2000, 'Maximum 2,000 characters.'),
  technologies: z.string().superRefine((value, context) => {
    const items = toTechnologies(value)
    if (items.length > 20) {
      context.addIssue({ code: 'custom', message: 'List up to 20 technologies.' })
    }
    if (items.some((item) => item.length > 50)) {
      context.addIssue({ code: 'custom', message: 'Keep each technology to 50 characters or fewer.' })
    }
  }),
  projectUrl: z
    .string()
    .trim()
    .max(2048, 'Maximum 2,048 characters.')
    .refine((value) => !value || isHttpUrl(value), 'Use a full link starting with https:// or http://.'),
  completedAt: z
    .string()
    .refine((value) => !value || /^\d{4}-\d{2}-\d{2}$/.test(value), 'Choose a valid date.'),
})

type ProjectFormValues = z.infer<typeof projectSchema>

const emptyForm: ProjectFormValues = {
  title: '',
  description: '',
  technologies: '',
  projectUrl: '',
  completedAt: '',
}

const toFormValues = (project: LearnerProject): ProjectFormValues => ({
  title: project.title,
  description: project.description,
  technologies: project.technologies.join(', '),
  projectUrl: project.projectUrl ?? '',
  completedAt: project.completedAt ?? '',
})

/** Date-only values ("2026-11-01") are shown as calendar dates, without a time zone shift. */
const formatDay = (value: string) => formatDate(new Date(`${value}T00:00:00`))

export function ProjectsPage() {
  const projects = useProjects()
  // null: form closed; 'new': adding; a project: editing that project.
  const [editing, setEditing] = useState<LearnerProject | 'new' | null>(null)
  const [pendingDelete, setPendingDelete] = useState<LearnerProject | null>(null)

  return (
    <LearnerShell>
      <div className="flex flex-col gap-6">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-heading-page font-bold text-ink">My Projects</h1>
            <p className="pt-1 text-body-lg text-ink-muted">
              Showcase the work you have built and the skills behind it.
            </p>
          </div>

          {editing === null && projects.data?.length ? (
            <Button onClick={() => setEditing('new')}>
              <Plus aria-hidden />
              Add project
            </Button>
          ) : null}
        </header>

        {editing !== null && (
          <ProjectForm
            // Remount per project so the form starts from that project's values.
            key={editing === 'new' ? 'new' : editing.id}
            project={editing === 'new' ? undefined : editing}
            onDone={() => setEditing(null)}
          />
        )}

        {projects.isLoading ? (
          <div className="grid gap-4 md:grid-cols-2">
            <Skeleton className="h-48 w-full rounded-lg" />
            <Skeleton className="h-48 w-full rounded-lg" />
          </div>
        ) : projects.isError ? (
          <ErrorState
            title="We could not load your projects"
            error={projects.error}
            onRetry={() => void projects.refetch()}
          />
        ) : projects.data?.length ? (
          <ul className="grid gap-4 md:grid-cols-2">
            {projects.data.map((project) => (
              <li key={project.id}>
                <ProjectCard
                  project={project}
                  onEdit={() => {
                    setEditing(project)
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                  onDelete={() => setPendingDelete(project)}
                />
              </li>
            ))}
          </ul>
        ) : editing === null ? (
          <EmptyState
            title="No projects yet"
            description="Add your first project to start building your portfolio."
            icon={<FolderKanban aria-hidden strokeWidth={1.5} />}
            action={
              <Button onClick={() => setEditing('new')}>
                <Plus aria-hidden />
                Add your first project
              </Button>
            }
          />
        ) : null}
      </div>

      <DeleteProjectDialog
        project={pendingDelete}
        onClose={() => setPendingDelete(null)}
        onDeleted={(id) => {
          if (editing !== null && editing !== 'new' && editing.id === id) setEditing(null)
        }}
      />
    </LearnerShell>
  )
}

function ProjectForm({ project, onDone }: { project?: LearnerProject; onDone: () => void }) {
  const createProject = useCreateProject()
  const updateProject = useUpdateProject()
  const isSaving = createProject.isPending || updateProject.isPending

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: project ? toFormValues(project) : emptyForm,
  })

  const save = async (values: ProjectFormValues) => {
    // Update replaces the whole project: a blank link or date clears it.
    const input: LearnerProjectInput = {
      title: values.title,
      description: values.description,
      technologies: toTechnologies(values.technologies),
      ...(values.projectUrl ? { projectUrl: values.projectUrl } : {}),
      ...(values.completedAt ? { completedAt: values.completedAt } : {}),
    }

    try {
      if (project) {
        await updateProject.mutateAsync({ id: project.id, input })
        toast.success('Project updated.')
      } else {
        await createProject.mutateAsync(input)
        toast.success('Project added.')
      }
      onDone()
    } catch (error) {
      // Show the API's field messages next to the matching inputs.
      const fieldErrors = isApiError(error) ? error.fieldErrors : undefined
      let shown = false
      for (const name of Object.keys(emptyForm) as Array<keyof ProjectFormValues>) {
        const message = fieldErrors?.[name]
        if (message) {
          setError(name, { message })
          shown = true
        }
      }
      if (!shown) toast.error(errorMessage(error, 'We could not save this project. Please try again.'))
    }
  }

  return (
    <Card className="rounded-lg p-5 md:p-7">
      <div className="mb-6">
        <h2 className="text-heading-md font-semibold text-ink">
          {project ? 'Edit project' : 'Add a project'}
        </h2>
        <p className="mt-1 text-ui-md text-ink-muted">
          Add details about a project you have worked on.
        </p>
      </div>

      <form
        noValidate
        className="flex flex-col gap-5"
        onSubmit={handleSubmit((values) => void save(values))}
      >
        <Field label="Project title" required error={errors.title?.message}>
          {(props) => (
            <Input
              maxLength={120}
              placeholder="e.g. Student Management System"
              {...register('title')}
              {...props}
            />
          )}
        </Field>

        <Field label="Description" required error={errors.description?.message}>
          {(props) => (
            <Textarea
              rows={4}
              maxLength={2000}
              placeholder="Describe what you built and the problem it solves."
              {...register('description')}
              {...props}
            />
          )}
        </Field>

        <Field
          label="Technologies"
          hint="Separate technologies with commas. Up to 20."
          error={errors.technologies?.message}
        >
          {(props) => (
            <Input placeholder="React, TypeScript, Node.js" {...register('technologies')} {...props} />
          )}
        </Field>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <Field
            label="Project link"
            hint="Optional. A full link starting with https://"
            error={errors.projectUrl?.message}
          >
            {(props) => (
              <Input
                type="url"
                inputMode="url"
                maxLength={2048}
                placeholder="https://your-project.com"
                {...register('projectUrl')}
                {...props}
              />
            )}
          </Field>

          <Field label="Completion date" hint="Optional." error={errors.completedAt?.message}>
            {(props) => <Input type="date" {...register('completedAt')} {...props} />}
          </Field>
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-border pt-5">
          <Button type="submit" isLoading={isSaving} disabled={isSaving}>
            {project ? 'Save changes' : 'Add project'}
          </Button>
          <Button type="button" variant="secondary" disabled={isSaving} onClick={onDone}>
            Cancel
          </Button>
        </div>
      </form>
    </Card>
  )
}

function ProjectCard({
  project,
  onEdit,
  onDelete,
}: {
  project: LearnerProject
  onEdit: () => void
  onDelete: () => void
}) {
  return (
    <Card className="flex h-full flex-col gap-4 rounded-lg p-5">
      <div className="flex items-start gap-3">
        <div className="rounded-md bg-surface-subtle p-2">
          <FolderKanban aria-hidden className="size-5 text-ink-muted" />
        </div>
        <div className="min-w-0">
          <h2 className="text-heading-md font-semibold wrap-break-word text-ink">{project.title}</h2>
          {project.completedAt && (
            <p className="pt-1 text-label-sm text-ink-muted">
              Completed {formatDay(project.completedAt)}
            </p>
          )}
        </div>
      </div>

      <p className="text-ui-md whitespace-pre-wrap text-ink-muted">{project.description}</p>

      {project.technologies.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label="Technologies">
          {project.technologies.map((technology) => (
            <li key={technology}>
              <Badge variant="neutral" size="sm">
                {technology}
              </Badge>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        {project.projectUrl ? (
          <a
            href={project.projectUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-label-sm font-semibold text-brand hover:underline"
          >
            View project
            <ExternalLink aria-hidden className="size-3.5" />
          </a>
        ) : (
          <span className="text-label-sm text-ink-muted">No project link</span>
        )}

        <div className="flex gap-2">
          <Button size="sm" variant="secondary" onClick={onEdit} aria-label={`Edit ${project.title}`}>
            <Pencil aria-hidden />
            Edit
          </Button>
          <Button size="sm" variant="secondary" onClick={onDelete} aria-label={`Delete ${project.title}`}>
            <Trash2 aria-hidden />
            Delete
          </Button>
        </div>
      </div>
    </Card>
  )
}

function DeleteProjectDialog({
  project,
  onClose,
  onDeleted,
}: {
  project: LearnerProject | null
  onClose: () => void
  onDeleted: (id: string) => void
}) {
  const deleteProject = useDeleteProject()

  const confirm = async () => {
    if (!project) return
    try {
      await deleteProject.mutateAsync(project.id)
      toast.success('Project deleted.')
      onDeleted(project.id)
      onClose()
    } catch (error) {
      toast.error(errorMessage(error, 'We could not delete this project. Please try again.'))
    }
  }

  return (
    <Dialog
      open={project !== null}
      onOpenChange={(open) => {
        if (!open && !deleteProject.isPending) onClose()
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete this project?</DialogTitle>
          <DialogDescription>
            {project ? `"${project.title}" will be removed from your profile and portfolio. ` : ''}
            This cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="secondary" disabled={deleteProject.isPending} onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            isLoading={deleteProject.isPending}
            disabled={deleteProject.isPending}
            onClick={() => void confirm()}
          >
            Delete project
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default ProjectsPage
