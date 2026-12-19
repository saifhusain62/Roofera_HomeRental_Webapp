import { memo } from 'react'
import { CedarArt, CEDAR } from './CedarCourt'
import { HarborArt, HARBOR } from './HarborLofts'
import { MapleArt, MAPLE } from './MapleRow'
import { AlderArt, ALDER } from './TheAlder'

export const GEOMETRY = {
  'cedar-court': CEDAR,
  'harbor-lofts': HARBOR,
  'maple-row': MAPLE,
  'the-alder': ALDER,
}

const ART = {
  'cedar-court': CedarArt,
  'harbor-lofts': HarborArt,
  'maple-row': MapleArt,
  'the-alder': AlderArt,
}

// Renders one building as a standalone SVG
export const Building = memo(function Building({ id, hover, detail = 'high', units, className = 'building', title }) {
  const Art = ART[id]
  const vb = GEOMETRY[id].viewBox
  return (
    <svg className={className} viewBox={vb.join(' ')} preserveAspectRatio="xMidYMid meet" role="img" aria-label={title || id}>
      <Art hover={hover} detail={detail} units={units} />
    </svg>
  )
})
