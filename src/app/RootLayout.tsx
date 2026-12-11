import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import PageLoading from '@/components/PageLoading'

export default function RootLayout() {
  return (
    <Suspense fallback={<PageLoading fullScreen />}>
      <Outlet />
    </Suspense>
  )
}
