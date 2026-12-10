import { useEffect, useRef } from 'react'

interface TiltOnPointerProps {
  children: React.ReactNode
  /** Largest tilt in degrees at the element's edge. Keep it small; this is depth, not a spin. */
  maxDeg?: number
  className?: string
}

/**
 * 3D parallax: the child leans a few degrees toward a mouse pointer.
 * Off for touch screens and for anyone who asks the system for reduced motion.
 * Writes CSS variables on the element instead of React state, so moving the mouse never re-renders.
 */
export default function TiltOnPointer({ children, maxDeg = 4, className = '' }: TiltOnPointerProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!fine.matches || reduced.matches) return

    let frame = 0
    const onMove = (e: PointerEvent) => {
      const box = el.getBoundingClientRect()
      const x = (e.clientX - box.left) / box.width - 0.5
      const y = (e.clientY - box.top) / box.height - 0.5
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        el.style.setProperty('--tilt-x', `${(-y * maxDeg).toFixed(2)}deg`)
        el.style.setProperty('--tilt-y', `${(x * maxDeg).toFixed(2)}deg`)
      })
    }
    const onLeave = () => {
      cancelAnimationFrame(frame)
      el.style.setProperty('--tilt-x', '0deg')
      el.style.setProperty('--tilt-y', '0deg')
    }
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(frame)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
    }
  }, [maxDeg])

  return (
    <div ref={ref} data-tilt className={`[perspective:1400px] ${className}`}>
      <div className="transition-transform duration-300 ease-out [transform:rotateX(var(--tilt-x,0deg))_rotateY(var(--tilt-y,0deg))] motion-reduce:transform-none">
        {children}
      </div>
    </div>
  )
}
