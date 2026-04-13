import { createContext } from 'react'
import type { NetworkId } from '../mock/types'

export type ExplorerContextValue = {
  networkId: NetworkId
  setNetworkId: (id: NetworkId) => void
  availableNetworks: Array<{ id: NetworkId; name: string }>
}

export const ExplorerContext = createContext<ExplorerContextValue | undefined>(
  undefined,
)

