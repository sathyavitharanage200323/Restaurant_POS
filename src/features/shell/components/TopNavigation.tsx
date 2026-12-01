import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { AppIcon } from '../../../components/common/AppIcon'
import { ThemeToggle } from '../../../components/common/ThemeToggle'
import type { AuthIdentity } from '../../../types/electron-api'
import { settingString } from '../hooks/useAppSettings'
import { SEARCH_ITEMS } from '../navigation'

interface TopNavigationProps {
  collapsed: boolean
  onToggleSidebar: () => void
  mobileNavOpen: boolean
  onToggleMobileNav: () => void
  identity: AuthIdentity | null
  settings: Record<string, unknown>
  multiBranchEnabled: boolean
  onLogout: () => void
  onSignIn: () => void
}

type OpenPanel = 'branch' | 'notifications' | 'profile' | 'search' | null

const BRANCHES = ['Main Branch', 'Colombo Fort Branch', 'Kandy Branch']

const NOTIFICATIONS = [
  { title: 'Low stock: Chicken', detail: '2.4 kg remaining · demo alert', time: '2m ago' },
  { title: 'New order LS-1042', detail: 'Dine-In · Rs. 4,680.00', time: '6m ago' },
  { title: 'KDS gateway connected', detail: 'All kitchen terminals responding', time: '18m ago' },
]

