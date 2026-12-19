import { useEffect, useMemo, useRef, useState } from 'react'
import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, MessageCircle, Bell, Menu, X, Send, RotateCcw } from 'lucide-react'
import Logo from './Logo'
import { NAV } from '../App'
import { useStore } from '../lib/store'

export default function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [panel, setPanel] = useState(null) // 'msg' | 'not' | 'profile' | null
  const [query, setQuery] = useState('')
  const [searchFocused, setSearchFocused] = useState(false)
  const [replyText, setReplyText] = useState('')
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const headerRef = useRef(null)

  const {
    buildings,
    residents,
    repairs,
    documents,
    messages,
    notifications,
    summary,
    markAllNotificationsRead,
    markNotificationRead,
    sendMessage,
    markMessagesRead,
    resetDemoData,
  } = useStore()

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  useEffect(() => {
    setOpen(false)
    setPanel(null)
    setSearchFocused(false)
  }, [pathname])

  useEffect(() => {
    const onClick = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setPanel(null)
        setSearchFocused(false)
      }
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return null
    return {
      buildings: buildings.filter((b) => b.name.toLowerCase().includes(q) || b.address.toLowerCase().includes(q)).slice(0, 3),
      residents: residents.filter((r) => r.name.toLowerCase().includes(q) || r.unitId.toLowerCase().includes(q) || r.buildingName.toLowerCase().includes(q)).slice(0, 4),
      repairs: repairs.filter((r) => r.title.toLowerCase().includes(q) || r.home.toLowerCase().includes(q) || r.with.toLowerCase().includes(q)).slice(0, 3),
      documents: documents.filter((d) => d.name.toLowerCase().includes(q) || d.category.toLowerCase().includes(q)).slice(0, 3),
    }
  }, [query, buildings, residents, repairs, documents])

  const totalHits = results
    ? results.buildings.length + results.residents.length + results.repairs.length + results.documents.length
    : 0

  const togglePanel = (name) => {
    setSearchFocused(false)
    setPanel((prev) => {
      const next = prev === name ? null : name
      if (next === 'msg') markMessagesRead()
      return next
    })
  }

  const goHit = (to) => {
    setQuery('')
    setSearchFocused(false)
    navigate(to)
  }

  const submitQuickMessage = (e) => {
    e.preventDefault()
    if (!replyText.trim()) return
    sendMessage({ to: 'All residents', unit: 'Announcement', body: replyText.trim() })
    setReplyText('')
  }

  return (
    <>
      <motion.header
        ref={headerRef}
        className={`header ${scrolled ? 'is-scrolled' : ''}`}
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <Link to="/overview" className="logo" aria-label="Roofera home">
          <Logo />
          Roofera
        </Link>
        <nav className="nav" aria-label="Main">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} className={({ isActive }) => (isActive ? 'active' : '')}>
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.svg
                      layoutId="nav-roof"
                      className="roof"
                      viewBox="0 0 22 9"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    >
                      <path d="M1.5 8 11 1.5 20.5 8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </motion.svg>
                  )}
                  {n.label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="header-right">
          <div className="search-wrap">
            <label className="search">
              <Search size={17} strokeWidth={2} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => {
                  setSearchFocused(true)
                  setPanel(null)
                }}
                placeholder="Search"
                aria-label="Search"
              />
            </label>
            <AnimatePresence>
              {searchFocused && query.trim().length > 0 && (
                <motion.div
                  className="search-drop"
                  data-lenis-prevent
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.16 }}
                >
                  {totalHits === 0 ? (
                    <div className="search-empty">No matches for “{query}”</div>
                  ) : (
                    <>
                      {results.buildings.length > 0 && (
                        <>
                          <div className="search-group-lbl">Buildings</div>
                          {results.buildings.map((b) => (
                            <button key={b.id} className="search-hit" onClick={() => goHit(`/portfolio?building=${b.id}`)}>
                              <div><b>{b.name}</b><span>{b.address}</span></div>
                              <span className="chip chip-lime">{b.pct}%</span>
                            </button>
                          ))}
                        </>
                      )}
                      {results.residents.length > 0 && (
                        <>
                          <div className="search-group-lbl">Residents</div>
                          {results.residents.map((r) => (
                            <button key={r.id} className="search-hit" onClick={() => goHit(`/residents?q=${encodeURIComponent(r.name)}`)}>
                              <div><b>{r.name}</b><span>{r.buildingName} {r.unitId}</span></div>
                              <span className={`chip ${r.balance > 0 ? 'chip-amber' : 'chip-stone'}`}>
                                {r.balance > 0 ? `$${r.balance}` : 'Paid'}
                              </span>
                            </button>
                          ))}
                        </>
                      )}
                      {results.repairs.length > 0 && (
                        <>
                          <div className="search-group-lbl">Repairs</div>
                          {results.repairs.map((r) => (
                            <button key={r.id} className="search-hit" onClick={() => goHit('/repairs')}>
                              <div><b>{r.title}</b><span>{r.home}</span></div>
                              <span className="chip chip-stone">{r.label}</span>
                            </button>
                          ))}
                        </>
                      )}
                      {results.documents.length > 0 && (
                        <>
                          <div className="search-group-lbl">Documents</div>
                          {results.documents.map((d) => (
                            <button key={d.id} className="search-hit" onClick={() => goHit('/documents')}>
                              <div><b>{d.name}</b><span>{d.category} · {d.buildingName}</span></div>
                            </button>
                          ))}
                        </>
                      )}
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="popover-anchor">
            <motion.button whileTap={{ scale: 0.92 }} className="icon-btn msg" aria-label="Messages" onClick={() => togglePanel('msg')}>
              <MessageCircle size={19} strokeWidth={1.9} />
              {summary.unreadMessages > 0 && <span className="badge" />}
            </motion.button>
            <AnimatePresence>
              {panel === 'msg' && (
                <motion.div
                  className="popover"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.16 }}
                >
                  <div className="popover-head">
                    <b>Messages</b>
                    <span className="card-sub">{messages.length} threads</span>
                  </div>
                  <div className="popover-list" data-lenis-prevent>
                    {messages.map((m) => (
                      <div key={m.id} className="pop-item">
                        <span className={`pop-dot ${m.unread ? '' : 'read'}`} />
                        <div>
                          <b>{m.from}</b>
                          <span>{m.body}</span>
                          <small>{m.unit} · {m.time}</small>
                        </div>
                      </div>
                    ))}
                  </div>
                  <form className="popover-foot" onSubmit={submitQuickMessage}>
                    <input value={replyText} onChange={(e) => setReplyText(e.target.value)} placeholder="Quick note to residents..." />
                    <button type="submit" className="round-btn" aria-label="Send">
                      <Send size={15} />
                    </button>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="popover-anchor">
            <motion.button whileTap={{ scale: 0.92 }} className="icon-btn" aria-label="Notifications" onClick={() => togglePanel('not')}>
              <Bell size={19} strokeWidth={1.9} />
              {summary.unreadNotifications > 0 && <span className="badge dark" />}
            </motion.button>
            <AnimatePresence>
              {panel === 'not' && (
                <motion.div
                  className="popover"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.16 }}
                >
                  <div className="popover-head">
                    <b>Notifications</b>
                    <button className="link-btn" onClick={markAllNotificationsRead}>Mark all read</button>
                  </div>
                  <div className="popover-list" data-lenis-prevent>
                    {notifications.map((n) => (
                      <button
                        key={n.id}
                        className="pop-item"
                        onClick={() => {
                          markNotificationRead(n.id)
                          setPanel(null)
                          if (n.to) navigate(n.to)
                        }}
                      >
                        <span className={`pop-dot ${n.unread ? '' : 'read'}`} />
                        <div>
                          <b>{n.title}</b>
                          <span>{n.sub}</span>
                          <small>{n.time}</small>
                        </div>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="popover-anchor">
            <button className="avatar" title="Nora Ellis" onClick={() => togglePanel('profile')}>NE</button>
            <AnimatePresence>
              {panel === 'profile' && (
                <motion.div
                  className="popover"
                  style={{ width: 250 }}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.16 }}
                >
                  <div className="popover-head">
                    <div>
                      <b>Nora Ellis</b>
                      <div className="card-sub">Portfolio Manager</div>
                    </div>
                  </div>
                  <div className="popover-list">
                    <button className="pop-item" onClick={() => { setPanel(null); navigate('/reports') }}>
                      <div><b>View monthly reports</b><span>Export CSV summaries</span></div>
                    </button>
                    <button className="pop-item" onClick={() => { resetDemoData(); setPanel(null) }}>
                      <RotateCcw size={15} style={{ marginTop: 2, flexShrink: 0 }} />
                      <div><b>Reset demo data</b><span>Restore initial Roofera state</span></div>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button className="icon-btn menu-btn" aria-label="Menu" onClick={() => setOpen((v) => !v)}>
            {open ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.nav
            className="mobile-nav"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} className={({ isActive }) => (isActive ? 'active' : '')}>
                {n.label}
              </NavLink>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  )
}
