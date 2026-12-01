import { useState } from 'react'

import { AppIcon } from '../../../components/common/AppIcon'
import type { AppView, NavigationGroup } from '../navigation'

interface AppSidebarProps {
  collapsed: boolean
  onToggle: () => void
  groups: NavigationGroup[]
  activeView: AppView
  activeModule: string | null
  onNavigate: (view: AppView, module?: string) => void
}

export function AppSidebar({
  collapsed,
  onToggle,
  groups,
  activeView,
  activeModule,
  onNavigate,
}: AppSidebarProps) {
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(groups.map((group) => [group.key, true])),
  )

  return (
    <aside className={`shell-sidebar${collapsed ? ' is-collapsed' : ''}`}>
      <div className="shell-sidebar-header">
        <div className="shell-brand-mark" title="LankaServe RMS">
          <AppIcon name="brand" size={18} />
        </div>
        {!collapsed ? (
          <div className="shell-brand-copy">
            <strong>LankaServe RMS</strong>
            <span>Restaurant Management System</span>
          </div>
        ) : null}
        <button
          type="button"
          className="shell-collapse-button"
          onClick={onToggle}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <AppIcon name={collapsed ? 'chevronRight' : 'chevronLeft'} size={14} />
        </button>
      </div>

      <nav className="shell-nav" aria-label="Main navigation">
        {groups.map((group) => {
          const open = openGroups[group.key] ?? true
          return (
            <div key={group.key} className="shell-nav-group">
              <button
                type="button"
                className="shell-nav-group-label"
                onClick={() =>
                  setOpenGroups((current) => ({ ...current, [group.key]: !open }))
                }
                aria-expanded={open}
                title={group.label}
              >
                <span>{group.label}</span>
                <AppIcon
                  name="chevronDown"
                  size={12}
                  className={open ? '' : 'is-rotated'}
                />
              </button>

              {open ? (
                <div className="shell-nav-items">
                  {group.items.map((item) => {
                    const active =
                      activeView === item.view &&
                      (item.view !== 'coming-soon' || activeModule === item.module)
                    return (
                      <button
                        key={item.key}
                        type="button"
                        data-nav-key={item.key}
                        className={`shell-nav-item${active ? ' is-active' : ''}`}
                        onClick={() => onNavigate(item.view, item.module)}
                        aria-current={active ? 'page' : undefined}
                        title={item.label}
                      >
                        <AppIcon name={item.icon} size={18} />
                        <span className="shell-nav-label">{item.label}</span>
                        {item.badge ? <span className="shell-nav-badge">{item.badge}</span> : null}
                      </button>
                    )
                  })}
                </div>
              ) : null}
            </div>
          )
        })}
      </nav>

      <div className="shell-sidebar-footer" title="LankaServe RMS v1.0">
        <AppIcon name="activity" size={14} />
        {!collapsed ? <span>System online</span> : null}
      </div>
    </aside>
  )
}
