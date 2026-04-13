import { Link } from 'react-router-dom'
import { toolCategories } from '../constants/toolNav'
import Card, { cardSectionTitleClassName } from './Card'

export default function Tools() {
  return (
    <Card title="Tools" titleClassName={cardSectionTitleClassName}>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {toolCategories.map((category) => (
          <div
            key={category.title}
            className="rounded-2xl border border-[var(--tools-col-border)] bg-[var(--tools-col-bg)] p-4"
          >
            <div className="text-xs font-semibold tracking-widest text-[var(--tools-heading)]">
              {category.title.toUpperCase()}
            </div>
            <div className="mt-4 space-y-4 text-sm text-[var(--tools-body)]">
              {category.items.map((item) => (
                <div key={item.label}>
                  {item.href.startsWith('/') ? (
                    <Link
                      to={item.href}
                      className="text-[var(--link)] hover:underline"
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <a
                      href={item.href}
                      className="text-[var(--link)] hover:underline"
                    >
                      {item.label}
                    </a>
                  )}
                  <div className="mt-1 text-xs text-[var(--tools-desc)]">
                    {item.description}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}
