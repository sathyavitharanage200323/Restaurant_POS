import { PosIcon, type PosIconName } from './PosIcon'

const NAV_ITEMS: Array<{ key: string; label: string; icon: PosIconName }> = [
  { key: 'pos', label: 'POS', icon: 'pos' },
  { key: 'tables', label: 'Tables', icon: 'tables' },
  { key: 'tickets', label: 'Tickets', icon: 'tickets' },
  { key: 'drawer', label: 'Drawer', icon: 'drawer' },
  { key: 'reports', label: 'Reports', icon: 'reports' },
  { key: 'settings', label: 'Settings', icon: 'settings' },
]

interface POSSidebarProps {
  active: string
  onChange: (key: string) => void
}

export function POSSidebar({ active, onChange }: POSSidebarProps) {
  return (
    <aside className="pos-sidebar">
      <div className="sidebar-brand" title="LankaServe RMS">
        <PosIcon name="brand" size={24} />
      </div>

      <nav className="sidebar-nav" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.key}
            type="button"
            className={`sidebar-nav-item${active === item.key ? ' is-active' : ''}`}
            onClick={() => onChange(item.key)}
            aria-current={active === item.key ? 'page' : undefined}
            title={item.label}
          >
            <PosIcon name={item.icon} size={20} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-footer" title="Station 01">
        <span>01</span>
      </div>
    </aside>
  )
}
