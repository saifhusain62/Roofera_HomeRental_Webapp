// Demo data for the Overview dashboard

export const STATUS = {
  paid: { label: 'Paid', cls: '', dot: '#a9d23f' },
  part: { label: 'Part paid', cls: 's-part', dot: '#f3c04b' },
  blocked: { label: 'Blocked', cls: 's-blocked', dot: '#3f7fb0' },
  due: { label: 'Due', cls: 's-due', dot: '#a9b6ad' },
  overdue: { label: 'Overdue', cls: 's-overdue', dot: '#de5f36' },
  vacant: { label: 'Vacant', cls: 's-vacant', dot: '#ffffff' },
  empty: { label: 'Empty', cls: 's-vacant', dot: '#ffffff' },
}

const row = (floor, list) => list.map(([id, s]) => ({ id: `${floor}${id}`, status: s }))

export const BUILDINGS = [
  {
    id: 'cedar-court',
    name: 'Cedar Court',
    meta: '18 homes, 16 rented',
    pct: 78,
    rentIn: 20700,
    rentDue: 26400,
    stillToPay: 4,
    cols: 3,
    floors: [
      row(6, [['A', 'vacant'], ['B', 'paid'], ['C', 'paid']]),
      row(5, [['A', 'part'], ['B', 'paid'], ['C', 'blocked']]),
      row(4, [['A', 'paid'], ['B', 'paid'], ['C', 'due']]),
      row(3, [['A', 'paid'], ['B', 'overdue'], ['C', 'paid']]),
      row(2, [['A', 'paid'], ['B', 'due'], ['C', 'paid']]),
      row(1, [['A', 'paid'], ['B', 'paid'], ['C', 'paid']]),
    ],
  },
  {
    id: 'harbor-lofts',
    name: 'Harbor Lofts',
    meta: '12 homes, 11 rented',
    pct: 82,
    rentIn: 19800,
    rentDue: 24200,
    stillToPay: 2,
    cols: 4,
    floors: [
      row(3, [['A', 'due'], ['B', 'paid'], ['C', 'paid'], ['D', 'empty']]),
      row(2, [['A', 'paid'], ['B', 'paid'], ['C', 'paid'], ['D', 'paid']]),
      row(1, [['A', 'paid'], ['B', 'due'], ['C', 'paid'], ['D', 'paid']]),
    ],
  },
  {
    id: 'maple-row',
    name: 'Maple Row',
    meta: '6 homes, 6 rented',
    pct: 76,
    rentIn: 12500,
    rentDue: 16500,
    stillToPay: 2,
    cols: 3,
    compact: true,
    floors: [
      [
        { id: '1', status: 'paid' },
        { id: '2', status: 'due' },
        { id: '3', status: 'paid' },
      ],
      [
        { id: '4', status: 'paid' },
        { id: '5', status: 'part' },
        { id: '6', status: 'paid' },
      ],
    ],
  },
  {
    id: 'the-alder',
    name: 'The Alder',
    meta: '12 homes, 11 rented',
    pct: 73,
    rentIn: 14800,
    rentDue: 20350,
    stillToPay: 3,
    cols: 3,
    floors: [
      row(4, [['A', 'paid'], ['B', 'paid'], ['C', 'overdue']]),
      row(3, [['A', 'paid'], ['B', 'paid'], ['C', 'vacant']]),
      row(2, [['A', 'overdue'], ['B', 'paid'], ['C', 'paid']]),
      row(1, [['A', 'due'], ['B', 'paid'], ['C', 'paid']]),
    ],
  },
]

export const money = (n) => '$' + Math.round(n).toLocaleString('en-US')

