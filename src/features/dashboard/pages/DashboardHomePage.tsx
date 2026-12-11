import { Link, useNavigate } from 'react-router-dom'
import {
  CheckSquare,
  Briefcase,
  Wallet,
  FolderKanban,
  Plus,
  Sparkles,
  Sun,
  Search,
  Circle,
  CheckCircle2,
  Leaf,
} from 'lucide-react'
import { useTasks } from '@/features/tasks/hooks/useTasks'
import { useJobs } from '@/features/jobs/hooks/useJobs'
import { useBudget } from '@/features/budget/hooks/useBudget'
import { usePrompts } from '@/features/prompts/hooks/usePrompts'
import { useProjects } from '@/features/projects/hooks/useProjects'
import StatCard from '@/components/StatCard'
import Button from '@/components/Button'
import { openCommandPalette } from '@/components/commandPaletteEvents'
import { isOverdue } from '@/utils/dateUtils'
import { calculateTotals, formatCurrency, filterCurrentMonth } from '@/utils/budgetUtils'
import { useWeeklyFocus } from '@/hooks/useWeeklyFocus'
import { taskStatusLabel, taskStatusTone } from '@/features/tasks/taskMeta'

function computeMomentumScore(
  tasksCompleted: number,
  jobsTotal: number,
  budgetEntries: number,
  hasFocus: boolean,
  promptsTotal: number
): number {
  let score = 0
  score += Math.min(tasksCompleted * 5, 25)
  score += Math.min(jobsTotal * 4, 20)
  score += Math.min(budgetEntries * 4, 20)
  if (hasFocus) score += 15
  score += Math.min(promptsTotal * 4, 20)
  return Math.min(score, 100)
}

function getMomentumLabel(score: number): string {
  if (score >= 80) return 'On a roll'
  if (score >= 60) return 'Strong week'
  if (score >= 40) return 'Building up'
  if (score >= 20) return 'Getting started'
  return 'Ready to begin'
}

function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 5) return 'Working late'
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  if (hour < 21) return 'Good evening'
  return 'Good night'
}

function formatTodayDate(): string {
  return new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
}

const PROJECT_STATUS_LABEL: Record<string, string> = {
  idea: 'Idea',
  in_progress: 'In progress',
  complete: 'Complete',
  archived: 'Archived',
}

function SectionHeading({ id, title, to }: { id: string; title: string; to: string }) {
  return (
    <div className="mb-1 flex items-baseline justify-between border-b border-line pb-1.5">
      <h2 id={id} className="text-sm font-semibold text-ink">
        {title}
      </h2>
      <Link
        to={to}
        className="text-[13px] text-muted underline-offset-2 hover:text-ink hover:underline"
      >
        View all
      </Link>
    </div>
  )
}

