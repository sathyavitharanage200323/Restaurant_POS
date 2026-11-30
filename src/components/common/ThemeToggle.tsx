import { AppIcon } from './AppIcon'
import { useTheme } from '../../theme/useTheme'

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const label = theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'

  return (
    <button
      type="button"
      className="shell-top-icon-button shell-theme-toggle"
      onClick={toggleTheme}
      aria-label={label}
      aria-pressed={theme === 'light'}
      title={label}
    >
      <AppIcon name={theme === 'dark' ? 'sun' : 'moon'} size={16} />
    </button>
  )
}
