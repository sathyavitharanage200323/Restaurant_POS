interface DonutSlice {
  key: string
  label: string
  value: number
  color: string
}

interface DonutChartProps {
  slices: DonutSlice[]
  centerValue: string
  centerLabel: string
  formatValue?: (value: number) => string
  showLegend?: boolean
}

const RADIUS = 48
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export function DonutChart({
  slices,
  centerValue,
  centerLabel,
  formatValue = (value) => value.toLocaleString('en-LK'),
  showLegend = true,
}: DonutChartProps) {
  const total = slices.reduce((sum, slice) => sum + slice.value, 0) || 1
  const segments = slices.map((slice, index) => {
    const length = (slice.value / total) * CIRCUMFERENCE
    const precedingLength = slices
      .slice(0, index)
      .reduce((sum, item) => sum + (item.value / total) * CIRCUMFERENCE, 0)
    return { slice, length, dashOffset: -precedingLength }
  })

  return (
    <div className="dash-donut-wrap">
      <div className="dash-donut-figure">
        <svg viewBox="0 0 132 132" role="img" aria-label={`${centerLabel} distribution chart`}>
          <circle cx="66" cy="66" r={RADIUS} className="dash-donut-track" fill="none" strokeWidth="14" />
          {segments.map(({ slice, length, dashOffset }) => (
            <circle
              key={slice.key}
              cx="66"
              cy="66"
              r={RADIUS}
              fill="none"
              style={{ stroke: slice.color }}
              strokeWidth="14"
              strokeDasharray={`${Math.max(length - 2, 0)} ${CIRCUMFERENCE - Math.max(length - 2, 0)}`}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 66 66)"
            >
              <title>{`${slice.label}: ${formatValue(slice.value)}`}</title>
            </circle>
          ))}
          <text x="66" y="63" className="dash-donut-value" textAnchor="middle">
            {centerValue}
          </text>
          <text x="66" y="79" className="dash-donut-label" textAnchor="middle">
            {centerLabel}
          </text>
        </svg>
      </div>

      {showLegend ? (
        <div className="dash-donut-legend">
          {slices.map((slice) => (
            <div key={slice.key} className="dash-donut-legend-row">
              <span className="dash-donut-dot" style={{ background: slice.color }} />
              <span className="dash-donut-legend-label">{slice.label}</span>
              <strong>{formatValue(slice.value)}</strong>
              <span className="dash-donut-percent">
                {((slice.value / total) * 100).toFixed(1)}%
              </span>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  )
}
