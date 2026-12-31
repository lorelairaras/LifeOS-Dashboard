import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import PageLoading from '@/components/PageLoading'
import ToastProvider from '@/components/ToastProvider'
import SaveGuard from '@/app/SaveGuard'

/** Messages live here, above every screen: some hold unsaved work (LIFE-SAVE-001). */
export default function RootLayout() {
  return (
    <ToastProvider>
      <SaveGuard />
      <Suspense fallback={<PageLoading fullScreen />}>
        <Outlet />
      </Suspense>
    </ToastProvider>
  )
}