export default function DashboardHomePage() {
  const navigate = useNavigate()

  const { tasks } = useTasks()
  const { jobs } = useJobs()
  const { entries: budgetEntries } = useBudget()
  const { prompts } = usePrompts()
  const { projects } = useProjects()
  const { text: weeklyFocus } = useWeeklyFocus()

  const todaysTasks = tasks.filter(
    (t) => t.status !== 'done' && t.dueDate && isOverdue(t.dueDate)
  ).length
  const openApplications = jobs.filter((j) => !['rejected', 'closed'].includes(j.status)).length
  const { balance } = calculateTotals(filterCurrentMonth(budgetEntries))
  const completedTasks = tasks.filter((t) => t.status === 'done').length
  const weekAgo = new Date()
  weekAgo.setDate(weekAgo.getDate() - 7)
  const thisWeekPrompts = prompts.filter(
    (p) => p.createdAt && new Date(p.createdAt) >= weekAgo
  ).length
  const activeProjects = projects.filter((p) => p.status === 'in_progress').length

  const momentum = computeMomentumScore(
    completedTasks,
    jobs.length,
    budgetEntries.length,
    Boolean(weeklyFocus?.trim()),
    prompts.length
  )

  const byUpdated = <T extends { updatedAt: string }>(a: T, b: T) =>
    new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  const recentTasks = [...tasks].sort(byUpdated).slice(0, 5)
  const recentPrompts = [...prompts].sort(byUpdated).slice(0, 4)
  const activeProjectList = projects.filter((p) => p.status === 'in_progress').slice(0, 4)

  return (
    <div className="mx-auto max-w-[1100px]">
      {/* Page header */}
      <header className="mb-8">
        <span
          aria-hidden="true"
          className="mb-3 flex h-12 w-12 items-center justify-center rounded-panel bg-mist text-accent"
        >
          <Sun size={26} strokeWidth={1.5} />
        </span>
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div>
            <h1 className="page-title">{getGreeting()}, Rory</h1>
            <p className="mt-1.5 text-[15px] text-sec">
              {formatTodayDate()}. <span>Your daily overview</span>
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={openCommandPalette}
            aria-keyshortcuts="Control+K Meta+K"
          >
            <Search size={14} aria-hidden="true" />
            Search
            <kbd aria-hidden="true" className="ml-1 text-[11px] text-muted">
              ⌘K
            </kbd>
          </Button>
        </div>
      </header>

      {/* Focus callout */}
      <Link
        to="/dashboard/today"
        className="group mb-8 flex items-start gap-3 rounded-panel bg-sidebar px-4 py-3.5 transition-colors hover:bg-hover"
      >
        <Leaf
          size={18}
          strokeWidth={1.75}
          aria-hidden="true"
          className="mt-0.5 shrink-0 text-sage"
        />
        <span className="min-w-0">
          <span className="block text-[15px] text-ink">
            {weeklyFocus?.trim() ? weeklyFocus : 'What matters most today?'}
          </span>
          <span className="mt-0.5 block text-[13px] text-muted group-hover:text-sec">
            {weeklyFocus?.trim()
              ? 'Your focus this week. Open Today to plan around it.'
              : 'Open Today to set your focus.'}
          </span>
        </span>
      </Link>

      {/* Property strip */}
      <section aria-labelledby="stats-heading" className="mb-10">
        <h2 id="stats-heading" className="sr-only">
          Summary statistics
        </h2>
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-panel border border-line bg-line lg:grid-cols-5 [&>*:last-child]:col-span-2 lg:[&>*:last-child]:col-span-1">
          <StatCard
            label="Tasks due"
            value={todaysTasks}
            icon={CheckSquare}
            accent="pink"
            onClick={() => navigate('/dashboard/tasks')}
          />
          <StatCard
            label="Open applications"
            value={openApplications}
            icon={Briefcase}
            accent="bloom"
            onClick={() => navigate('/dashboard/jobs')}
          />
          <StatCard
            label="Monthly balance"
            value={formatCurrency(balance)}
            icon={Wallet}
            accent="gold"
            onClick={() => navigate('/dashboard/budget')}
          />
          <StatCard
            label="Active projects"
            value={activeProjects}
            icon={FolderKanban}
            accent="success"
            onClick={() => navigate('/dashboard/projects')}
          />
          <StatCard
            label="Prompts this week"
            value={thisWeekPrompts}
            icon={Sparkles}
            accent="oracle"
            onClick={() => navigate('/dashboard/prompts')}
          />
        </div>
        <div className="mt-3 flex items-center gap-3 px-1">
          <span className="text-[13px] text-sec">Momentum</span>
          <div
            className="h-1.5 max-w-xs flex-1 overflow-hidden rounded-full bg-hover"
            role="progressbar"
            aria-label="Momentum score"
            aria-valuenow={momentum}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div className="h-full rounded-full bg-sage" style={{ width: `${momentum}%` }} />
          </div>
          <span className="text-[13px] tabular-nums text-sec">
            {momentum}/100, {getMomentumLabel(momentum).toLowerCase()}
          </span>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-x-10 gap-y-10 lg:grid-cols-2">
        {/* Recent tasks */}
        <section aria-labelledby="recent-tasks-heading">
          <SectionHeading id="recent-tasks-heading" title="Recent tasks" to="/dashboard/tasks" />
          {recentTasks.length === 0 ? (
            <p className="py-3 text-sm text-muted">No tasks yet. Add one from Tasks.</p>
          ) : (
            <ul role="list">
              {recentTasks.map((task) => (
                <li key={task.id}>
                  <Link
                    to="/dashboard/tasks"
                    className="flex min-h-[40px] items-center gap-2.5 rounded px-1.5 py-1.5 hover:bg-hover"
                  >
                    {task.status === 'done' ? (
                      <CheckCircle2 size={16} className="shrink-0 text-ok" aria-hidden="true" />
                    ) : (
                      <Circle size={16} className="shrink-0 text-muted" aria-hidden="true" />
                    )}
                    <span
                      className={`flex-1 truncate text-sm ${task.status === 'done' ? 'text-muted line-through' : 'text-ink'}`}
                    >
                      {task.title}
                    </span>
                    <span
                      className={`shrink-0 rounded px-1.5 py-px text-xs ${taskStatusTone[task.status]}`}
                    >
                      {taskStatusLabel[task.status]}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Recent prompts */}
        <section aria-labelledby="recent-prompts-heading">
          <SectionHeading
            id="recent-prompts-heading"
            title="Recent prompts"
            to="/dashboard/prompts"
          />
          {recentPrompts.length === 0 ? (
            <p className="py-3 text-sm text-muted">No prompts yet. Save one from Prompts.</p>
          ) : (
            <ul role="list">
              {recentPrompts.map((prompt) => (
                <li key={prompt.id}>
                  <Link
                    to="/dashboard/prompts"
                    className="flex min-h-[40px] items-center gap-2.5 rounded px-1.5 py-1.5 hover:bg-hover"
                  >
                    <Sparkles size={16} className="shrink-0 text-muted" aria-hidden="true" />
                    <span className="flex-1 truncate text-sm text-ink">{prompt.title}</span>
                    <span className="shrink-0 text-xs capitalize text-muted">
                      {prompt.category.replace(/_/g, ' ')}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Active projects */}
        <section aria-labelledby="projects-heading">
          <SectionHeading id="projects-heading" title="Active projects" to="/dashboard/projects" />
          {activeProjectList.length === 0 ? (
            <p className="py-3 text-sm text-muted">
              Nothing in progress. Start a project from Projects.
            </p>
          ) : (
            <ul role="list">
              {activeProjectList.map((project) => (
                <li key={project.id}>
                  <Link
                    to="/dashboard/projects"
                    className="flex min-h-[40px] items-center gap-2.5 rounded px-1.5 py-1.5 hover:bg-hover"
                  >
                    <FolderKanban size={16} className="shrink-0 text-muted" aria-hidden="true" />
                    <span className="flex-1 truncate text-sm text-ink">{project.name}</span>
                    <span className="hidden shrink-0 text-xs text-muted sm:inline">
                      {project.techStack.slice(0, 2).join(', ')}
                    </span>
                    <span className="shrink-0 rounded bg-dusk/10 px-1.5 py-px text-xs text-dusk">
                      {PROJECT_STATUS_LABEL[project.status]}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Quick actions */}
        <section aria-labelledby="quick-actions-heading">
          <div className="mb-3 border-b border-line pb-1.5">
            <h2 id="quick-actions-heading" className="text-sm font-semibold text-ink">
              Quick actions
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" onClick={() => navigate('/dashboard/tasks')}>
              <Plus size={14} aria-hidden="true" />
              New task
            </Button>
            <Button variant="secondary" size="sm" onClick={() => navigate('/dashboard/prompts')}>
              <Plus size={14} aria-hidden="true" />
              New prompt
            </Button>
            <Button variant="secondary" size="sm" onClick={() => navigate('/dashboard/jobs')}>
              <Plus size={14} aria-hidden="true" />
              Log application
            </Button>
            <Button variant="secondary" size="sm" onClick={() => navigate('/dashboard/budget')}>
              <Plus size={14} aria-hidden="true" />
              Add budget entry
            </Button>
          </div>
        </section>
      </div>
    </div>
  )
}
