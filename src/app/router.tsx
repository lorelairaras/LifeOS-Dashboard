import { lazy } from 'react'
import { Navigate, createBrowserRouter } from 'react-router-dom'
import AppErrorScreen from '@/app/AppErrorScreen'
import DevCrashPage from '@/app/DevCrashPage'
import RootLayout from '@/app/RootLayout'
import PortfolioLayout from '@/app/PortfolioLayout'
import DashboardLayout from '@/app/DashboardLayout'
import PortfolioPage from '@/features/portfolio/pages/PortfolioPage'
import NotFoundPage from '@/features/portfolio/pages/NotFoundPage'


const DashboardHomePage    = lazy(() => import('@/features/dashboard/pages/DashboardHomePage'))
const TasksPage            = lazy(() => import('@/features/dashboard/pages/TasksPage'))
const PromptsPage          = lazy(() => import('@/features/dashboard/pages/PromptsPage'))
const JobsPage             = lazy(() => import('@/features/dashboard/pages/JobsPage'))
const BudgetPage           = lazy(() => import('@/features/dashboard/pages/BudgetPage'))
const ProjectsDashboardPage = lazy(() => import('@/features/dashboard/pages/ProjectsDashboardPage'))
const SettingsPage         = lazy(() => import('@/features/dashboard/pages/SettingsPage'))
const TodayRitualPage      = lazy(() => import('@/features/dashboard/pages/TodayRitualPage'))
const CalendarPage         = lazy(() => import('@/features/calendar/CalendarPage'))
const WeeklyReviewPage     = lazy(() => import('@/features/dashboard/pages/WeeklyReviewPage'))
const HabitRitualsPage     = lazy(() => import('@/features/dashboard/pages/HabitRitualsPage'))
const GoalsPage            = lazy(() => import('@/features/goals/GoalsPage'))
const PagesIndexPage       = lazy(() => import('@/features/pages/routes/PagesIndexPage'))
const PageViewPage         = lazy(() => import('@/features/pages/routes/PageViewPage'))
const FoodPage             = lazy(() => import('@/features/food/FoodPage'))
const MusicPage            = lazy(() => import('@/features/shelves/MusicPage'))
const WatchReadPage        = lazy(() => import('@/features/shelves/WatchReadPage'))
const LibraryPage          = lazy(() => import('@/features/library/LibraryPage'))

// basename follows Vite's base: '/LifeOS-Dashboard/' under --mode ghpages (GitHub Pages),
// '/' everywhere else (local dev). See vite.config.ts.
export const router = createBrowserRouter(
  [
    {
      element: <RootLayout />,
      children: [
        {
          path: '/',
          element: <PortfolioLayout />,
          errorElement: <AppErrorScreen />,
          children: [{ index: true, element: <PortfolioPage /> }],
        },
        // Old sign-in links: there are no accounts any more, everything is in this browser.
        { path: '/login', element: <Navigate to="/dashboard" replace /> },
        { path: '/signup', element: <Navigate to="/dashboard" replace /> },
        {
          path: '/dashboard',
          element: <DashboardLayout />,
          errorElement: <AppErrorScreen />,
          children: [
            { index: true,         element: <DashboardHomePage /> },
            { path: 'tasks',       element: <TasksPage /> },
            { path: 'prompts',     element: <PromptsPage /> },
            { path: 'jobs',        element: <JobsPage /> },
            { path: 'budget',      element: <BudgetPage /> },
            { path: 'projects',    element: <ProjectsDashboardPage /> },
            { path: 'goals',       element: <GoalsPage /> },
            { path: 'settings',    element: <SettingsPage /> },
            { path: 'today',       element: <TodayRitualPage /> },
            { path: 'calendar',    element: <CalendarPage /> },
            { path: 'week',        element: <Navigate to="/dashboard/calendar?view=week" replace /> },
            { path: 'review',      element: <WeeklyReviewPage /> },
            // AI Assistant hidden until its approach is decided; old links go to the dashboard.
            { path: 'oracle',      element: <Navigate to="/dashboard" replace /> },
            { path: 'habits',      element: <HabitRitualsPage /> },
            // Development only: a page that fails on purpose, for the error-state test.
            ...(import.meta.env.DEV ? [{ path: 'dev-crash', element: <DevCrashPage /> }] : []),
            { path: 'food',        element: <FoodPage /> },
            { path: 'music',       element: <MusicPage /> },
            { path: 'watch',       element: <WatchReadPage /> },
            { path: 'library',     element: <LibraryPage /> },
            { path: 'pages',       element: <PagesIndexPage /> },
            { path: 'pages/:pageId', element: <PageViewPage /> },
            // Notes became Pages; keep old links working.
            { path: 'vault',       element: <Navigate to="/dashboard/pages" replace /> },
          ],
        },
        { path: '*', element: <NotFoundPage /> },
      ],
    },
  ],
  { basename: import.meta.env.BASE_URL },
)
