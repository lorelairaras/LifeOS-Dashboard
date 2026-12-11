import { Suspense } from 'react'
import { Outlet, ScrollRestoration } from 'react-router-dom'
import PageLoading from '@/components/PageLoading'

export default function RootLayout() {
  return (
    <>
      <Suspense fallback={<PageLoading fullScreen />}>
        <Outlet />
      </Suspense>
      {/* Scroll position is kept per page (LIFE-RESUME-001): Back, a reload, or coming back to
          a page returns to where you were. Keyed by path, so opening a record (?open=) or
          changing a filter does not jump to the top. */}
      <ScrollRestoration getKey={(location) => location.pathname} />
    </>
  )
}
