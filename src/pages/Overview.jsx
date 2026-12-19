import { useEffect } from 'react'
import Hero from '../sections/Hero'
import NeedsToday from '../sections/NeedsToday'
import RentChart from '../sections/RentChart'
import RentFlow from '../sections/RentFlow'
import LeasesEnding from '../sections/LeasesEnding'
import Repairs from '../sections/Repairs'
import EmptyHomes from '../sections/EmptyHomes'

export default function Overview() {
  useEffect(() => {
    document.title = 'Overview · Roofera'
  }, [])
  return (
    <div className="page">
      <Hero />
      <div className="grid row-a">
        <NeedsToday />
        <RentChart />
      </div>
      <div className="grid row-b">
        <RentFlow />
        <LeasesEnding />
      </div>
      <div className="grid row-c">
        <Repairs />
        <EmptyHomes />
      </div>
    </div>
  )
}
