import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getAllOrders } from '../services/operations/orderAPI';
import { FiSearch, FiPackage, FiX } from 'react-icons/fi';
import { FaArrowLeft } from "react-icons/fa6"
import OrderItemCard from '../components/order/OrderItemCard';
import OrderSkeleton from '../components/order/OrderSkeleton';
import { useNavigate } from 'react-router-dom';

const MyOrders = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const { token } = useSelector((state) => state.auth)
  const { orders, loading } = useSelector((state) => state.order || { orders: [] })
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    if (token) {
      dispatch(getAllOrders(token))
    }
  }, [token, dispatch])

  const filteredOrders = useMemo(() => {
    if (!Array.isArray(orders)) return []
    const query = searchQuery.trim().toLowerCase()
    if (!query) return orders

    return orders.filter((order) => {
      const orderId = String(order?._id || order?.id || "").toLowerCase()
      const orderNumber = String(order?.orderNumber || "").toLowerCase()
      const status = String(order?.orderStatus || order?.status || "").toLowerCase()

      const items = Array.isArray(order?.items)
        ? order.items
        : Array.isArray(order?.orderItems)
          ? order.orderItems
          : Array.isArray(order?.products)
            ? order.products
            : []

      const matchesItem = items.some((item) => {
        const productName = String(
          item?.product?.name ||
            item?.product?.title ||
            item?.name ||
            item?.title ||
            ""
        ).toLowerCase()
        return productName.includes(query)
      })

      return (
        orderId.includes(query) ||
        orderNumber.includes(query) ||
        status.includes(query) ||
        matchesItem
      )
    })
  }, [orders, searchQuery])

  const hasOrders = Array.isArray(orders) && orders.length > 0

  
  
  
  
  return (
    <div className="w-full max-w-xl mx-auto min-h-screen bg-gray-50 pb-24 sm:pb-20">
      <div className="bg-white sticky top-0 z-30 px-3 sm:px-4 py-2.5 sm:py-3 border-b border-gray-200 space-y-2.5 sm:space-y-3">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Go back"
            className="text-gray-800 p-1 -ml-1 rounded-lg hover:bg-gray-100 cursor-pointer shrink-0"
          >
            <FaArrowLeft className="text-gray-600 text-xs sm:text-sm" />
          </button>
          <h1 className="text-base sm:text-lg font-bold text-gray-800 truncate">
            My Orders
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search order ID or product..."
              aria-label="Search orders by ID or product name"
              className="w-full bg-gray-100 text-gray-800 text-xs sm:text-sm placeholder:text-[11px] sm:placeholder:text-sm rounded-xl pl-8 sm:pl-9 pr-8 py-2 border border-gray-200 focus:outline-none focus:border-blue-500 transition-colors"
            />
            <FiSearch className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-400 absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="text-gray-400 hover:text-gray-600 p-1 absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                <FiX className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="p-2.5 sm:p-3 space-y-2.5 sm:space-y-3">
        {loading ? (
          <OrderSkeleton />
        ) : !hasOrders ? (
          <div className="bg-white rounded-2xl p-6 sm:p-10 text-center border border-gray-200 mt-4 sm:mt-6 shadow-sm">
            <FiPackage className="w-9 h-9 sm:w-10 sm:h-10 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-600 text-sm font-semibold">No orders found!</p>
            <p className="text-gray-400 text-xs mt-1">
              When you place orders, they will appear here.
            </p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="bg-white rounded-2xl p-6 sm:p-10 text-center border border-gray-200 mt-4 sm:mt-6 shadow-sm">
            <FiSearch className="w-9 h-9 sm:w-10 sm:h-10 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-600 text-sm font-semibold">
              No matching orders!
            </p>
            <p className="text-gray-400 text-xs mt-1">
              Try another order ID or product name.
            </p>
          </div>
        ) : (
          filteredOrders.map((order) => (
            <OrderItemCard
              key={order._id || order.id}
              order={order}
            />
          ))
        )}
      </div>
    </div>
  )
}

export default MyOrders;