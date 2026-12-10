import { useMemo } from 'react'

/**
 * Code 39 barcode rendered as an inline SVG.
 *
 * Code 39 is used because it needs no native dependency, prints crisply on
 * thermal paper and is read by virtually every handheld/phone scanner. The
 * encoded value is the bill barcode stored in `pos_sales.barcode`, so a scan
 * can be looked up in the bill archive.
 */
const CODE39: Record<string, string> = {
  '0': '101001101101',
  '1': '110100101011',
  '2': '101100101011',
  '3': '110110010101',
  '4': '101001101011',
  '5': '110100110101',
  '6': '101100110101',
  '7': '101001011011',
  '8': '110100101101',
  '9': '101100101101',
  A: '110101001011',
  B: '101101001011',
  C: '110110100101',
  D: '101011001011',
  E: '110101100101',
  F: '101101100101',
  G: '101010011011',
  H: '110101001101',
  I: '101101001101',
  J: '101011001101',
  K: '110101010011',
  L: '101101010011',
  M: '110110101001',
  N: '101011010011',
  O: '110101101001',
  P: '101101101001',
  Q: '101010110011',
  R: '110101011001',
  S: '101101011001',
  T: '101011011001',
  U: '110010101011',
  V: '100110101011',
  W: '110011010101',
  X: '100101101011',
  Y: '110010110101',
  Z: '100110110101',
  '-': '100101011011',
  '.': '110010101101',
  ' ': '100110101101',
  $: '100100100101',
  '/': '100100101001',
  '+': '100101001001',
  '%': '101001001001',
  '*': '100101101101',
}

const START_STOP = '*'

function normalize(value: string): string {
  const cleaned = value
    .toUpperCase()
    .split('')
    .filter((char) => char in CODE39 && char !== START_STOP)
    .join('')
  return cleaned.length > 0 ? cleaned.slice(0, 40) : 'NO-BARCODE'
}

interface ReceiptBarcodeProps {
  value: string
  /** Bar height in px. */
  height?: number
  /** Width of the narrowest bar in px; larger values scan better from a phone. */
  moduleWidth?: number
  /** Hide the human readable number under the bars. */
  showValue?: boolean
}

export function ReceiptBarcode({
  value,
  height = 52,
  moduleWidth = 1.6,
  showValue = true,
}: ReceiptBarcodeProps) {
  const { bars, width, encoded } = useMemo(() => {
    const encoded = normalize(value)
    const binary = `${START_STOP}${encoded}${START_STOP}`
      .split('')
      .map((char, index) => `${index === 0 ? '' : '0'}${CODE39[char] ?? CODE39['-']}`)
      .join('')

    const rects: Array<{ x: number; width: number }> = []
    let cursor = 0
    for (const run of binary.match(/1+|0+/g) ?? []) {
      const runWidth = run.length * moduleWidth
      if (run.startsWith('1')) rects.push({ x: cursor, width: runWidth })
      cursor += runWidth
    }

    return { bars: rects, width: cursor, encoded }
  }, [moduleWidth, value])

  const textHeight = showValue ? 14 : 0

  return (
    <svg
      className="pos-receipt-barcode"
      viewBox={`0 0 ${width} ${height + textHeight}`}
      width={width}
      height={height + textHeight}
      role="img"
      aria-label={`Barcode ${encoded}`}
      shapeRendering="crispEdges"
    >
      <rect x={0} y={0} width={width} height={height + textHeight} fill="#ffffff" />
      {bars.map((bar) => (
        <rect key={bar.x} x={bar.x} y={0} width={bar.width} height={height} fill="#000000" />
      ))}
      {showValue ? (
        <text
          x={width / 2}
          y={height + textHeight - 2}
          textAnchor="middle"
          fontFamily="'Courier New', monospace"
          fontSize={10}
          fill="#000000"
        >
          {encoded}
        </text>
      ) : null}
    </svg>
  )
}
