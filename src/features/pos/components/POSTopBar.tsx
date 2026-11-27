import { PosIcon } from './PosIcon'

interface StatusPillProps {
  icon: 'activity' | 'printer' | 'wifi'
  label: string
  value: string
  connected?: boolean
}

function StatusPill({ icon, label, value, connected = true }: StatusPillProps) {
  return (
    <div className={`topbar-status${connected ? ' is-connected' : ''}`} title={`${label}: ${value}`}>
      <PosIcon name={icon} size={14} />
      <span className="status-copy">
        <small>{label}</small>
        <strong>{value}</strong>
      </span>
      <span className="status-dot" />
    </div>
  )
}

export function POSTopBar() {
  return (
    <header className="pos-topbar">
      <div className="topbar-brand">
        <span className="topbar-brand-mark">
          <PosIcon name="brand" size={20} />
        </span>
        <div>
          <h1>LankaServe</h1>
          <span>RMS · POS TERMINAL</span>
        </div>
      </div>

      <div className="topbar-context">
        <span className="topbar-chip">TERM-01</span>
        <span className="topbar-branch">Colombo Fort Branch</span>
      </div>

      <div className="topbar-statuses">
        <StatusPill icon="activity" label="System" value="Live" />
        <StatusPill icon="printer" label="Printer" value="Ready" />
        <StatusPill icon="wifi" label="KDS" value="Connected" />
      </div>

      <div className="topbar-actions">
        <div className="topbar-user" title="Current cashier">
          <span className="user-avatar">KP</span>
          <span className="user-copy">
            <strong>Kavindi Perera</strong>
            <small>Cashier</small>
          </span>
        </div>
        <button type="button" className="icon-button" title="Notifications" aria-label="Notifications">
          <PosIcon name="bell" size={17} />
          <span className="notification-dot" />
        </button>
        <button type="button" className="icon-button" title="Settings" aria-label="Settings">
          <PosIcon name="settings" size={17} />
        </button>
        <button type="button" className="icon-button profile-button" title="User profile" aria-label="User profile">
          <PosIcon name="user" size={17} />
        </button>
      </div>
    </header>
  )
}
