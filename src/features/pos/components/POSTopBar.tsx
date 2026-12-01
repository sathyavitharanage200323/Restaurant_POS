import { PosIcon } from './PosIcon'

const TODAY = new Intl.DateTimeFormat('en-LK', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  year: 'numeric',
}).format(new Date())

export function POSTopBar() {
  return (
    <div className="pos-date-strip">
      <PosIcon name="calendar" size={14} />
      <span>{TODAY}</span>
    </div>
  )
}
