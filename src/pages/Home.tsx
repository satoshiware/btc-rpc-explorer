import { useMemo } from 'react'
import PredictedBlock from '../components/PredictedBlock'
import LatestBlock from '../components/LatestBlock'
import MempoolSummaryHome from '../components/MempoolSummaryHome'
import Tools from '../components/Tools'
import Summary from '../components/Summary'
import { getSummaryNetwork } from '../mock/mockData'
import { useExplorer } from '../context/useExplorer'

export default function Home() {
  const { networkId } = useExplorer()
  const net = useMemo(() => getSummaryNetwork(networkId), [networkId])

  return (
    <div className="space-y-4 pb-2">
      <Summary net={net} />
      <PredictedBlock net={net} />
      <LatestBlock net={net} />
      <MempoolSummaryHome net={net} />
      <Tools />
    </div>
  )
}
