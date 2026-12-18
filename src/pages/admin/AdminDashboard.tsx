import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Package, Clock, CheckCircle2, ArrowRight, TrendingUp, AlertTriangle } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { orderApi } from '../../lib/orderApi';
import { productApi } from '../../lib/productApi';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Spinner } from '../../components/ui/Spinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import type { OrderWithItems } from '../../types';

interface Stats {
  totalProducts: number;
  totalOrders: number;
  pendingOrders: number;
  deliveredOrders: number;
  totalSales: number;
  lowStockProducts: number;
}

function StatCard({
  icon: Icon,
  label,
  value,
  colorClass,
  sub,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number | string;
  colorClass: string;
  sub?: string;
}) {
  return (
    <div className="bg-dark-950 border border-dark-800 rounded-xl p-5 sm:p-6">
      <div className={`w-10 h-10 ${colorClass} rounded-lg flex items-center justify-center mb-4`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="text-dark-50 text-2xl sm:text-3xl font-semibold font-display mb-1">{value}</div>
      <div className="text-dark-500 text-xs sm:text-sm">{label}</div>
      {sub && <div className="text-dark-600 text-xs mt-0.5">{sub}</div>}
    </div>
  );
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentOrders, setRecentOrders] = useState<OrderWithItems[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Dashboard — UrbanStyle Admin';
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [dashStats, { orders }] = await Promise.all([
        orderApi.getDashboardStats(),
        orderApi.getAll({ pageSize: 8 }),
      ]);
      setStats(dashStats);
      setRecentOrders(orders);
    } catch (err) {
      // Fallback: fetch separately
      try {
        const [products, orderStats, { orders }] = await Promise.all([
          productApi.getAllAdmin(),
          orderApi.getStats(),
          orderApi.getAll({ pageSize: 8 }),
        ]);
        setStats({
          totalProducts: products.length,
          totalOrders: orderStats['total'] ?? 0,
          pendingOrders: orderStats['pending'] ?? 0,
          deliveredOrders: orderStats['delivered'] ?? 0,
          totalSales: orderStats['total_sales'] ?? 0,
          lowStockProducts: 0,
        });
        setRecentOrders(orders);
      } catch (fallbackErr) {
        setError(fallbackErr instanceof Error ? fallbackErr.message : 'Failed to load dashboard data.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-6 sm:mb-8">
        <h1 className="font-display text-2xl sm:text-3xl text-dark-50">
          Welcome back, <span className="text-accent">Admin</span>
        </h1>
        <p className="text-dark-500 text-sm mt-1">{today}</p>
        <p className="text-dark-700 text-xs mt-0.5">{user?.email}</p>
      </div>

      {loading && (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      )}

      {!loading && error && (
        <ErrorState title="Failed to load dashboard" message={error} onRetry={fetchData} />
      )}

      {!loading && !error && (
        <>
          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4 mb-6 sm:mb-8">
            <StatCard
              icon={Package}
              label="Total Products"
              value={stats?.totalProducts ?? 0}
              colorClass="bg-accent/10 text-accent"
            />
            <StatCard
              icon={ShoppingBag}
              label="Total Orders"
              value={stats?.totalOrders ?? 0}
              colorClass="bg-blue-500/10 text-blue-400"
            />
            <StatCard
              icon={Clock}
              label="Pending Orders"
              value={stats?.pendingOrders ?? 0}
              colorClass="bg-amber-500/10 text-amber-400"
            />
            <StatCard
              icon={CheckCircle2}
              label="Delivered"
              value={stats?.deliveredOrders ?? 0}
              colorClass="bg-emerald-500/10 text-emerald-400"
            />
            <StatCard
              icon={TrendingUp}
              label="Total Sales"
              value={stats?.totalSales ? `$${stats.totalSales.toFixed(0)}` : '$0'}
              colorClass="bg-purple-500/10 text-purple-400"
            />
            <StatCard
              icon={AlertTriangle}
              label="Low Stock"
              value={stats?.lowStockProducts ?? 0}
              colorClass="bg-red-500/10 text-red-400"
            />
          </div>

          {/* Quick links */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            <Link
              to="/admin/products"
              className="flex items-center justify-between p-5 bg-dark-950 border border-dark-800 hover:border-accent/30 rounded-xl transition-colors group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-accent/10 rounded-lg flex items-center justify-center">
                  <Package className="w-5 h-5 text-accent" />
                </div>
                <div>
                  <div className="text-dark-50 font-medium">Manage Products</div>
                  <div className="text-dark-500 text-xs mt-0.5">Add, edit, or remove products</div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-dark-600 group-hover:text-accent transition-colors" />
            </Link>
            <Link
              to="/admin/orders"
              className="flex items-center justify-between p-5 bg-dark-950 border border-dark-800 hover:border-accent/30 rounded-xl transition-colors group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center">
                  <ShoppingBag className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <div className="text-dark-50 font-medium">Manage Orders</div>
                  <div className="text-dark-500 text-xs mt-0.5">View and update order statuses</div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-dark-600 group-hover:text-accent transition-colors" />
            </Link>
          </div>

          {/* Recent orders table */}
          <div className="bg-dark-950 border border-dark-800 rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-dark-800">
              <h2 className="font-display text-base sm:text-lg text-dark-50">Recent Orders</h2>
              <Link
                to="/admin/orders"
                className="text-accent text-xs font-medium flex items-center gap-1 hover:gap-2 transition-all"
              >
                See All <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {recentOrders.length === 0 ? (
              <EmptyState
                title="No orders yet"
                message="Customer orders will appear here as they come in."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm min-w-[560px]">
                  <thead>
                    <tr className="border-b border-dark-800">
                      {['Order No.', 'Customer', 'Items', 'Total', 'Status', 'Date'].map((h) => (
                        <th key={h} className="text-left text-dark-600 text-xs tracking-widest uppercase font-medium px-4 sm:px-6 py-3">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map((order) => (
                      <tr key={order.id} className="border-b border-dark-900 hover:bg-dark-900/50 transition-colors">
                        <td className="px-4 sm:px-6 py-3.5">
                          <span className="text-accent font-mono text-xs">{order.order_number}</span>
                        </td>
                        <td className="px-4 sm:px-6 py-3.5">
                          <div className="text-dark-200 font-medium text-sm">{order.customer_name}</div>
                          <div className="text-dark-600 text-xs mt-0.5">{order.customer_phone}</div>
                        </td>
                        <td className="px-4 sm:px-6 py-3.5 text-dark-400 text-sm">
                          {order.order_items.length} {order.order_items.length === 1 ? 'item' : 'items'}
                        </td>
                        <td className="px-4 sm:px-6 py-3.5 text-accent font-semibold text-sm whitespace-nowrap">
                          ${order.total_price.toFixed(2)}
                        </td>
                        <td className="px-4 sm:px-6 py-3.5">
                          <StatusBadge status={order.status} />
                        </td>
                        <td className="px-4 sm:px-6 py-3.5 text-dark-600 text-xs whitespace-nowrap">
                          {new Date(order.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
