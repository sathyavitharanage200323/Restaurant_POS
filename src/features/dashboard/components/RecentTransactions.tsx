import { AppIcon } from '../../../components/common/AppIcon'
import { formatLkr } from '../../../utils/currency'
import { DEMO_TRANSACTIONS } from '../data/demoData'
import { DemoBadge } from './DemoBadge'

interface RecentTransactionsProps {
  onViewAll: () => void
  onTransactionClick: (id: string) => void
}

export function RecentTransactions({
  onViewAll,
  onTransactionClick,
}: RecentTransactionsProps) {
  return (
    <section className="dash-card dash-transactions-panel">
      <header className="dash-panel-header">
        <div>
          <h2>Recent Transactions</h2>
          <span>Latest demo tickets</span>
        </div>
        <div className="dash-panel-actions">
          <DemoBadge />
          <button type="button" className="dash-text-action" onClick={onViewAll}>
            View All
            <AppIcon name="arrowRight" size={13} />
          </button>
        </div>
      </header>

      <div className="dash-table-scroll">
        <table className="dash-transactions-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Time</th>
              <th>Order Type</th>
              <th>Cashier</th>
              <th>Amount</th>
              <th>Payment Method</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {DEMO_TRANSACTIONS.map((transaction) => (
              <tr
                key={transaction.id}
                tabIndex={0}
                onClick={() => onTransactionClick(transaction.id)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    onTransactionClick(transaction.id)
                  }
                }}
              >
                <td>
                  <strong>{transaction.id}</strong>
                </td>
                <td>{transaction.time}</td>
                <td>{transaction.orderType}</td>
                <td>{transaction.cashier}</td>
                <td>{formatLkr(transaction.amount)}</td>
                <td>{transaction.paymentMethod}</td>
                <td>
                  <span
                    className={`dash-status-badge is-${transaction.status.toLowerCase()}`}
                  >
                    {transaction.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
