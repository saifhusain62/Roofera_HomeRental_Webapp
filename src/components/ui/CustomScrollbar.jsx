import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useLenis } from '../SmoothScroll'

export default function CustomScrollbar() {
  const lenis = useLenis()
  const { pathname } = useLocation()
  const trackRef = useRef(null)
  const hideTimer = useRef(null)
  const dragState = useRef(null)

  const [metrics, setMetrics] = useState({
    progress: 0,
    thumbHeight: 0,
    thumbTop: 0,
    scrollable: false,
  })
  const [active, setActive] = useState(false)
  const [dragging, setDragging] = useState(false)

  const update = useCallback(() => {
    const doc = document.documentElement
    const scrollHeight = doc.scrollHeight
    const clientHeight = window.innerHeight
    const maxScroll = Math.max(0, scrollHeight - clientHeight)

    if (maxScroll <= 4) {
      setMetrics({ progress: 0, thumbHeight: 0, thumbTop: 0, scrollable: false })
      return
    }

    const scrollTop = lenis ? lenis.scroll : window.scrollY
    const progress = Math.min(1, Math.max(0, scrollTop / maxScroll))
    const trackHeight = clientHeight - 24 // 12px top + 12px bottom padding
    const rawThumb = (clientHeight / scrollHeight) * trackHeight
    const thumbHeight = Math.max(44, Math.min(trackHeight * 0.6, rawThumb))
    const thumbTop = progress * (trackHeight - thumbHeight)

    setMetrics({ progress, thumbHeight, thumbTop, scrollable: true })
  }, [lenis])

  const flashActive = useCallback(() => {
    setActive(true)
    if (hideTimer.current) clearTimeout(hideTimer.current)
    hideTimer.current = setTimeout(() => {
      if (!dragState.current) setActive(false)
    }, 1100)
  }, [])

  useEffect(() => {
    update()

    const onScroll = () => {
      update()
      flashActive()
    }

    if (lenis) {
      lenis.on('scroll', onScroll)
    } else {
      window.addEventListener('scroll', onScroll, { passive: true })
    }

    window.addEventListener('resize', update)
    const ro = new ResizeObserver(() => {
      if (lenis) lenis.resize()
      update()
    })
    ro.observe(document.body)

    return () => {
      if (lenis) lenis.off('scroll', onScroll)
      else window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', update)
      ro.disconnect()
      if (hideTimer.current) clearTimeout(hideTimer.current)
    }
  }, [lenis, update, flashActive])

  useEffect(() => {
    const t = setTimeout(() => {
      if (lenis) lenis.resize()
      update()
    }, 120)
    return () => clearTimeout(t)
  }, [pathname, lenis, update])

  const scrollToRatio = useCallback(
    (ratio, immediate = false) => {
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
      const target = Math.min(1, Math.max(0, ratio)) * maxScroll
      if (lenis) {
        lenis.scrollTo(target, { immediate })
      } else {
        window.scrollTo({ top: target, behavior: immediate ? 'auto' : 'smooth' })
      }
    },
    [lenis]
  )

  const onTrackClick = (e) => {
    if (e.target.closest('.csb-thumb')) return
    const rect = trackRef.current?.getBoundingClientRect()
    if (!rect) return
    const ratio = (e.clientY - rect.top - metrics.thumbHeight / 2) / Math.max(1, rect.height - metrics.thumbHeight)
    scrollToRatio(ratio, false)
    flashActive()
  }

  const onThumbPointerDown = (e) => {
    e.preventDefault()
    e.stopPropagation()
    const rect = trackRef.current?.getBoundingClientRect()
    if (!rect) return
    dragState.current = {
      startY: e.clientY,
      startTop: metrics.thumbTop,
      travel: Math.max(1, rect.height - metrics.thumbHeight),
    }
    setDragging(true)
    setActive(true)
    document.body.classList.add('is-csb-dragging')

    const onMove = (ev) => {
      if (!dragState.current) return
      const delta = ev.clientY - dragState.current.startY
      const nextTop = Math.min(dragState.current.travel, Math.max(0, dragState.current.startTop + delta))
      scrollToRatio(nextTop / dragState.current.travel, true)
    }

    const onUp = () => {
      dragState.current = null
      setDragging(false)
      document.body.classList.remove('is-csb-dragging')
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      flashActive()
    }

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
  }

  return (
    <>
      <div
        className="scroll-progress"
        aria-hidden="true"
        style={{ transform: `scaleX(${metrics.scrollable ? metrics.progress : 0})` }}
      />
      {metrics.scrollable && (
        <div
          ref={trackRef}
          className={`csb-track ${active ? 'is-active' : ''} ${dragging ? 'is-dragging' : ''}`}
          onClick={onTrackClick}
          onMouseEnter={() => setActive(true)}
          onMouseLeave={() => !dragState.current && flashActive()}
          aria-hidden="true"
        >
          <div
            className="csb-thumb"
            style={{
              height: `${metrics.thumbHeight}px`,
              transform: `translateY(${metrics.thumbTop}px)`,
            }}
            onPointerDown={onThumbPointerDown}
          />
        </div>
      )}
    </>
  )
}
