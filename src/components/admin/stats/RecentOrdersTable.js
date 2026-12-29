import { Link } from "react-router-dom";
import { useState } from "react";


const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(amount || 0)


  const getStatusBadge = (status) => {
  const s = (status || "").toLowerCase()
  if (s === "delivered") return "bg-green-100 text-green-700"
  if (s === "shipped" || s === "out for delivery") {
    return "bg-blue-100 text-blue-700"
  }
  if (s === "cancelled") return "bg-red-100 text-red-700"
  return "bg-amber-100 text-amber-700"
}






const RecentOrdersTable = ({ orders = [], loading = false }) => { 
    const[copiedId, setCopiedId] = useState(null)

    const handleCopyId = async (id) => {
        if (!id) return;
        try {
            await navigator.clipboard.writeText(String(id)) 
            setCopiedId(id)
            setTimeout(() => {
                setCopiedId((prev) => (prev === id ? null : prev))
            },1500)
        } catch (err) {
            console.error("Copy failed:", err)
        }
    }
  
    if (loading) {
        return (
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm space-y-3 animate-pulse">
            <div className="h-5 w-36 bg-gray-200 rounded" />
            {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-11 bg-gray-100 rounded" />
            ))}
        </div>
        )
    }



  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
        <h2 className="text-base font-semibold text-gray-900">
          Recent Orders
        </h2>
        <Link
          to="/admin/orders"
          className="text-sm font-medium text-blue-600 hover:underline"
        >
          View All
        </Link>
      </div>

      {!orders || orders.length === 0 ? (
        <p className="p-6 text-sm text-gray-500 text-center">
          No recent orders found.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-xs uppercase text-gray-500 border-b border-gray-100">
                <th className="py-3 px-4">Order ID</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {orders.slice(0, 6).map((order) => (
                <tr key={order._id} className="hover:bg-gray-50">
                    <td className="py-3 px-4 font-mono text-xs text-gray-700">
                        <div className="flex items-center gap-2">
                            <span className="select-all">{order._id}</span>
                            <button
                            type="button"
                            onClick={() => handleCopyId(order._id)}
                            className="w-16 shrink-0 text-center text-[11px] px-1.5 py-0.5 rounded bg-gray-100 hover:bg-gray-200 text-gray-600"
                            title="Copy Order ID"
                            >
                            {copiedId === order._id ? "Copied!" : "Copy"}
                            </button>
                        </div>
                    </td>
                  <td className="py-3 px-4 font-medium text-gray-900">
                    {order?.user?.firstName || order?.user?.lastName
                      ? `${order.user.firstName || ""} ${order.user.lastName || ""}`.trim()
                      : order?.shippingAddress?.fullName || "Customer"}
                  </td>
                  <td className="py-3 px-4 font-semibold text-gray-900">
                    {formatCurrency(order.totalPrice ?? order.totalAmount)}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${getStatusBadge(
                        order.orderStatus || order.status
                      )}`}
                    >
                      {order.orderStatus || order.status || "Pending"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default RecentOrdersTable;