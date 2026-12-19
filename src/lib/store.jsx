import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'
import { BUILDINGS as BASE_BUILDINGS, LEASES as BASE_LEASES, MONTHS } from './data'

const STORAGE_KEY = 'roofera_state_v1'

const BUILDING_EXTRAS = {
  'cedar-court': {
    address: '412 Cedar Ave, Portland, OR',
    yearBuilt: 2016,
    manager: 'Nora Ellis',
    owner: 'Cedar Ridge Holdings LLC',
    sqftTotal: 16840,
    avgRent: 1650,
    amenities: ['Bike storage', 'Courtyard', 'Smart locks', 'Laundry room'],
    monthlyExpenses: 1720,
    feeRate: 0.08,
  },
  'harbor-lofts': {
    address: '88 Pier Way, Portland, OR',
    yearBuilt: 2019,
    manager: 'Nora Ellis',
    owner: 'Harborfront Partners',
    sqftTotal: 13920,
    avgRent: 2200,
    amenities: ['Roof deck', 'EV charging', 'Package lockers', 'Gym'],
    monthlyExpenses: 1380,
    feeRate: 0.08,
  },
  'maple-row': {
    address: '19–29 Maple St, Portland, OR',
    yearBuilt: 2012,
    manager: 'Nora Ellis',
    owner: 'Ellis Family Trust',
    sqftTotal: 9600,
    avgRent: 2750,
    amenities: ['Private yards', 'Garage', 'Dishwasher', 'Patio'],
    monthlyExpenses: 360,
    feeRate: 0.08,
  },
  'the-alder': {
    address: '205 Alder Blvd, Portland, OR',
    yearBuilt: 2015,
    manager: 'Nora Ellis',
    owner: 'Alder Commons Group',
    sqftTotal: 11280,
    avgRent: 1850,
    amenities: ['Pet wash', 'Storage units', 'Elevator', 'Balconies'],
    monthlyExpenses: 600,
    feeRate: 0.08,
  },
}

const NAMES = [
  'Clara Novak', 'Devon Brooks', 'Sora Takahashi', 'Eli Henderson', 'Maya Patel',
  'Julian Reed', 'Hannah Park', 'Omar Hassan', 'Tessa Gallagher', 'Liam O’Connor',
  'Priya Shah', 'Leo Martins', 'Amara Okafor', 'Noah Kim', 'Elena Gomez',
  'Lucas Bennett', 'Zoe Morales', 'Isaac Wright', 'Mina Cho', 'Caleb Foster',
  'Nadia Salem', 'Gavin Price', 'Aisha Khan', 'Owen Campbell', 'Freya Lind',
  'Mateo Alvarez', 'Ruby Wallace', 'Felix Wagner', 'Sofia Rossi', 'Daniel Cho',
  'Aria Chen', 'Miles Turner', 'Chloe Martin', 'Ethan Shaw', 'Layla Abbas',
  'Brandt Family', 'Grace Nguyen', 'Arthur Cole', 'Iris Meyer', 'Theo Grant',
  'Hazel Cooper', 'Samir Gupta', 'Julia Becker', 'Victor Hugo',
]

