import { useId, useState } from 'react'

import type { ChartMetric, SalesPoint } from '../types'

interface TrendChartProps {
  points: SalesPoint[]
  metric: ChartMetric
}

const WIDTH = 720
const HEIGHT = 220
const PAD_LEFT = 52
const PAD_RIGHT = 16
const PAD_TOP = 16
const PAD_BOTTOM = 34

function compact(value: number, metric: ChartMetric): string {
  if (metric === 'revenue') {
    if (value >= 1000) return `Rs. ${(value / 1000).toFixed(value >= 10000 ? 0 : 1)}k`
    return `Rs. ${value}`
  }
  return value.toLocaleString('en-LK')
}

function fullValue(value: number, metric: ChartMetric): string {
  if (metric === 'revenue') {
    return `Rs. ${value.toLocaleString('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  }
  return `${value.toLocaleString('en-LK')} ${metric === 'orders' ? 'orders' : 'customers'}`
}

export function TrendChart({ points, metric }: TrendChartProps) {
  const gradientId = useId().replace(/:/g, '')
  const [hovered, setHovered] = useState<number | null>(null)

  const values = points.map((point) => point[metric])
  const maxValue = Math.max(...values, 1) * 1.12
  const plotWidth = WIDTH - PAD_LEFT - PAD_RIGHT
  const plotHeight = HEIGHT - PAD_TOP - PAD_BOTTOM
  const x = (index: number) =>
    PAD_LEFT + (points.length === 1 ? plotWidth / 2 : (index / (points.length - 1)) * plotWidth)
  const y = (value: number) => PAD_TOP + (1 - value / maxValue) * plotHeight

  const linePath = values
    .map((value, index) => `${index === 0 ? 'M' : 'L'} ${x(index)} ${y(value)}`)
    .join(' ')
  const areaPath = `${linePath} L ${x(values.length - 1)} ${PAD_TOP + plotHeight} L ${x(0)} ${PAD_TOP + plotHeight} Z`
  const gridSteps = [0, 0.25, 0.5, 0.75, 1]

  return (
    <div className="dash-chart-wrap">
      <svg
        className="dash-trend-chart"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={`Demo ${metric} trend chart`}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--gold)" stopOpacity="0.36" />
            <stop offset="100%" stopColor="var(--gold)" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {gridSteps.map((step) => {
          const gridY = PAD_TOP + (1 - step) * plotHeight
          return (
            <g key={step}>
              <line
                x1={PAD_LEFT}
                x2={WIDTH - PAD_RIGHT}
                y1={gridY}
                y2={gridY}
                className="dash-chart-grid"
              />
              <text x={PAD_LEFT - 8} y={gridY + 3} className="dash-chart-axis" textAnchor="end">
                {compact(maxValue * step, metric)}
              </text>
            </g>
          )
        })}

        <path d={areaPath} fill={`url(#${gradientId})`} />
        <path d={linePath} className="dash-chart-line" fill="none" vectorEffect="non-scaling-stroke" />

        {points.map((point, index) => (
          <g key={point.label}>
            <text
              x={x(index)}
              y={HEIGHT - 10}
              className="dash-chart-axis"
              textAnchor="middle"
            >
              {point.label}
            </text>
            <circle
              cx={x(index)}
              cy={y(values[index])}
              r={hovered === index ? 5 : 3.5}
              className="dash-chart-point"
              onMouseEnter={() => setHovered(index)}
              onMouseLeave={() => setHovered(null)}
            >
              <title>{`${point.label}: ${fullValue(point[metric], metric)}`}</title>
            </circle>
          </g>
        ))}
      </svg>

      {hovered !== null ? (
        <div
          className="dash-chart-tooltip"
          style={{
            left: `${(x(hovered) / WIDTH) * 100}%`,
            top: `${(y(values[hovered]) / HEIGHT) * 100}%`,
          }}
        >
          <strong>{points[hovered].label}</strong>
          <span>{fullValue(values[hovered], metric)}</span>
        </div>
      ) : null}
    </div>
  )
}
