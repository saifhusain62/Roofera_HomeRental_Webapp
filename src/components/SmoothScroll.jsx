import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import Lenis from 'lenis'

const LenisCtx = createContext(null)
export const useLenis = () => useContext(LenisCtx)

export default function SmoothScroll({ children }) {
  const [lenis, setLenis] = useState(null)
  const raf = useRef(0)
  const { pathname } = useLocation()

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return
    const l = new Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true })
    setLenis(l)
    const loop = (t) => {
      l.raf(t)
      raf.current = requestAnimationFrame(loop)
    }
    raf.current = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf.current)
      l.destroy()
    }
  }, [])

  useEffect(() => {
    if (lenis) lenis.scrollTo(0, { immediate: true })
    else window.scrollTo(0, 0)
  }, [pathname, lenis])

  return <LenisCtx.Provider value={lenis}>{children}</LenisCtx.Provider>
}