function buildSeedState() {
  let nameIdx = 0
  const buildings = BASE_BUILDINGS.map((b) => ({
    ...b,
    ...BUILDING_EXTRAS[b.id],
    floors: b.floors.map((row) =>
      row.map((u) => {
        const isVacant = u.status === 'vacant' || u.status === 'empty'
        const baseRent = BUILDING_EXTRAS[b.id].avgRent
        const floorNum = b.compact ? 1 : parseInt(u.id, 10)
        const rent = Math.round((baseRent + (floorNum - 2) * 45) / 50) * 50
        const beds = b.id === 'maple-row' ? 3 : u.id.endsWith('B') ? 2 : 1
        const baths = beds >= 3 ? 2.5 : beds === 2 ? 2 : 1
        const sqft = beds === 3 ? 1600 : beds === 2 ? 980 : 720
        return {
          ...u,
          buildingId: b.id,
          buildingName: b.name,
          rent,
          beds,
          baths,
          sqft,
          listed: isVacant && b.id !== 'the-alder',
          residentId: isVacant ? null : `${b.id}-${u.id}`,
        }
      })
    ),
  }))

  // Exact rent overrides for a few named overdue/part units to match Overview figures nicely
  const residents = []
  buildings.forEach((b) => {
    b.floors.flat().forEach((u) => {
      if (u.status === 'vacant' || u.status === 'empty') return
      const key = `${b.id}-${u.id}`
      let fullName = NAMES[nameIdx % NAMES.length]
      nameIdx++

      // Preserve exact demo names referenced in Overview
      if (b.id === 'maple-row' && u.id === '2') fullName = 'The Brandt Family'
      if (b.id === 'cedar-court' && u.id === '4B') fullName = 'Leo Martins'

      const email = fullName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '.')
        .replace(/^\.|\.$/g, '') + '@example.com'

      const phone = `(503) 555-${String(1000 + ((nameIdx * 37) % 8999))}`

      let balance = 0
      if (u.status === 'due') balance = u.rent
      if (u.status === 'part') balance = Math.round(u.rent * 0.45)
      if (u.status === 'blocked') balance = u.rent
      if (u.status === 'overdue') balance = u.rent * 2

      // Ensure realistic lease dates
      const leaseEnd =
        b.id === 'cedar-court' && u.id === '4B'
          ? '2026-12-31'
          : b.id === 'maple-row' && u.id === '2'
          ? '2026-12-31'
          : `2027-0${(nameIdx % 8) + 1}-${String(15 + (nameIdx % 14)).padStart(2, '0')}`

      residents.push({
        id: key,
        name: fullName,
        email,
        phone,
        buildingId: b.id,
        buildingName: b.name,
        unitId: u.id,
        rent: u.rent,
        balance,
        status: u.status,
        leaseStart: '2026-01-01',
        leaseEnd,
        autopay: u.status === 'paid' && nameIdx % 2 === 0,
        lastReminded: null,
        notes: u.status === 'overdue' ? 'November + December balance outstanding' : u.status === 'blocked' ? 'Holding payment pending repair resolution' : '',
      })
    })
  })

  // Seed leases from LEASES matrix
  const leases = []
  BASE_LEASES.forEach((row) => {
    const bld = buildings.find((b) => b.name === row.name)
    row.cells.forEach((cell, monthIdx) => {
      if (!cell) return
      const [unitId, status] = cell
      const res = residents.find((r) => r.buildingId === bld.id && r.unitId === unitId)
      leases.push({
        id: `lease-${bld.id}-${unitId}`,
        buildingId: bld.id,
        buildingName: bld.name,
        unitId,
        residentName: res ? res.name : `Resident ${unitId}`,
        residentId: res ? res.id : null,
        month: MONTHS[monthIdx],
        monthIdx,
        rent: res ? res.rent : bld.avgRent,
        proposedRent: Math.round(((res ? res.rent : bld.avgRent) * 1.03) / 25) * 25,
        status, // 'renewed' | 'offer' | 'none' | 'moving'
        endDate: `202${monthIdx === 0 ? 6 : 7}-${String(monthIdx === 0 ? 12 : monthIdx).padStart(2, '0')}-31`,
      })
    })
  })

  const payments = [
    { id: 'pay-1', date: '2026-12-03', buildingId: 'cedar-court', buildingName: 'Cedar Court', unitId: '1A', residentName: 'Clara Novak', amount: 1600, method: 'ACH', status: 'paid' },
    { id: 'pay-2', date: '2026-12-03', buildingId: 'harbor-lofts', buildingName: 'Harbor Lofts', unitId: '2B', residentName: 'Sora Takahashi', amount: 2200, method: 'ACH', status: 'paid' },
    { id: 'pay-3', date: '2026-12-02', buildingId: 'maple-row', buildingName: 'Maple Row', unitId: '1', residentName: 'Julian Reed', amount: 2700, method: 'Card', status: 'paid' },
    { id: 'pay-4', date: '2026-12-02', buildingId: 'the-alder', buildingName: 'The Alder', unitId: '2B', residentName: 'Hannah Park', amount: 1850, method: 'ACH', status: 'paid' },
    { id: 'pay-5', date: '2026-12-01', buildingId: 'cedar-court', buildingName: 'Cedar Court', unitId: '5A', residentName: 'Maya Patel', amount: 1000, method: 'Transfer', status: 'part' },
    { id: 'pay-6', date: '2026-12-01', buildingId: 'maple-row', buildingName: 'Maple Row', unitId: '5', residentName: 'Tessa Gallagher', amount: 1500, method: 'Check', status: 'part' },
    { id: 'pay-7', date: '2026-12-01', buildingId: 'harbor-lofts', buildingName: 'Harbor Lofts', unitId: '1C', residentName: 'Eli Henderson', amount: 2150, method: 'ACH', status: 'paid' },
    { id: 'pay-8', date: '2026-11-30', buildingId: 'the-alder', buildingName: 'The Alder', unitId: '4A', residentName: 'Omar Hassan', amount: 1950, method: 'ACH', status: 'paid' },
    { id: 'pay-9', date: '2026-11-29', buildingId: 'cedar-court', buildingName: 'Cedar Court', unitId: '6B', residentName: 'Liam O’Connor', amount: 1850, method: 'ACH', status: 'paid' },
  ]

  const repairs = [
    { id: 'rep-1', icon: 'flame', hot: true, title: 'Boiler not heating', sub: 'Reported today at 6:40 AM', buildingId: 'harbor-lofts', home: 'Harbor Lofts 2C', with: 'Northside Heating', stage: 1, label: 'Waiting for your approval', cost: 480, approved: false, category: 'HVAC', createdAt: '2026-12-03', notes: 'No heat since early morning. Quote exceeds $400 auto-approval limit.' },
    { id: 'rep-2', icon: 'umbrella', hot: false, title: 'Water damage repair', sub: 'Empty until the walls are dry', buildingId: 'cedar-court', home: 'Cedar Court 5C', with: 'Dryhaven Restoration', stage: 3, label: 'Drying the walls', cost: 1240, approved: true, category: 'Plumbing', createdAt: '2026-11-28', notes: 'Dehumidifiers running; final paint scheduled next week.' },
    { id: 'rep-3', icon: 'door', hot: false, title: 'Front door sticking', sub: 'Reported on Monday', buildingId: 'cedar-court', home: 'Cedar Court 2A', with: 'Mateo Ruiz, in-house', stage: 3, label: 'Waiting for parts', cost: 140, approved: true, category: 'Carpentry', createdAt: '2026-11-30', notes: 'Replacement weatherstripping on order.' },
    { id: 'rep-4', icon: 'drops', hot: false, title: 'Kitchen tap leaking', sub: 'Reported yesterday', buildingId: 'the-alder', home: 'The Alder 1B', with: 'Mateo Ruiz, in-house', stage: 2, label: 'Today at 2 PM', cost: 95, approved: true, category: 'Plumbing', createdAt: '2026-12-02', notes: 'Cartridge replacement kit ready.' },
    { id: 'rep-5', icon: 'bulb', hot: false, title: 'Hallway light is out', sub: 'Reported today at 8:15 AM', buildingId: 'harbor-lofts', home: 'Harbor Lofts, hallway', with: 'Nobody yet', stage: 1, label: 'New', cost: 65, approved: true, category: 'Electrical', createdAt: '2026-12-03', notes: 'Second floor stairwell fixture flickering then out.' },
  ]

  const applicants = [
    { id: 'app-1', name: 'Tomas Lindqvist', email: 'tomas.l@example.com', phone: '(503) 555-3941', buildingId: 'harbor-lofts', buildingName: 'Harbor Lofts', unitId: '3D', rent: 2250, income: 92000, creditScore: 762, moveIn: '2026-12-15', stage: 'Applied', referencesChecked: true, notes: 'References checked, strong employment history.' },
    { id: 'app-2', name: 'Nadia Benali', email: 'nadia.b@example.com', phone: '(503) 555-8812', buildingId: 'cedar-court', buildingName: 'Cedar Court', unitId: '6A', rent: 1650, income: 71000, creditScore: 734, moveIn: '2027-01-01', stage: 'Touring', referencesChecked: false, notes: 'Requested Saturday morning showing.' },
    { id: 'app-3', name: 'Priya Shah', email: 'priya.shah@example.com', phone: '(503) 555-6420', buildingId: 'the-alder', buildingName: 'The Alder', unitId: '3C', rent: 1900, income: 88000, creditScore: 785, moveIn: '2026-12-04', stage: 'Approved', referencesChecked: true, notes: 'Deposit paid. Moving in tomorrow.' },
    { id: 'app-4', name: 'Marcus Reed', email: 'marcus.r@example.com', phone: '(503) 555-2049', buildingId: 'cedar-court', buildingName: 'Cedar Court', unitId: '4B', rent: 1700, income: 68000, creditScore: 701, moveIn: '2027-01-10', stage: 'Applied', referencesChecked: false, notes: 'Early interest for upcoming turnover.' },
  ]

  const documents = [
    { id: 'doc-1', name: 'Harbor Lofts — Master Lease Template 2027.pdf', category: 'Leases', buildingName: 'Harbor Lofts', uploadedAt: '2026-11-18', size: '420 KB', status: 'Active', uploader: 'Nora Ellis', summary: 'Standard 12-month residential lease template updated with EV charging addendum.' },
    { id: 'doc-2', name: 'Bright Spark Electric — Liability Insurance.pdf', category: 'Insurance', buildingName: 'All buildings', uploadedAt: '2025-12-04', size: '1.1 MB', status: 'Expiring', uploader: 'Bright Spark Electric', summary: 'Certificate expires tomorrow (Dec 4). Renewal requested today.' },
    { id: 'doc-3', name: 'Northside Heating — Boiler Quote #4821.pdf', category: 'Invoices', buildingName: 'Harbor Lofts', uploadedAt: '2026-12-03', size: '215 KB', status: 'Pending', uploader: 'Northside Heating', summary: 'Emergency boiler igniter & valve replacement for unit 2C. Total: $480.' },
    { id: 'doc-4', name: 'Cedar Court — Annual Fire Inspection.pdf', category: 'Compliance', buildingName: 'Cedar Court', uploadedAt: '2026-10-14', size: '2.4 MB', status: 'Active', uploader: 'City Fire Dept', summary: 'Passed all sprinkler, alarm, and egress checks for 2026.' },
    { id: 'doc-5', name: 'Maple Row 2 — Renewal Offer (Brandt).pdf', category: 'Leases', buildingName: 'Maple Row', uploadedAt: '2026-11-05', size: '310 KB', status: 'Sent', uploader: 'Nora Ellis', summary: '12-month renewal at $2,825/mo. Awaiting signature.' },
    { id: 'doc-6', name: 'Dryhaven Restoration — Invoice #1094.pdf', category: 'Invoices', buildingName: 'Cedar Court', uploadedAt: '2026-11-29', size: '185 KB', status: 'Paid', uploader: 'Dryhaven Restoration', summary: 'Water mitigation and wall drying equipment for Cedar Court 5C ($1,240).' },
    { id: 'doc-7', name: 'The Alder — Owner Statement Nov 2026.pdf', category: 'Financial', buildingName: 'The Alder', uploadedAt: '2026-12-01', size: '540 KB', status: 'Active', uploader: 'Roofera Auto', summary: 'Monthly disbursement summary for Alder Commons Group.' },
  ]

  const messages = [
    { id: 'msg-1', from: 'Tomas Lindqvist', unit: 'Harbor Lofts 3D', time: '9:12 AM', unread: true, body: 'Hi Nora, I uploaded my last two pay stubs for the 3D application. Let me know if you need anything else!' },
    { id: 'msg-2', from: 'Northside Heating', unit: 'Harbor Lofts 2C', time: '7:05 AM', unread: true, body: 'Technician is on standby and can be there by 11 AM once the $480 quote is approved.' },
    { id: 'msg-3', from: 'The Brandt Family', unit: 'Maple Row 2', time: 'Yesterday', unread: false, body: 'Thanks for sending the renewal terms — we’ll talk it over this weekend and reply Monday.' },
    { id: 'msg-4', from: 'Priya Shah', unit: 'The Alder 3C', time: 'Yesterday', unread: false, body: 'Excited to pick up the keys tomorrow at 10 AM!' },
  ]

  const notifications = [
    { id: 'not-1', title: 'Boiler repair needs approval', sub: 'Harbor Lofts 2C · $480 quote from Northside Heating', time: '2h ago', unread: true, to: '/repairs' },
    { id: 'not-2', title: 'New application received', sub: 'Tomas Lindqvist applied for Harbor Lofts 3D', time: '3h ago', unread: true, to: '/leasing' },
    { id: 'not-3', title: 'Vendor insurance expiring', sub: 'Bright Spark Electric expires tomorrow', time: '5h ago', unread: true, to: '/documents' },
    { id: 'not-4', title: 'Payment received', sub: 'Harbor Lofts 2B paid $2,200 via ACH', time: 'Yesterday', unread: false, to: '/money' },
  ]

  const vendors = [
    { id: 'ven-1', name: 'Northside Heating', specialty: 'HVAC', rating: 4.9, phone: '(503) 555-7710', insuranceStatus: 'Valid' },
    { id: 'ven-2', name: 'Dryhaven Restoration', specialty: 'Water & Mold', rating: 4.8, phone: '(503) 555-4432', insuranceStatus: 'Valid' },
    { id: 'ven-3', name: 'Bright Spark Electric', specialty: 'Electrical', rating: 4.6, phone: '(503) 555-9201', insuranceStatus: 'Expiring tomorrow' },
    { id: 'ven-4', name: 'Mateo Ruiz, in-house', specialty: 'General Maintenance', rating: 5.0, phone: '(503) 555-1104', insuranceStatus: 'In-house' },
  ]

  return {
    buildings,
    residents,
    leases,
    payments,
    repairs,
    applicants,
    documents,
    messages,
    notifications,
    vendors,
    remindersSentCount: 0,
  }
}

