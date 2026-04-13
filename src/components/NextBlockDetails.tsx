import Card from './Card'

const labelClass =
  'text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--net-label)]'

function SummaryStat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className={labelClass}>{label}</div>
      <div className="mt-2 text-lg font-semibold tabular-nums text-[var(--stat-value)] md:text-xl">
        {value}
      </div>
    </div>
  )
}

export default function NextBlockDetails() {
  const txCount = 0

  return (
    <div className="space-y-4">
      <Card
        title="Next Block"
        titleClassName="!text-[15px] !font-semibold !tracking-tight !text-[var(--text-h)]"
      >
        <section className="space-y-4">
          <div>
            <h3 className="mb-2 text-sm font-semibold tracking-tight text-[var(--text-h)]">
              Summary
            </h3>
            <div className="rounded-2xl border border-[var(--net-panel-border)] bg-[var(--net-panel-bg)] px-4 py-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] md:px-5">
              <div className="grid grid-cols-1 gap-6 text-center sm:grid-cols-3 sm:gap-4">
                <SummaryStat label="Transactions" value="0" />
                <SummaryStat label="Fee rates (sat/vB)" value="—" />
                <SummaryStat label="Total fees" value="0" />
              </div>
            </div>
          </div>

          <div>
            <h3 className="mb-2 text-sm font-semibold tracking-tight text-[var(--text-h)]">
              {txCount} Transactions
            </h3>
            <div className="overflow-x-auto rounded-2xl border border-[var(--latest-wrap-border)] bg-[var(--latest-table-wrap)] p-1">
              <table className="min-w-full text-sm text-[var(--latest-table-text)]">
                <thead>
                  <tr className="bg-[var(--latest-table-head)]">
                    <th className="whitespace-nowrap px-4 py-3 text-left text-[10px] font-semibold uppercase text-[var(--latest-th)]">
                      #
                    </th>
                    <th className="whitespace-nowrap px-4 py-3 text-left text-[10px] font-semibold uppercase text-[var(--latest-th)]">
                      ID
                    </th>
                    <th className="whitespace-nowrap px-4 py-3 text-right text-[10px] font-semibold uppercase text-[var(--latest-th)]">
                      Fee rate (sat/vB)
                    </th>
                    <th className="whitespace-nowrap px-4 py-3 text-right text-[10px] font-semibold uppercase text-[var(--latest-th)]">
                      Fee
                    </th>
                    <th className="whitespace-nowrap px-4 py-3 text-right text-[10px] font-semibold uppercase text-[var(--latest-th)]">
                      Weight (wu)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {/* Empty until mempool data is wired */}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </Card>
    </div>
  )
}
