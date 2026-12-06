import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react'

import { isActivePath, type NavigationGroup, type NavigationItem } from '../navigation'

interface AppSidebarProps {
  groups: NavigationGroup[]
  currentPath: string
  expanded: boolean
  mobileOpen: boolean
  onToggleExpanded: () => void
  onCloseMobile: () => void
}

const NAV_KEYBOARD_KEYS = ['ArrowDown', 'ArrowUp', 'Home', 'End']

function focusableElements(root: HTMLElement | null): HTMLElement[] {
  if (!root) return []
  return Array.from(root.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')).filter(
    (element) => element.offsetParent !== null,
  )
}

export function AppSidebar({
  groups,
  currentPath,
  expanded,
  mobileOpen,
  onToggleExpanded,
  onCloseMobile,
}: AppSidebarProps) {
  const [flyout, setFlyout] = useState(() => ({ path: currentPath, key: null as string | null }))
  const openFlyoutKey = flyout.path === currentPath ? flyout.key : null
  const asideRef = useRef<HTMLElement>(null)
  const navRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!mobileOpen) return

    const focusTimer = window.setTimeout(() => {
      navRef.current?.querySelector<HTMLElement>('.shell-nav-link')?.focus()
    }, 0)

    return () => window.clearTimeout(focusTimer)
  }, [mobileOpen])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (openFlyoutKey) setFlyout({ path: currentPath, key: null })
        else if (mobileOpen) onCloseMobile()
        return
      }

      if (event.key !== 'Tab' || !mobileOpen) return

      const elements = focusableElements(asideRef.current)
      if (elements.length === 0) return

      const first = elements[0]
      const last = elements[elements.length - 1]
      if (!first || !last) return

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [currentPath, mobileOpen, onCloseMobile, openFlyoutKey])

  const handleNavKeyDown = (event: ReactKeyboardEvent<HTMLElement>) => {
    if (!NAV_KEYBOARD_KEYS.includes(event.key)) return

    const elements = focusableElements(navRef.current)
    if (elements.length === 0) return

    const currentIndex = elements.indexOf(document.activeElement as HTMLElement)
    if (currentIndex === -1) return

    event.preventDefault()

    let nextIndex = currentIndex
    if (event.key === 'Home') nextIndex = 0
    if (event.key === 'End') nextIndex = elements.length - 1
    if (event.key === 'ArrowDown') nextIndex = (currentIndex + 1) % elements.length
    if (event.key === 'ArrowUp') nextIndex = (currentIndex - 1 + elements.length) % elements.length

    elements[nextIndex]?.focus()
  }

  const handleNavigate = () => {
    setFlyout({ path: currentPath, key: null })
    if (mobileOpen) onCloseMobile()
  }

  const renderItem = (item: NavigationItem, depth = 0) => {
    const Icon = item.icon
    const exactActive = currentPath === item.path
    const active = isActivePath(item.path, currentPath)
    const showLabel = expanded || mobileOpen || depth > 0
    const tooltipId = `shell-nav-tooltip-${item.key}`
    const hasChildren = Boolean(item.children?.length)
    const flyoutOpen = openFlyoutKey === item.key

    return (
      <div className="shell-nav-entry" key={item.key}>
        <div className="shell-nav-primary">
          <Link
            to={item.path}
            className={`shell-nav-link${active ? ' is-active' : ''}${depth > 0 ? ' is-child' : ''}`}
            aria-label={item.label}
            aria-current={exactActive ? 'page' : undefined}
            aria-describedby={!showLabel ? tooltipId : undefined}
            data-nav-key={item.key}
            onClick={handleNavigate}
          >
            <Icon size={22} strokeWidth={1.75} aria-hidden="true" />
            {showLabel ? <span className="shell-nav-label">{item.label}</span> : null}
            {item.badge && showLabel ? <span className="shell-nav-badge">{item.badge}</span> : null}
          </Link>

          {hasChildren ? (
            <button
              type="button"
              className={`shell-nav-flyout-trigger${flyoutOpen ? ' is-open' : ''}`}
              onClick={() =>
                setFlyout({ path: currentPath, key: flyoutOpen ? null : item.key })
              }
              aria-label={`${flyoutOpen ? 'Close' : 'Open'} ${item.label} submenu`}
              aria-expanded={flyoutOpen}
            >
              <ChevronRight size={15} aria-hidden="true" />
            </button>
          ) : null}
        </div>

        {!showLabel ? (
          <span role="tooltip" id={tooltipId} className="shell-nav-tooltip">
            {item.label}
          </span>
        ) : null}

        {hasChildren && flyoutOpen ? (
          <div className="shell-nav-flyout" role="group" aria-label={`${item.label} pages`}>
            <span className="shell-nav-flyout-title">{item.label}</span>
            {item.children?.map((child) => renderItem(child, depth + 1))}
          </div>
        ) : null}
      </div>
    )
  }

  return (
    <aside
      ref={asideRef}
      className={`shell-sidebar${expanded ? ' is-expanded' : ''}${mobileOpen ? ' is-mobile-open' : ''}`}
      aria-label="Application navigation"
    >
      <div className="shell-sidebar-header">
        {expanded || mobileOpen ? (
          <div className="shell-brand-mark" title="LankaServe RMS" aria-label="LankaServe RMS">
            <span>LS</span>
          </div>
        ) : null}
        {expanded || mobileOpen ? (
          <div className="shell-brand-copy">
            <strong>LankaServe RMS</strong>
            <span>Restaurant Management System</span>
          </div>
        ) : null}

        <button
          type="button"
          className="shell-mobile-close"
          onClick={onCloseMobile}
          aria-label="Close navigation"
          title="Close navigation"
        >
          <X size={18} aria-hidden="true" />
        </button>

        <button
          type="button"
          className="shell-collapse-button"
          onClick={onToggleExpanded}
          aria-label={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
          title={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
        >
          {expanded ? (
            <PanelLeftClose size={16} aria-hidden="true" />
          ) : (
            <PanelLeftOpen size={16} aria-hidden="true" />
          )}
        </button>
      </div>

      <nav
        ref={navRef}
        className="shell-nav"
        aria-label="Main navigation"
        onKeyDown={handleNavKeyDown}
      >
        {groups.map((group, groupIndex) => (
          <div className="shell-nav-group" key={group.key}>
            {groupIndex > 0 ? (
              <div className="shell-nav-separator" role="separator" aria-hidden="true" />
            ) : null}
            {expanded || mobileOpen ? (
              <div className="shell-nav-group-label">{group.label}</div>
            ) : null}
            <div className="shell-nav-items">
              {group.items.map((item) => renderItem(item))}
            </div>
          </div>
        ))}
      </nav>

      <div className="shell-sidebar-footer" title="LankaServe RMS v1.0">
        <span className="shell-sidebar-status-dot" aria-hidden="true" />
        {expanded || mobileOpen ? <span>System online</span> : null}
      </div>
    </aside>
  )
}
