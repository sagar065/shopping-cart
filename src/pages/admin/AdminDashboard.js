import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  FiRefreshCw,
  FiPackage,
  FiUsers,
  FiAlertTriangle,
} from "react-icons/fi";
import { FaRupeeSign } from "react-icons/fa";
import StatCard from "../../components/admin/stats/StatCards";
import RecentOrdersTable from "../../components/admin/stats/RecentOrdersTable";
import { fetchAllAdminStats } from "../../services/operations/Admin/adminStatAPI";



const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0)




  const AdminDashboard = () => {
  const dispatch = useDispatch();
  const { token } = useSelector((state) => state.auth)
  const {
    orderStats,
    userStats,
    revenueStats,
    recentOrders,
    lowStockProducts,
    loading,
    error,
  } = useSelector((state) => state.adminStat)

  useEffect(() => {
    if (token) {
      dispatch(fetchAllAdminStats(token))
    }
  }, [token, dispatch]);

  const handleRefresh = () => {
    if (token) {
      dispatch(fetchAllAdminStats(token))
    }
  };

  const hasAnyStats = Boolean(orderStats || userStats || revenueStats)

  const revenueBreakdown = [
    {
      label: "Total Revenue",
      value: formatCurrency(revenueStats?.totalRevenueData),
      badge: "bg-emerald-50 text-emerald-700 border-emerald-100",
    },
    {
      label: "Today Revenue",
      value: formatCurrency(revenueStats?.todayRevenueData),
      badge: "bg-teal-50 text-teal-700 border-teal-100",
    },
    {
      label: "Monthly Revenue",
      value: formatCurrency(revenueStats?.monthlyRevenueData),
      badge: "bg-cyan-50 text-cyan-700 border-cyan-100",
    },
  ]

  const orderBreakdown = [
    {
      label: "Total Orders",
      value: orderStats?.totalOrders ?? 0,
      badge: "bg-blue-50 text-blue-700 border-blue-100",
    },
    {
      label: "Today Orders",
      value: orderStats?.todayOrders ?? 0,
      badge: "bg-sky-50 text-sky-700 border-sky-100",
    },
    {
      label: "Monthly Orders",
      value: orderStats?.monthlyOrders ?? 0,
      badge: "bg-indigo-50 text-indigo-700 border-indigo-100",
    },
    {
      label: "Processing",
      value: orderStats?.processingOrders ?? 0,
      badge: "bg-amber-50 text-amber-700 border-amber-100",
    },
    {
      label: "Shipped",
      value: orderStats?.shippedOrders ?? 0,
      badge: "bg-purple-50 text-purple-700 border-purple-100",
    },
    {
      label: "Out For Delivery",
      value: orderStats?.outForDelivery ?? 0,
      badge: "bg-violet-50 text-violet-700 border-violet-100",
    },
    {
      label: "Delivered",
      value: orderStats?.deliveredOrders ?? 0,
      badge: "bg-emerald-50 text-emerald-700 border-emerald-100",
    },
    {
      label: "Cancelled",
      value: orderStats?.cancelOrders ?? 0,
      badge: "bg-rose-50 text-rose-700 border-rose-100",
    },
  ];

  const userBreakdown = [
    {
      label: "Total Users",
      value: userStats?.totalUsers ?? 0,
      badge: "bg-purple-50 text-purple-700 border-purple-100",
    },
    {
      label: "Active",
      value: userStats?.activeUser ?? 0,
      badge: "bg-emerald-50 text-emerald-700 border-emerald-100",
    },
    {
      label: "Closed",
      value: userStats?.closedUser ?? 0,
      badge: "bg-rose-50 text-rose-700 border-rose-100",
    },
    {
      label: "Suspended",
      value: userStats?.suspendedUser ?? 0,
      badge: "bg-amber-50 text-amber-700 border-amber-100",
    },
    {
      label: "Today Reg.",
      value: userStats?.todayRegistration ?? 0,
      badge: "bg-blue-50 text-blue-700 border-blue-100",
    },
    {
      label: "Monthly Reg.",
      value: userStats?.monthlyRegistration ?? 0,
      badge: "bg-indigo-50 text-indigo-700 border-indigo-100",
    },
  ]

  
  
  return (
      <div className="space-y-6 pb-20">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Admin Dashboard
            </h1>
            <p className="text-sm text-gray-500">
              Revenue, orders, users aur low-stock alerts ka live overview
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-60 transition-colors self-start sm:self-auto"
          >
            <FiRefreshCw
              className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
            />
            {loading ? "Refreshing..." : "Refresh Stats"}
          </button>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center justify-between gap-3">
            <span className="text-sm">{error}</span>
            <button
              type="button"
              onClick={handleRefresh}
              className="text-sm font-semibold underline shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        {/* KPI Stat Cards */}
        {loading && !hasAnyStats ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="h-28 bg-gray-200 rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Total Revenue"
              value={formatCurrency(revenueStats?.totalRevenueData)}
              colorClass="bg-emerald-50 text-emerald-600"
              icon={<FaRupeeSign className="w-5 h-5" />}
            />

            <StatCard
              title="Total Orders"
              value={orderStats?.totalOrders ?? 0}
              colorClass="bg-blue-50 text-blue-600"
              icon={<FiPackage className="w-5 h-5" />}
            />

            <StatCard
              title="Total Users"
              value={userStats?.totalUsers ?? 0}
              colorClass="bg-purple-50 text-purple-600"
              icon={<FiUsers className="w-5 h-5" />}
            />

            <StatCard
              title="Low Stock Alerts"
              value={lowStockProducts?.length ?? 0}
              colorClass="bg-amber-50 text-amber-600"
              icon={<FiAlertTriangle className="w-5 h-5" />}
            />
          </div>
        )}

        {/* Revenue Statistics Breakdown */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <span className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
              <FaRupeeSign className="w-4 h-4" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-gray-900">
                Revenue Statistics Breakdown
              </h2>
              <p className="text-xs text-gray-500">
                Overall, today aur monthly revenue summary
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {revenueBreakdown.map((item) => (
              <div
                key={item.label}
                className={`rounded-lg border p-3 ${item.badge}`}
              >
                <p className="text-xs font-medium opacity-80">{item.label}</p>
                <p className="text-xl font-bold mt-1">{item.value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Order Statistics Breakdown */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-lg bg-blue-50 text-blue-600">
                <FiPackage className="w-4 h-4" />
              </span>
              <div>
                <h2 className="text-base font-semibold text-gray-900">
                  Order Statistics Breakdown
                </h2>
                <p className="text-xs text-gray-500">
                  Timeframe aur fulfillment status ke hisab se orders
                </p>
              </div>
            </div>
            <Link
              to="/admin/orders"
              className="text-sm font-medium text-blue-600 hover:underline self-start sm:self-auto"
            >
              Manage Orders
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {orderBreakdown.map((item) => (
              <div
                key={item.label}
                className={`rounded-lg border p-3 ${item.badge}`}
              >
                <p className="text-xs font-medium opacity-80">{item.label}</p>
                <p className="text-xl font-bold mt-1">{item.value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* User Statistics Breakdown */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-lg bg-purple-50 text-purple-600">
                <FiUsers className="w-4 h-4" />
              </span>
              <div>
                <h2 className="text-base font-semibold text-gray-900">
                  User Statistics Breakdown
                </h2>
                <p className="text-xs text-gray-500">
                  Registrations, active accounts aur status distribution
                </p>
              </div>
            </div>
            <Link
              to="/admin/users"
              className="text-sm font-medium text-blue-600 hover:underline self-start sm:self-auto"
            >
              Manage Users
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {userBreakdown.map((item) => (
              <div
                key={item.label}
                className={`rounded-lg border p-3 ${item.badge}`}
              >
                <p className="text-xs font-medium opacity-80">{item.label}</p>
                <p className="text-xl font-bold mt-1">{item.value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Orders + Low Stock Section */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2">
            <RecentOrdersTable orders={recentOrders || []} loading={loading} />
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-base font-semibold text-gray-900">
                Low Stock Products
              </h2>
              <Link
                to="/admin/products"
                className="text-sm font-medium text-blue-600 hover:underline"
              >
                Manage
              </Link>
            </div>

            {!lowStockProducts || lowStockProducts.length === 0 ? (
              <p className="p-6 text-sm text-gray-500 text-center">
                No low-stock products right now.
              </p>
            ) : (
              <div className="divide-y divide-gray-100">
                {lowStockProducts.slice(0, 6).map((product) => (
                  <div
                    key={product._id}
                    className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-gray-50"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {product.images?.[0]?.url && (
                        <img
                          src={product.images[0].url}
                          alt={product.name}
                          className="w-10 h-10 rounded-md object-cover border border-gray-200 shrink-0"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {product.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {formatCurrency(product.price)}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full shrink-0 ${
                        product.stock <= 2
                          ? "bg-red-100 text-red-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {product.stock} left
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
  )
}

export default AdminDashboard;