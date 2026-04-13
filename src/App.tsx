import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Layout from './layout/Layout'
import Home from './pages/Home'
import TxPage from './pages/TxPage'
import BlockPage from './pages/BlockPage'
import AddressPage from './pages/AddressPage'
import ApiPage from './pages/ApiPage'
import NotFound from './pages/NotFound'
import NextBlockDetailsPage from './pages/NextBlockDetailsPage'
import MempoolSummaryPage from './pages/MempoolSummaryPage'
import MiningSummaryPage from './pages/MiningSummaryPage'
import DifficultyHistoryPage from './pages/DifficultyHistoryPage'
import TransactionStatsPage from './pages/TransactionStatsPage'
import ExploreDetailsPage from './pages/ExploreDetailsPage'
import BlocksPage from './pages/BlocksPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="blocks" element={<BlocksPage />} />
          <Route path="tx/:txid" element={<TxPage />} />
          <Route path="block/h/:height" element={<BlockPage />} />
          <Route path="block/:hash" element={<BlockPage />} />
          <Route path="address/:address" element={<AddressPage />} />
          <Route path="api" element={<ApiPage />} />
          <Route path="next-block" element={<NextBlockDetailsPage />} />
          <Route path="mempool-summary" element={<MempoolSummaryPage />} />
          <Route path="mining-summary" element={<MiningSummaryPage />} />
          <Route path="difficulty-history" element={<DifficultyHistoryPage />} />
          <Route path="transaction-stats" element={<TransactionStatsPage />} />
          <Route path="explore-details" element={<ExploreDetailsPage />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        {/* Convenience: always land on `/` for any unknown root. */}
        <Route path="/home" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
