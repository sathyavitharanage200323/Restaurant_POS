import { AppIcon } from '../../../components/common/AppIcon'
import { DemoBadge } from '../../dashboard/components/DemoBadge'

interface ComingSoonPageProps {
  module: string
  restricted?: boolean
  onBack: () => void
}

export function ComingSoonPage({ module, restricted = false, onBack }: ComingSoonPageProps) {
  return (
    <div className="shell-coming-page">
      <section className="shell-coming-card">
        <span className="shell-coming-icon">
          <AppIcon name={restricted ? 'users' : 'sparkles'} size={28} />
        </span>
        <DemoBadge label={restricted ? 'Access preview' : 'Module status'} />
        <h1>{module}</h1>
        <p>
          {restricted
            ? 'Your signed-in account does not have permission to view this module.'
            : 'This module is enabled in the current configuration, but its full screen is not part of Step 7.'}
        </p>
        <span className="shell-coming-note">
          {restricted
            ? 'Contact an owner or system administrator if you believe this is incorrect.'
            : 'Navigation and gating are working. The dashboard and POS Billing screens are implemented.'}
        </span>
        <button type="button" onClick={onBack}>
          <AppIcon name="chevronLeft" size={14} />
          Back to Dashboard
        </button>
      </section>
    </div>
  )
}
