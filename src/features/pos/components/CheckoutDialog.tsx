import { startTransition, useActionState, useMemo, useState } from 'react'

import { formatLkr } from '../../../utils/currency'
import type { BillTotals, PaymentMethodKey } from '../types'

export interface CheckoutPayload {
  tenderedAmount: number
  paymentReference?: string
}

interface CheckoutDialogProps {
  totals: BillTotals
  method: PaymentMethodKey
  onClose: () => void
  onComplete: (payload: CheckoutPayload) => void | Promise<void>
}

const NUMPAD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫']

function buildQuickCashChoices(payable: number): number[] {
  const exact = Math.ceil(payable * 100) / 100
  const next100 = Math.ceil(exact / 100) * 100
  const next500 = Math.ceil(exact / 500) * 500
  const next1000 = Math.ceil(exact / 1000) * 1000
  const base = [exact, next100, next500, next1000, 500, 1000, 2000, 5000, 10000]
  const unique = Array.from(new Set(base.filter((v) => v > 0 && v + 0.0001 >= exact)))
  unique.sort((a, b) => a - b)
  return unique.slice(0, 8)
}

export function CheckoutDialog({ totals, method, onClose, onComplete }: CheckoutDialogProps) {
  const [tendered, setTendered] = useState('')
  const [reference, setReference] = useState('')
  const [error, complete, busy] = useActionState(async (_previous: string | null, payload: CheckoutPayload) => {
    try {
      await onComplete(payload)
      return null
    } catch (cause) {
      return cause instanceof Error ? cause.message : 'Unable to complete payment.'
    }
  }, null)

  const tenderAmount = useMemo(() => {
    const n = Number(tendered)
    return Number.isFinite(n) && n >= 0 ? n : 0
  }, [tendered])

  const change = Math.max(0, tenderAmount - totals.payable)
  const needsReference = method !== 'cash'
  const quickChoices = useMemo(() => buildQuickCashChoices(totals.payable), [totals.payable])
  const canComplete =
    totals.payable > 0 &&
    !busy &&
    (method === 'cash' ? tenderAmount >= totals.payable : reference.trim().length > 0)

  const submit = () => {
    if (!canComplete) return
    startTransition(() =>
      complete({
        tenderedAmount: method === 'cash' ? tenderAmount : totals.payable,
        paymentReference: needsReference ? reference.trim() : undefined,
      }),
    )
  }

  const onNumpad = (key: string) => {
    if (busy) return
    setTendered((current) => {
      if (key === 'C') return ''
      if (key === '⌫') return current.slice(0, -1)
      const next = current === '0' ? key : `${current}${key}`
      if (next.length > 10) return current
      return next
    })
  }

  return (
    <div className="pos-dialog-backdrop" role="dialog" aria-modal="true" aria-label="Checkout">
      <div className="pos-dialog pos-checkout-dialog">
        <header className="pos-dialog-header">
          <div>
            <h2>Continue to Payment</h2>
            <p>Confirm payment details and complete the order.</p>
          </div>
          <button type="button" className="pos-dialog-close" onClick={onClose} aria-label="Close checkout dialog" disabled={busy}>Close</button>
        </header>

        <div className="pos-dialog-body">
          <div className="pos-checkout-summary">
            <div className="pos-checkout-row"><span>Payment method</span><strong>{method}</strong></div>
            <div className="pos-checkout-row"><span>Subtotal</span><strong>{formatLkr(totals.subtotal)}</strong></div>
            <div className="pos-checkout-row"><span>Service charge</span><strong>{formatLkr(totals.serviceCharge)}</strong></div>
            <div className="pos-checkout-row"><span>Government tax</span><strong>{formatLkr(totals.governmentTax)}</strong></div>
            <div className="pos-checkout-row"><span>Discount / Loyalty</span><strong>{totals.loyaltyReward > 0 ? `- ${formatLkr(totals.loyaltyReward)}` : formatLkr(0)}</strong></div>
            <div className="pos-checkout-row is-total"><span>Total payable</span><strong>{formatLkr(totals.payable)}</strong></div>
          </div>

          {method === 'cash' ? (
            <div className="pos-cash-block">
              <div className="pos-cash-layout">
                <div className="pos-numpad" aria-label="Number pad">
                  {NUMPAD_KEYS.map((key) => (
                    <button
                      key={key}
                      type="button"
                      className={`pos-numpad-key${key === 'C' || key === '⌫' ? ' is-muted' : ''}`}
                      onClick={() => onNumpad(key)}
                      disabled={busy}
                    >
                      {key}
                    </button>
                  ))}
                </div>

                <div className="pos-cash-controls">
                  <label className="pos-cash-label">
                    <span>Cash tendered</span>
                    <input
                      type="number"
                      min={0}
                      value={tendered}
                      onChange={(e) => {
                        const v = e.target.value.replace(/[^\d.]/g, '')
                        const parts = v.split('.')
                        setTendered(parts.length <= 2 ? v : `${parts[0]}.${parts.slice(1).join('')}`)
                      }}
                      placeholder="Enter amount"
                      disabled={busy}
                    />
                  </label>

                  <div className="pos-cash-quick" aria-label="Quick cash choices">
                    {quickChoices.map((amount) => {
                      const active = tenderAmount === amount
                      return (
                        <button
                          key={amount}
                          type="button"
                          className={`pos-dialog-btn pos-cash-choice${active ? ' is-active' : ''}`}
                          onClick={() => setTendered(String(amount))}
                          disabled={busy}
                        >
                          {Math.abs(amount - totals.payable) < 0.01 ? `Exact ${formatLkr(amount)}` : formatLkr(amount)}
                        </button>
                      )
                    })}
                  </div>

                  <div className="pos-checkout-row is-total"><span>Change</span><strong>{formatLkr(change)}</strong></div>
                </div>
              </div>
            </div>
          ) : (
            <label className="pos-cash-label">
              <span>{method === 'lanka-qr' ? 'LankaQR / transaction reference' : 'Card approval / reference'}</span>
              <input
                type="text"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="Enter payment reference"
                disabled={busy}
              />
            </label>
          )}

          {error ? <div className="pos-checkout-error" role="alert">{error}</div> : null}
        </div>

        <footer className="pos-dialog-footer">
          <button type="button" className="pos-dialog-btn" onClick={onClose} disabled={busy}>Cancel</button>
          <button type="button" className="pos-dialog-btn primary" onClick={submit} disabled={!canComplete}>
            {busy ? 'Processing...' : 'Complete Payment'}
          </button>
        </footer>
      </div>
    </div>
  )
}
