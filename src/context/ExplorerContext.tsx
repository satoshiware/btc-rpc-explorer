import { useMemo, useState } from 'react'
import type { NetworkId } from '../mock/types'
import { networks } from '../mock/mockData'
import { ExplorerContext } from './ExplorerContextValue'

export function ExplorerProvider({ children }: { children: React.ReactNode }) {
  const [networkId, setNetworkId] = useState<NetworkId>('mainnet')

  const availableNetworks = useMemo(
    () =>
      (Object.keys(networks) as NetworkId[]).map((id) => ({
        id,
        name: networks[id].name,
      })),
    [],
  )

  return (
    <ExplorerContext.Provider
      value={{ networkId, setNetworkId, availableNetworks }}
    >
      {children}
    </ExplorerContext.Provider>
  )
}

