import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, MotionConfig } from 'framer-motion'
import SmoothScroll from './components/SmoothScroll'
import Header from './components/Header'
import ToastContainer from './components/ui/Toast'
import CustomScrollbar from './components/ui/CustomScrollbar'
import { StoreProvider } from './lib/store'
import Overview from './pages/Overview'
import Portfolio from './pages/Portfolio'
import Leasing from './pages/Leasing'
import Residents from './pages/Residents'
import Money from './pages/Money'
import RepairsPage from './pages/RepairsPage'
import Documents from './pages/Documents'
import Reports from './pages/Reports'

export const NAV = [
  { to: '/overview', label: 'Overview' },
  { to: '/portfolio', label: 'Portfolio' },
  { to: '/leasing', label: 'Leasing' },
  { to: '/residents', label: 'Residents' },
  { to: '/money', label: 'Money' },
  { to: '/repairs', label: 'Repairs' },
  { to: '/documents', label: 'Documents' },
  { to: '/reports', label: 'Reports' },
]

function Page({ children }) {
  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      {children}
    </motion.main>
  )
}

export default function App() {
  const location = useLocation()
  return (
    <MotionConfig reducedMotion="user">
      <StoreProvider>
        <SmoothScroll>
          <div className="app">
            <Header />
            <AnimatePresence mode="wait">
              <Routes location={location} key={location.pathname}>
                <Route path="/" element={<Navigate to="/overview" replace />} />
                <Route path="/overview" element={<Page><Overview /></Page>} />
                <Route path="/portfolio" element={<Page><Portfolio /></Page>} />
                <Route path="/leasing" element={<Page><Leasing /></Page>} />
                <Route path="/residents" element={<Page><Residents /></Page>} />
                <Route path="/money" element={<Page><Money /></Page>} />
                <Route path="/repairs" element={<Page><RepairsPage /></Page>} />
                <Route path="/documents" element={<Page><Documents /></Page>} />
                <Route path="/reports" element={<Page><Reports /></Page>} />
                <Route path="*" element={<Navigate to="/overview" replace />} />
              </Routes>
            </AnimatePresence>
            <ToastContainer />
            <CustomScrollbar />
          </div>
        </SmoothScroll>
      </StoreProvider>
    </MotionConfig>
  )
}
