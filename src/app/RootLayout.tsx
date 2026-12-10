import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'

export default function RootLayout() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-paper">
          <span className="text-sm text-muted">Loading…</span>
        </div>
      }
    >
      <Outlet />
    </Suspense>
  )
}
