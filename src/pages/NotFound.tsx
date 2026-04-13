import BackToHomeRow from '../components/BackToHomeRow'
import Card from '../components/Card'

export default function NotFound() {
  return (
    <div className="space-y-4">
      <BackToHomeRow />
      <Card title="Not Found" right={<span className="text-xs text-[var(--muted)]">Mock explorer</span>}>
        <div className="text-sm text-[rgba(226,232,240,0.78)]">
          The requested object doesn&apos;t exist in the mock dataset.
        </div>
      </Card>
    </div>
  )
}

