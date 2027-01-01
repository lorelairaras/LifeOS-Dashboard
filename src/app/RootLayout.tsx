import { Suspense, useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import PageLoading from '@/components/PageLoading'
import ToastProvider from '@/components/ToastProvider'
import SaveGuard from '@/app/SaveGuard'
import { focusOnClick } from '@/lib/focusOnClick'

/** Messages live here, above every screen: some hold unsaved work (LIFE-SAVE-001). */
export default function RootLayout() {
  useEffect(focusOnClick, [])
  return (
    <ToastProvider>
      <SaveGuard />
      <Suspense fallback={<PageLoading fullScreen />}>
        <Outlet />
      </Suspense>
    </ToastProvider>
  )
}
