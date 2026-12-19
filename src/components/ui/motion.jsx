import { useEffect, useRef, useState } from 'react'
import { motion, useInView, animate } from 'framer-motion'

export const EASE = [0.22, 1, 0.36, 1]

// Card / block that rises in when it enters the viewport
export function Reveal({ as = 'div', delay = 0, y = 24, className, children, ...rest }) {
  const M = motion[as]
  return (
    <M
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.7, delay, ease: EASE }}
      {...rest}
    >
      {children}
    </M>
  )
}

// Number that counts up once visible
export function CountUp({ value, format = (n) => Math.round(n).toLocaleString('en-US'), duration = 1.4, delay = 0, className }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  const [shown, setShown] = useState(0)
  useEffect(() => {
    if (!inView) return
    const c = animate(0, value, { duration, delay, ease: EASE, onUpdate: setShown })
    return () => c.stop()
  }, [inView, value, duration, delay])
  return (
    <span ref={ref} className={className}>
      {format(shown)}
    </span>
  )
}

// Lime-on-forest progress bar
export function Bar({ pct, className = '', delay = 0, style }) {
  return (
    <div className={`bar ${className}`} style={style}>
      <motion.span
        initial={{ width: 0 }}
        whileInView={{ width: `${pct}%` }}
        viewport={{ once: true }}
        transition={{ duration: 1.1, delay, ease: EASE }}
      />
    </div>
  )
}
