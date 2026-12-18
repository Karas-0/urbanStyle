import { useEffect, useState, useCallback } from 'react';
import { Search, Eye, X, RefreshCw, ShoppingBag } from 'lucide-react';
import { orderApi } from '../../lib/orderApi';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { useToast } from '../../components/ui/Toast';
import { Spinner } from '../../components/ui/Spinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import type { OrderWithItems, OrderStatus } from '../../types';

const STATUSES: { value: OrderStatus | ''; label: string }[] = [
  { value: '', label: 'All Orders' },
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'processing', label: 'Processing' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

const ALL_STATUSES: OrderStatus[] = [
  'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled',
];

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export default function AdminOrders() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | ''>('');
  const [selected, setSelected] = useState<OrderWithItems | null>(null);
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Manage Orders — UrbanStyle Admin';
  }, []);

  const fetchData = useCallback(async (s: string, sf: OrderStatus | '') => {
    setLoading(true);
    setError(null);
    try {
      const { orders: o } = await orderApi.getAll({
        status: !s && sf ? sf : undefined,
        search: s || undefined,
        pageSize: 50,
      });
      setOrders(o);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load orders.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData(search, statusFilter);
  }, [fetchData, search, statusFilter]);

  // Auto-refresh every 30s
  useEffect(() => {
    const id = setInterval(() => fetchData(search, statusFilter), 30_000);
    return () => clearInterval(id);
  }, [fetchData, search, statusFilter]);

  const updateStatus = async (orderId: string, status: OrderStatus) => {
    setUpdating(orderId);
    try {
      await orderApi.updateStatus(orderId, status);
      showToast('Status updated', 'success');
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
      setSelected((prev) => (prev?.id === orderId ? { ...prev, status } : prev));
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update status', 'error');
    } finally {
      setUpdating(null);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl text-dark-50">Orders</h1>
          <p className="text-dark-500 text-sm mt-1">{orders.length} orders shown</p>
        </div>
        <button
          onClick={() => fetchData(search, statusFilter)}
          className="inline-flex items-center gap-2 border border-dark-700 text-dark-400 hover:text-dark-50 px-4 py-2.5 rounded-lg text-sm transition-colors"
        >
          <RefreshCw className="w-4 h-4" /> Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 mb-5">
        <div className="relative flex-1 min-w-[180px] max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-600" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer or phone..."
            className="w-full bg-dark-950 border border-dark-800 focus:border-accent/40 rounded-lg pl-9 pr-4 py-2.5 text-sm text-dark-50 placeholder:text-dark-600 outline-none transition-colors"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as OrderStatus | '')}
          className="bg-dark-950 border border-dark-800 focus:border-accent/40 rounded-lg px-4 py-2.5 text-sm text-dark-50 outline-none transition-colors"
        >
          {STATUSES.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-dark-950 border border-dark-800 rounded-xl overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-16"><Spinner size="lg" /></div>
        ) : error ? (
          <ErrorState title="Could not load orders" message={error} onRetry={() => fetchData(search, statusFilter)} />
        ) : orders.length === 0 ? (
          <EmptyState
            icon={ShoppingBag}
            title={statusFilter || search ? 'No orders match your filters' : 'No orders yet'}
            message={
              statusFilter || search
                ? 'Try adjusting your search or status filter.'
                : 'Customer orders will appear here as they come in.'
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[640px]">
              <thead>
                <tr className="border-b border-dark-800">
                  {['Order No.', 'Customer', 'Items', 'Total', 'Status', 'Date', ''].map((h, i) => (
                    <th key={i} className="text-left text-dark-600 text-xs tracking-widest uppercase font-medium px-4 sm:px-5 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="border-b border-dark-900 hover:bg-dark-900/50 transition-colors">
                    <td className="px-4 sm:px-5 py-3.5">
                      <span className="text-accent font-mono text-xs">{order.order_number}</span>
                    </td>
                    <td className="px-4 sm:px-5 py-3.5">
                      <div className="text-dark-200 font-medium text-sm">{order.customer_name}</div>
                      <div className="text-dark-600 text-xs mt-0.5">{order.customer_phone}</div>
                    </td>
                    <td className="px-4 sm:px-5 py-3.5 text-dark-400 text-sm">
                      {order.order_items.length} {order.order_items.length === 1 ? 'item' : 'items'}
                    </td>
                    <td className="px-4 sm:px-5 py-3.5 text-accent font-semibold text-sm whitespace-nowrap">
                      ${order.total_price.toFixed(2)}
                    </td>
                    <td className="px-4 sm:px-5 py-3.5">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-4 sm:px-5 py-3.5 text-dark-600 text-xs whitespace-nowrap">
                      {new Date(order.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </td>
                    <td className="px-4 sm:px-5 py-3.5">
                      <button
                        onClick={() => setSelected(order)}
                        className="p-1.5 text-dark-600 hover:text-accent hover:bg-accent/5 rounded-lg transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail drawer */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-end">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setSelected(null)}
          />
          <div className="relative bg-dark-950 border-l border-dark-800 w-full max-w-md h-full overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-dark-800 sticky top-0 bg-dark-950 z-10">
              <div>
                <h2 className="font-display text-lg text-dark-50">Order Details</h2>
                <p className="text-accent font-mono text-xs mt-0.5">{selected.order_number}</p>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="p-1.5 text-dark-600 hover:text-dark-50 hover:bg-dark-800 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-5">
              {/* Status update */}
              <div>
                <label className="block text-xs text-dark-600 tracking-widest uppercase font-medium mb-2">
                  Update Status
                </label>
                <select
                  value={selected.status}
                  onChange={(e) => updateStatus(selected.id, e.target.value as OrderStatus)}
                  disabled={!!updating}
                  className="w-full bg-dark-900 border border-dark-700 focus:border-accent/40 rounded-lg px-4 py-2.5 text-sm text-dark-50 outline-none transition-colors disabled:opacity-50"
                >
                  {ALL_STATUSES.map((s) => (
                    <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                  ))}
                </select>
              </div>

              <DrawerSection title="Customer">
                <DrawerRow label="Name" value={selected.customer_name} />
                <DrawerRow label="Phone" value={selected.customer_phone} />
                {selected.customer_email && (
                  <DrawerRow label="Email" value={selected.customer_email} />
                )}
                <DrawerRow label="Address" value={selected.delivery_address} />
                <DrawerRow label="City" value={selected.city} />
                {selected.notes && <DrawerRow label="Notes" value={selected.notes} />}
              </DrawerSection>

              <DrawerSection title="Order Info">
                <DrawerRow label="Order No." value={selected.order_number} mono />
                <DrawerRow label="Payment" value="Cash on Delivery" />
                <DrawerRow
                  label="Date"
                  value={new Date(selected.created_at).toLocaleString('en-US', {
                    month: 'short', day: 'numeric', year: 'numeric',
                    hour: '2-digit', minute: '2-digit',
                  })}
                />
              </DrawerSection>

              <DrawerSection title="Items">
                {selected.order_items.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm py-2.5 border-b border-dark-800 last:border-0">
                    <div>
                      <div className="text-dark-200 font-medium">{item.product_name}</div>
                      <div className="text-dark-600 text-xs mt-0.5">
                        {[item.selected_size, item.selected_color].filter(Boolean).join(' · ')}
                        {' '}&mdash; ${item.unit_price.toFixed(2)} × {item.quantity}
                      </div>
                      {item.sku && (
                        <div className="text-dark-700 text-xs font-mono mt-0.5">SKU: {item.sku}</div>
                      )}
                    </div>
                    <div className="text-accent font-semibold ml-4">${item.subtotal.toFixed(2)}</div>
                  </div>
                ))}
                <div className="flex justify-between font-semibold pt-3 mt-1">
                  <span className="text-dark-400">Total</span>
                  <span className="text-accent text-lg">${selected.total_price.toFixed(2)}</span>
                </div>
              </DrawerSection>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function DrawerSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-dark-900 border border-dark-800 rounded-xl p-4">
      <h3 className="text-dark-600 text-xs tracking-widest uppercase font-medium mb-3">{title}</h3>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function DrawerRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex justify-between gap-4 text-sm">
      <span className="text-dark-600 flex-shrink-0">{label}</span>
      <span className={`text-dark-300 text-right break-all ${mono ? 'font-mono text-xs' : ''}`}>{value}</span>
    </div>
  );
}