export const TASKS = [
  { icon: 'dollar', title: '3 households are behind since November', sub: 'Cedar Court 3B, The Alder 2A and 4C', meta: '$9,470' },
  { icon: 'file', title: 'New application for Harbor Lofts 3D', sub: 'Tomas Lindqvist, references checked', meta: 'Review' },
  { icon: 'shield', title: "Bright Spark Electric's insurance ends", sub: 'You asked for the new papers today', meta: 'Tomorrow' },
  { icon: 'key', title: 'Maple Row 2 has not replied', sub: "The Brandt family's lease is ending", meta: '28 days' },
]

// Rent collected, % of the month (Nov 29 → Dec 12)
export const CHART = {
  labels: ['Nov 29', '30', 'Dec 1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'],
  today: 4,
  grace: 6,
  december: [3, 10.5, 46, 68, 78],
  expected: [null, null, null, null, 78, 86.5, 94, 94.4, 94.6, 98, 100, 100, 100, 100],
  november: [2, 7, 40, 61, 74, 84, 91, 91.2, 91.4, 93, 94, 94, 94, 94],
}
export const FLOW = {
  sources: [
    { id: 'cedar-court', name: 'Cedar Court', total: 20700, owners: 17324, fee: 1656, repairs: 1720 },
    { id: 'harbor-lofts', name: 'Harbor Lofts', total: 19800, owners: 16836, fee: 1584, repairs: 1380 },
    { id: 'maple-row', name: 'Maple Row', total: 12500, owners: 11140, fee: 1000, repairs: 360 },
    { id: 'the-alder', name: 'The Alder', total: 14800, owners: 13016, fee: 1184, repairs: 600 },
  ],
  owners: 58316,
  fee: 5424,
  repairs: 4060,
}

export const MONTHS = ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May']
export const LEASES = [
  { name: 'Cedar Court', count: 6, cells: [['4B', 'moving'], ['1A', 'offer'], ['6B', 'renewed'], ['2C', 'none'], ['1B', 'none'], ['3C', 'none']] },
  { name: 'Harbor Lofts', count: 4, cells: [null, ['2A', 'renewed'], ['1C', 'none'], ['3B', 'renewed'], ['2D', 'none'], null] },
  { name: 'Maple Row', count: 3, cells: [['2', 'none'], null, null, ['3', 'offer'], null, ['6', 'none']] },
  { name: 'The Alder', count: 4, cells: [null, null, ['1C', 'offer'], ['4A', 'none'], ['2B', 'renewed'], ['1B', 'none']] },
]

export const REPAIRS = [
  { icon: 'flame', hot: true, title: 'Boiler not heating', sub: 'Reported today at 6:40 AM', home: 'Harbor Lofts 2C', with: 'Northside Heating', stage: 1, label: 'Waiting for your approval' },
  { icon: 'umbrella', title: 'Water damage repair', sub: 'Empty until the walls are dry', home: 'Cedar Court 5C', with: 'Dryhaven Restoration', stage: 3, label: 'Drying the walls' },
  { icon: 'door', title: 'Front door sticking', sub: 'Reported on Monday', home: 'Cedar Court 2A', with: 'Mateo Ruiz, in-house', stage: 3, label: 'Waiting for parts' },
  { icon: 'drops', title: 'Kitchen tap leaking', sub: 'Reported yesterday', home: 'The Alder 1B', with: 'Mateo Ruiz, in-house', stage: 2, label: 'Today at 2 PM' },
  { icon: 'bulb', title: 'Hallway light is out', sub: 'Reported today at 8:15 AM', home: 'Harbor Lofts, hallway', with: 'Nobody yet', stage: 1, label: 'New' },
]

export const EMPTY_HOMES = [
  { id: 'the-alder', title: 'The Alder 3C', sub: 'Priya Shah moves in tomorrow', chip: ['Filled', 'chip-lime'] },
  { id: 'harbor-lofts', title: 'Harbor Lofts 3D', sub: 'Tomas Lindqvist has applied', chip: ['Applied', 'chip-sky'] },
  { id: 'cedar-court', title: 'Cedar Court 6A', sub: 'Ready to show, $1,650 a month', chip: ['Listed', 'chip-stone'] },
]