function roleLabel(identity: AuthIdentity | null): string {
  if (!identity) return 'Demo session'
  const role = identity.roles[0] ?? 'staff'
  return role
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (character) => character.toUpperCase())
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function TopNavigation({
  collapsed,
  onToggleSidebar,
  mobileNavOpen,
  onToggleMobileNav,
  identity,
  settings,
  multiBranchEnabled,
  onLogout,
  onSignIn,
}: TopNavigationProps) {
  const navigate = useNavigate()
  const [openPanel, setOpenPanel] = useState<OpenPanel>(null)
  const [branchOverride, setBranchOverride] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [notificationsRead, setNotificationsRead] = useState(false)
  const [online, setOnline] = useState(() => navigator.onLine)
  const rootRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  const restaurantName = settingString(settings, 'restaurant.name', 'LankaServe RMS')
  const branch = branchOverride ?? settingString(settings, 'branch.name', 'Main Branch')
  const terminalId = settingString(settings, 'terminal.id', 'TERM-01')
  const userName = identity?.fullName ?? 'Demo User'
  const matchedSuggestions = SEARCH_ITEMS.filter((item) =>
    item.label.toLowerCase().includes(query.trim().toLowerCase()),
  )

  useEffect(() => {
    const goOnline = () => setOnline(true)
    const goOffline = () => setOnline(false)
    window.addEventListener('online', goOnline)
    window.addEventListener('offline', goOffline)
    return () => {
      window.removeEventListener('online', goOnline)
      window.removeEventListener('offline', goOffline)
    }
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const isPosView = Boolean(document.querySelector('.shell-app.has-pos-view'))
      if (
        !isPosView &&
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === 'k'
      ) {
        event.preventDefault()
        setOpenPanel('search')
        window.setTimeout(() => searchRef.current?.focus(), 0)
      }
      if (event.key === 'Escape') setOpenPanel(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpenPanel(null)
      }
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [])

  const toggle = (panel: OpenPanel) => {
    setOpenPanel((current) => (current === panel ? null : panel))
  }

  return (
    <header className="shell-topnav" ref={rootRef}>
      <button
        type="button"
        className="shell-top-icon-button shell-mobile-nav-button"
        onClick={onToggleMobileNav}
        aria-expanded={mobileNavOpen}
        aria-label={mobileNavOpen ? 'Close navigation' : 'Open navigation'}
        title={mobileNavOpen ? 'Close navigation' : 'Open navigation'}
      >
        <AppIcon name={mobileNavOpen ? 'close' : 'list'} size={17} />
      </button>

      <button
        type="button"
        className="shell-top-icon-button shell-desktop-collapse-button"
        onClick={onToggleSidebar}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        <AppIcon name={collapsed ? 'chevronRight' : 'chevronLeft'} size={16} />
      </button>

      <div className="shell-top-brand">
        <span className="shell-top-brand-mark">
          <AppIcon name="brand" size={18} />
        </span>
        <div>
          <strong>{restaurantName}</strong>
          <span>RMS · Management Console</span>
        </div>
      </div>

      <div className="shell-top-branch">
        {multiBranchEnabled ? (
          <>
            <button
              type="button"
              onClick={() => toggle('branch')}
              aria-expanded={openPanel === 'branch'}
              title="Select branch"
            >
              <AppIcon name="store" size={14} />
              <span>{branch}</span>
              <AppIcon name="chevronDown" size={12} />
            </button>
            {openPanel === 'branch' ? (
              <div className="shell-dropdown shell-branch-dropdown">
                <span className="shell-dropdown-title">Select branch</span>
                {BRANCHES.map((option) => (
                  <button
                    key={option}
                    type="button"
                    className={branch === option ? 'is-active' : ''}
                    onClick={() => {
                      setBranchOverride(option)
                      setOpenPanel(null)
                    }}
                  >
                    <AppIcon name="store" size={14} />
                    {option}
                  </button>
                ))}
              </div>
            ) : null}
          </>
        ) : (
          <div className="shell-branch-static" title="Single-branch mode">
            <AppIcon name="store" size={14} />
            <span>{branch}</span>
          </div>
        )}
      </div>

      <div className="shell-top-search">
        <AppIcon name="search" size={14} />
        <input
          ref={searchRef}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onFocus={() => setOpenPanel('search')}
          placeholder="Search modules, orders, items..."
          aria-label="Global search"
        />
        <kbd>Ctrl K</kbd>
        {openPanel === 'search' ? (
          <div className="shell-dropdown shell-search-dropdown">
            <span className="shell-dropdown-title">
              {query.trim() ? 'Matching modules' : 'Suggested modules'}
            </span>
            {matchedSuggestions.length > 0 ? (
              matchedSuggestions.map((suggestion) => (
                <button
                  key={suggestion.key}
                  type="button"
                  onClick={() => {
                    navigate(suggestion.path)
                    setOpenPanel(null)
                  }}
                >
                  <AppIcon name="search" size={14} />
                  {suggestion.label}
                </button>
              ))
            ) : (
              <span className="shell-dropdown-empty">No matching modules</span>
            )}
          </div>
        ) : null}
      </div>

      <div className="shell-top-statuses">
        <span className={`shell-status-pill${online ? ' is-connected' : ''}`} title="Network status">
          <AppIcon name="activity" size={14} />
          {online ? 'Live' : 'Offline'}
        </span>
        <span className="shell-status-pill" title={`POS terminal ${terminalId}`}>
          <AppIcon name="pos" size={14} />
          {terminalId}
        </span>
        <span className="shell-status-pill is-connected" title="Demo KDS status">
          <AppIcon name="wifi" size={14} />
          KDS
        </span>
        <span className="shell-status-pill is-connected" title="Demo printer status">
          <AppIcon name="printer" size={14} />
          Printer
        </span>
      </div>

      <div className="shell-top-actions">
        <ThemeToggle />
        <button
          type="button"
          className="shell-top-icon-button has-badge"
          onClick={() => toggle('notifications')}
          aria-expanded={openPanel === 'notifications'}
          aria-label="Notifications"
          title="Notifications"
        >
          <AppIcon name="bell" size={16} />
          {!notificationsRead ? <span className="shell-icon-badge">3</span> : null}
        </button>
        {openPanel === 'notifications' ? (
          <div className="shell-dropdown shell-notification-dropdown">
            <div className="shell-dropdown-heading">
              <span>Notifications</span>
              <button type="button" onClick={() => setNotificationsRead(true)}>
                Mark all read
              </button>
            </div>
            {NOTIFICATIONS.map((notification) => (
              <div key={notification.title} className="shell-notification-item">
                <span className="shell-notification-dot" />
                <div>
                  <strong>{notification.title}</strong>
                  <span>{notification.detail}</span>
                </div>
                <small>{notification.time}</small>
              </div>
            ))}
          </div>
        ) : null}

        <div className="shell-profile-wrap">
          <button
            type="button"
            className="shell-profile-button"
            onClick={() => toggle('profile')}
            aria-expanded={openPanel === 'profile'}
            title="User profile"
          >
            <span className="shell-avatar">{initials(userName)}</span>
            <span className="shell-profile-copy">
              <strong>{userName}</strong>
              <small>{roleLabel(identity)}</small>
            </span>
            <AppIcon name="chevronDown" size={12} />
          </button>
          {openPanel === 'profile' ? (
            <div className="shell-dropdown shell-profile-dropdown">
              <div className="shell-profile-summary">
                <span className="shell-avatar">{initials(userName)}</span>
                <div>
                  <strong>{userName}</strong>
                  <span>{roleLabel(identity)}</span>
                </div>
              </div>
              {identity ? (
                <button type="button" onClick={onLogout}>
                  <AppIcon name="logout" size={14} />
                  Sign out
                </button>
              ) : (
                <button type="button" onClick={onSignIn}>
                  <AppIcon name="signIn" size={14} />
                  Sign in to manage
                </button>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </header>
  )
}
