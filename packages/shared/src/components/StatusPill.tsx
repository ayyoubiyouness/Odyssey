import { Badge } from './Badge'

type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled'

const statusMap: Record<OrderStatus, { label: string; intent: 'success' | 'warning' | 'danger' | 'info' | 'neutral' }> = {
  pending:    { label: 'Pending',    intent: 'warning' },
  confirmed:  { label: 'Confirmed',  intent: 'info'    },
  preparing:  { label: 'Preparing',  intent: 'info'    },
  ready:      { label: 'Ready',      intent: 'success' },
  delivered:  { label: 'Delivered',  intent: 'success' },
  cancelled:  { label: 'Cancelled',  intent: 'danger'  },
}

export function StatusPill({ status }: { status: OrderStatus }) {
  const { label, intent } = statusMap[status]
  return <Badge label={label} intent={intent} dot />
}