/** Homepage **Tools** card (grouped categories). */
export const toolCategories = [
  {
    title: 'Analysis',
    items: [
      {
        label: 'Mining Summary',
        description: 'Summary of recent data about miners.',
        href: '/mining-summary',
      },
      {
        label: 'Difficulty History',
        description: 'Details of difficulty changes over time.',
        href: '/difficulty-history',
      },
      {
        label: 'Transaction Stats',
        description:
          'See graphs of total transaction volume and transaction rates.',
        href: '/transaction-stats',
      },
      {
        label: 'Explore Details',
        description:
          'Node diagnostics, RPC performance, caches, and Electrum health.',
        href: '/explore-details',
      },
    ],
  },
] as const

/** TopBar ▸ **Tools** dropdown — dashboards from home “»” links plus Analysis tools from the Tools card. */
export const TOPBAR_TOOLS_LINKS = [
  { label: 'Next block details', to: '/next-block' },
  { label: 'Browse blocks', to: '/blocks' },
  { label: 'Mempool summary', to: '/mempool-summary' },
  { label: 'Mining Summary', to: '/mining-summary' },
  { label: 'Difficulty History', to: '/difficulty-history' },
  { label: 'Transaction Stats', to: '/transaction-stats' },
  { label: 'Explore Details', to: '/explore-details' },
] as const
