import { PosIcon } from './PosIcon'

interface POSStatusBarProps {
  sessionId: string
  bufferCount: number
}

export function POSStatusBar({ sessionId, bufferCount }: POSStatusBarProps) {
  return (
    <footer className="pos-status-bar">
      <span className="status-bar-item">
        Session <strong>{sessionId}</strong>
      </span>
      <span className="status-bar-divider" />
      <span className="status-bar-item">
        <PosIcon name="printer" size={12} />
        Receipt Printer <i>Connected</i>
      </span>
      <span className="status-bar-item">
        <PosIcon name="wifi" size={12} />
        KDS Gateway <i>Connected</i>
      </span>
      <span className="status-bar-item">
        Offline Buffer <strong>{bufferCount}</strong>
      </span>
      <span className="status-bar-spacer" />
      <span className="status-bar-shortcuts">
        <kbd>F1</kbd> Dine-In <kbd>F2</kbd> Takeaway <kbd>F4</kbd> Express <kbd>F8</kbd> Fish Roll <kbd>Ctrl K</kbd> Search
      </span>
    </footer>
  )
}
