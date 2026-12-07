import { notFound } from 'next/navigation'
import { isRoadEnabled } from '@/lib/road/flag'
import RoadView from './RoadView'

export default function RoadPage() {
  if (!isRoadEnabled()) notFound()
  return <RoadView />
}
