import type { OrderStatus } from '../../types';

const config: Record<OrderStatus, { label: string; classes: string }> = {
  pending: { label: 'Pending', classes: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
  confirmed: { label: 'Confirmed', classes: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
  processing: { label: 'Processing', classes: 'bg-purple-500/10 text-purple-400 border-purple-500/20' },
  shipped: { label: 'Shipped', classes: 'bg-orange-500/10 text-orange-400 border-orange-500/20' },
  delivered: { label: 'Delivered', classes: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  cancelled: { label: 'Cancelled', classes: 'bg-red-500/10 text-red-400 border-red-500/20' },
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  const { label, classes } = config[status] ?? {
    label: status,
    classes: 'bg-dark-800 text-dark-400 border-dark-700',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium border ${classes}`}>
      {label}
    </span>
  );
}