const StoreContext = createContext(null)

export function StoreProvider({ children }) {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (parsed && Array.isArray(parsed.buildings) && Array.isArray(parsed.repairs)) {
          return parsed
        }
      }
    } catch {
      // fall back to seed
    }
    return buildSeedState()
  })

  const [toasts, setToasts] = useState([])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // ignore quota errors
    }
  }, [state])

  const toast = useCallback((message, tone = 'dark') => {
    const id = Date.now() + Math.random()
    setToasts((prev) => [...prev, { id, message, tone }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 3200)
  }, [])

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const recordPayment = useCallback(({ buildingId, unitId, amount, method = 'ACH', note = '' }) => {
    const num = Number(amount)
    if (!num || num <= 0) return false
    setState((prev) => {
      const bld = prev.buildings.find((b) => b.id === buildingId)
      if (!bld) return prev
      const res = prev.residents.find((r) => r.buildingId === buildingId && r.unitId === unitId)
      const newBalance = Math.max(0, (res ? res.balance : num) - num)
      const newStatus = newBalance === 0 ? 'paid' : 'part'

      const buildings = prev.buildings.map((b) => {
        if (b.id !== buildingId) return b
        const rentIn = Math.min(b.rentDue, b.rentIn + num)
        const floors = b.floors.map((row) =>
          row.map((u) => (u.id === unitId ? { ...u, status: newStatus } : u))
        )
        const allUnits = floors.flat()
        const stillToPay = allUnits.filter((u) => ['due', 'part', 'overdue', 'blocked'].includes(u.status)).length
        const pct = Math.min(100, Math.round((rentIn / b.rentDue) * 100))
        return { ...b, rentIn, floors, stillToPay, pct }
      })

      const residents = prev.residents.map((r) =>
        r.buildingId === buildingId && r.unitId === unitId
          ? { ...r, balance: newBalance, status: newStatus }
          : r
      )

      const payment = {
        id: 'pay-' + Date.now(),
        date: new Date().toISOString().slice(0, 10),
        buildingId,
        buildingName: bld.name,
        unitId,
        residentName: res ? res.name : `Unit ${unitId}`,
        amount: num,
        method,
        status: newStatus,
        note,
      }

      const notifications = [
        {
          id: 'not-' + Date.now(),
          title: 'Payment recorded',
          sub: `${bld.name} ${unitId} paid $${num.toLocaleString('en-US')} via ${method}`,
          time: 'Just now',
          unread: true,
          to: '/money',
        },
        ...prev.notifications,
      ]

      return { ...prev, buildings, residents, payments: [payment, ...prev.payments], notifications }
    })
    toast(`Payment of $${Number(amount).toLocaleString('en-US')} recorded`, 'lime')
    return true
  }, [toast])

  const remindAll = useCallback(() => {
    setState((prev) => {
      const dueCount = prev.residents.filter((r) => r.balance > 0).length
      const stamp = new Date().toISOString()
      return {
        ...prev,
        remindersSentCount: prev.remindersSentCount + dueCount,
        residents: prev.residents.map((r) => (r.balance > 0 ? { ...r, lastReminded: stamp } : r)),
        notifications: [
          {
            id: 'not-' + Date.now(),
            title: `Sent ${dueCount} payment reminders`,
            sub: 'Email and SMS reminders queued for outstanding balances',
            time: 'Just now',
            unread: true,
            to: '/residents',
          },
          ...prev.notifications,
        ],
      }
    })
    toast('Payment reminders sent to all households with a balance', 'lime')
  }, [toast])

  const remindResident = useCallback((residentId) => {
    let targetName = 'Resident'
    setState((prev) => {
      const r = prev.residents.find((x) => x.id === residentId)
      if (r) targetName = r.name
      return {
        ...prev,
        residents: prev.residents.map((x) =>
          x.id === residentId ? { ...x, lastReminded: new Date().toISOString() } : x
        ),
      }
    })
    toast(`Reminder sent to ${targetName}`)
  }, [toast])

  const approveRepair = useCallback((repairId) => {
    setState((prev) => {
      const target = prev.repairs.find((r) => r.id === repairId)
      const repairs = prev.repairs.map((r) =>
        r.id === repairId
          ? { ...r, approved: true, stage: Math.max(2, r.stage), label: 'Approved · Scheduled today', hot: false }
          : r
      )
      const notifications = target
        ? [
            {
              id: 'not-' + Date.now(),
              title: 'Repair quote approved',
              sub: `${target.title} (${target.home}) · $${target.cost}`,
              time: 'Just now',
              unread: true,
              to: '/repairs',
            },
            ...prev.notifications,
          ]
        : prev.notifications
      return { ...prev, repairs, notifications }
    })
    toast('Repair approved and vendor notified', 'lime')
  }, [toast])

  const createRepair = useCallback(({ title, buildingId, unit, vendor, cost, category, hot, notes }) => {
    const iconMap = { HVAC: 'flame', Plumbing: 'drops', Electrical: 'bulb', Carpentry: 'door', Water: 'umbrella' }
    setState((prev) => {
      const bld = prev.buildings.find((b) => b.id === buildingId)
      const home = unit ? `${bld?.name ?? ''} ${unit}` : bld?.name ?? 'Building'
      const newRepair = {
        id: 'rep-' + Date.now(),
        icon: iconMap[category] || 'door',
        hot: Boolean(hot),
        title,
        sub: 'Reported just now',
        buildingId,
        home,
        with: vendor || 'Nobody yet',
        stage: 1,
        label: Number(cost) > 400 ? 'Waiting for your approval' : 'New',
        cost: Number(cost) || 0,
        approved: Number(cost) <= 400,
        category: category || 'General',
        createdAt: new Date().toISOString().slice(0, 10),
        notes: notes || '',
      }
      return { ...prev, repairs: [newRepair, ...prev.repairs] }
    })
    toast('New repair work order created', 'lime')
  }, [toast])

  const updateRepairStage = useCallback((repairId, stage) => {
    const labels = { 1: 'New', 2: 'Scheduled', 3: 'In progress', 4: 'Completed' }
    setState((prev) => ({
      ...prev,
      repairs: prev.repairs.map((r) =>
        r.id === repairId
          ? { ...r, stage, label: labels[stage] || 'Updated', hot: stage === 4 ? false : r.hot, approved: stage >= 2 ? true : r.approved }
          : r
      ),
    }))
    toast(`Repair moved to ${labels[stage] || 'next stage'}`)
  }, [toast])

  const deleteRepair = useCallback((repairId) => {
    setState((prev) => ({ ...prev, repairs: prev.repairs.filter((r) => r.id !== repairId) }))
    toast('Repair removed')
  }, [toast])

  const reviewApplicant = useCallback((applicantId, stage) => {
    setState((prev) => {
      const app = prev.applicants.find((a) => a.id === applicantId)
      const applicants = prev.applicants.map((a) =>
        a.id === applicantId ? { ...a, stage, referencesChecked: stage === 'Approved' ? true : a.referencesChecked } : a
      )
      let buildings = prev.buildings
      if (stage === 'Approved' && app) {
        buildings = prev.buildings.map((b) => {
          if (b.id !== app.buildingId) return b
          return {
            ...b,
            floors: b.floors.map((row) =>
              row.map((u) => (u.id === app.unitId ? { ...u, status: 'paid', listed: false } : u))
            ),
          }
        })
      }
      return { ...prev, applicants, buildings }
    })
    toast(`Applicant marked as ${stage}`, stage === 'Approved' ? 'lime' : 'dark')
  }, [toast])

  const addApplicant = useCallback((data) => {
    setState((prev) => {
      const bld = prev.buildings.find((b) => b.id === data.buildingId)
      const next = {
        id: 'app-' + Date.now(),
        name: data.name,
        email: data.email || `${data.name.toLowerCase().replace(/\s+/g, '.')}@example.com`,
        phone: data.phone || '(503) 555-0199',
        buildingId: data.buildingId,
        buildingName: bld?.name || 'Cedar Court',
        unitId: data.unitId,
        rent: Number(data.rent) || bld?.avgRent || 1800,
        income: Number(data.income) || 75000,
        creditScore: Number(data.creditScore) || 720,
        moveIn: data.moveIn || '2027-01-01',
        stage: 'Applied',
        referencesChecked: false,
        notes: data.notes || 'Added manually from Leasing desk.',
      }
      return { ...prev, applicants: [next, ...prev.applicants] }
    })
    toast('New applicant added', 'lime')
  }, [toast])

  const updateLeaseStatus = useCallback((leaseId, status) => {
    setState((prev) => ({
      ...prev,
      leases: prev.leases.map((l) => (l.id === leaseId ? { ...l, status } : l)),
    }))
    const text = { offer: 'Renewal offer sent', renewed: 'Lease marked as renewed', moving: 'Marked as moving out', none: 'Reset to no reply' }
    toast(text[status] || 'Lease updated', status === 'renewed' || status === 'offer' ? 'lime' : 'dark')
  }, [toast])

  const sendAllLeaseOffers = useCallback(() => {
    setState((prev) => ({
      ...prev,
      leases: prev.leases.map((l) => (l.status === 'none' ? { ...l, status: 'offer' } : l)),
    }))
    toast('Renewal offers sent to all pending leases', 'lime')
  }, [toast])

  const toggleUnitListed = useCallback((buildingId, unitId) => {
    setState((prev) => ({
      ...prev,
      buildings: prev.buildings.map((b) =>
        b.id !== buildingId
          ? b
          : {
              ...b,
              floors: b.floors.map((row) =>
                row.map((u) => (u.id === unitId ? { ...u, listed: !u.listed } : u))
              ),
            }
      ),
    }))
    toast('Unit listing status updated', 'lime')
  }, [toast])

  const addDocument = useCallback((doc) => {
    setState((prev) => ({
      ...prev,
      documents: [
        {
          id: 'doc-' + Date.now(),
          name: doc.name,
          category: doc.category || 'Leases',
          buildingName: doc.buildingName || 'All buildings',
          uploadedAt: new Date().toISOString().slice(0, 10),
          size: doc.size || '248 KB',
          status: 'Active',
          uploader: 'Nora Ellis',
          summary: doc.summary || 'Uploaded via Roofera Documents vault.',
        },
        ...prev.documents,
      ],
    }))
    toast('Document added to vault', 'lime')
  }, [toast])

  const deleteDocument = useCallback((docId) => {
    setState((prev) => ({ ...prev, documents: prev.documents.filter((d) => d.id !== docId) }))
    toast('Document removed')
  }, [toast])

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, unread: false })),
    }))
    toast('All notifications marked read')
  }, [toast])

  const markNotificationRead = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, unread: false } : n)),
    }))
  }, [])

  const sendMessage = useCallback(({ to, unit, body }) => {
    setState((prev) => ({
      ...prev,
      messages: [
        {
          id: 'msg-' + Date.now(),
          from: `You → ${to}`,
          unit: unit || 'Portfolio',
          time: 'Just now',
          unread: false,
          body,
        },
        ...prev.messages,
      ],
    }))
    toast(`Message sent to ${to}`, 'lime')
  }, [toast])

  const markMessagesRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      messages: prev.messages.map((m) => ({ ...m, unread: false })),
    }))
  }, [])

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    setState(buildSeedState())
    toast('Demo data reset to defaults')
  }, [toast])

  const summary = useMemo(() => {
    const rentIn = state.buildings.reduce((s, b) => s + b.rentIn, 0)
    const rentDue = state.buildings.reduce((s, b) => s + b.rentDue, 0)
    const pct = rentDue ? Math.round((rentIn / rentDue) * 100) : 0
    const outstanding = Math.max(0, rentDue - rentIn)
    const stillToPay = state.buildings.reduce((s, b) => s + b.stillToPay, 0)
    const totalUnits = state.buildings.reduce((s, b) => s + b.floors.flat().length, 0)
    const vacantUnits = state.buildings.reduce(
      (s, b) => s + b.floors.flat().filter((u) => u.status === 'vacant' || u.status === 'empty').length,
      0
    )
    const openRepairs = state.repairs.filter((r) => r.stage < 4)
    const urgentRepairs = openRepairs.filter((r) => r.hot).length
    const repairSpend = state.repairs.reduce((s, r) => s + (Number(r.cost) || 0), 0)
    const managementFees = Math.round(rentIn * 0.08)
    const ownerPayout = Math.max(0, rentIn - managementFees - state.buildings.reduce((s, b) => s + b.monthlyExpenses, 0))
    const unreadNotifications = state.notifications.filter((n) => n.unread).length
    const unreadMessages = state.messages.filter((m) => m.unread).length

    return {
      rentIn,
      rentDue,
      pct,
      outstanding,
      stillToPay,
      totalUnits,
      vacantUnits,
      occupiedUnits: totalUnits - vacantUnits,
      occupancyPct: Math.round(((totalUnits - vacantUnits) / totalUnits) * 100),
      openRepairsCount: openRepairs.length,
      urgentRepairs,
      repairSpend,
      managementFees,
      ownerPayout,
      unreadNotifications,
      unreadMessages,
    }
  }, [state])

  const value = {
    ...state,
    summary,
    toasts,
    toast,
    dismissToast,
    recordPayment,
    remindAll,
    remindResident,
    approveRepair,
    createRepair,
    updateRepairStage,
    deleteRepair,
    reviewApplicant,
    addApplicant,
    updateLeaseStatus,
    sendAllLeaseOffers,
    toggleUnitListed,
    addDocument,
    deleteDocument,
    markAllNotificationsRead,
    markNotificationRead,
    sendMessage,
    markMessagesRead,
    resetDemoData,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}
