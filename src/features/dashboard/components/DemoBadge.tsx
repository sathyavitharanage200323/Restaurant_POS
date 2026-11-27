interface DemoBadgeProps {
  label?: string
  title?: string
}

export function DemoBadge({
  label = 'Demo data',
  title = 'Sample figures for interface preview only. These are not real restaurant records.',
}: DemoBadgeProps) {
  return (
    <span className="dash-demo-badge" title={title}>
      {label}
    </span>
  )
}
