import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'

export default function ComingSoon({ title }) {
  return (
    <div className="page">
      <motion.div className="soon" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <div>
          <h1>{title}</h1>
          <p>This page is next on the build list. The Overview is ready to explore.</p>
          <Link to="/overview" className="btn btn-dark">
            <ArrowLeft size={16} /> Back to overview
          </Link>
        </div>
      </motion.div>
    </div>
  )
}
