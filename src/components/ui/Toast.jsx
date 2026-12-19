import { AnimatePresence, motion } from 'framer-motion'
import { Check, X } from 'lucide-react'
import { useStore } from '../../lib/store'
import { EASE } from './motion'

export default function ToastContainer() {
  const { toasts, dismissToast } = useStore()
  return (
    <div className="toast-stack" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            className={`toast ${t.tone === 'lime' ? 'is-lime' : ''}`}
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.25, ease: EASE }}
          >
            <span className="toast-ico">
              <Check size={14} strokeWidth={2.5} />
            </span>
            <span>{t.message}</span>
            <button className="toast-x" onClick={() => dismissToast(t.id)} aria-label="Dismiss">
              <X size={14} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
