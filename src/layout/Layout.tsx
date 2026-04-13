import { Outlet } from 'react-router-dom'
import { ExplorerProvider } from '../context/ExplorerContext'
import TopBar from './TopBar'

export default function Layout() {
  return (
    <ExplorerProvider>
      <div className="min-h-screen">
        <TopBar />
        <main className="px-4 pb-10 pt-4">
          <div className="mx-auto max-w-[1126px]">
            <Outlet />
          </div>
        </main>
      </div>
    </ExplorerProvider>
  )
}

