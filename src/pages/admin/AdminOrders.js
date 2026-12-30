import { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { FiCopy, FiCheck, FiRefreshCw, FiEye, FiTruck, FiRotateCcw, FiChevronDown, FiX } from "react-icons/fi";
import OrderDetailsModal from "../../components/admin/orders/OrderDetailsModal";
import ShipmentModal from "../../components/admin/orders/ShipmentModal";
import { fetchAllOrders } from "../../services/operations/Admin/adminOrderAPI";
import {
  ORDER_FILTER_OPTIONS,
  setOrderPage,
  setOrderStatusFilter,
  resetOrderFilters,
  clearSelectedOrder
} from "../../redux/slices/Admin/adminOrderSlice";

const AdminOrders = () => {
  const dispatch = useDispatch()
  const [searchParams, setSearchParams] = useSearchParams()
  const { token } = useSelector((state) => state.auth || {})
  const {
    orders = [],
    pagination = {},
    filters = {},
    loading = false,
    error = null
  } = useSelector((state) => state.adminOrder || {})

  const orderStatus = filters?.orderStatus || "All"
  const currentPage = pagination?.currentPage || 1
  const totalPages = pagination?.totalPages || 1
  const limit = pagination?.limit || 10

  const [searchTerm, setSearchTerm] = useState("")
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false)
  const [copiedId, setCopiedId] = useState(null)
  const [detailsOrderId, setDetailsOrderId] = useState(null)
  const [shipmentOrderId, setShipmentOrderId] = useState(null)

  const handledUrlOrderIdRef = useRef(null)

  const loadOrders = (
    targetPage = currentPage,
    targetStatus = orderStatus,
    targetLimit = limit
  ) => {
    if (!token) return
    dispatch(
      fetchAllOrders(token, {
        page: targetPage,
        limit: targetLimit,
        orderStatus: targetStatus
      })
    )
  }

  useEffect(() => {
    loadOrders(currentPage, orderStatus, limit)
  }, [token, currentPage, orderStatus, limit])

  useEffect(() => {
    const orderIdFromUrl = searchParams.get("orderId")?.trim()
    if (!orderIdFromUrl) {
      handledUrlOrderIdRef.current = null
      return
    }
    if (handledUrlOrderIdRef.current === orderIdFromUrl) return
    handledUrlOrderIdRef.current = orderIdFromUrl
    setDetailsOrderId(orderIdFromUrl)
  }, [searchParams])

  const clearOrderIdFromUrl = () => {
    if (!searchParams.get("orderId")) return
    const nextParams = new URLSearchParams(searchParams)
    nextParams.delete("orderId")
    setSearchParams(nextParams, { replace: true })
  }

  const handleCloseDetailsModal = () => {
    handledUrlOrderIdRef.current = null
    dispatch(clearSelectedOrder())
    setDetailsOrderId(null)
    clearOrderIdFromUrl()
  }

  const fallbackDetailsOrder = useMemo(
    () => orders.find((o) => (o._id || o.id) === detailsOrderId) || null,
    [orders, detailsOrderId]
  )

  const shipmentOrder = useMemo(
    () => orders.find((o) => (o._id || o.id) === shipmentOrderId) || null,
    [orders, shipmentOrderId]
  )

  const filteredOrders = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    if (!q) return orders
    return orders.filter((order) => {
      const id = String(order._id || order.id || "").toLowerCase()
      const fullName = `${order.user?.firstName || ""} ${order.user?.lastName || ""}`.trim()
      const name = String(
        fullName || order.user?.name || order.shippingAddress?.fullName || ""
      ).toLowerCase()
      const awb = String(order.awbCode || "").toLowerCase()
      return id.includes(q) || name.includes(q) || awb.includes(q)
    })
  }, [orders, searchTerm])

  const handleCopy = async (id) => {
    if (!id) return
    try {
      await navigator.clipboard.writeText(String(id))
      setCopiedId(id)
      setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev))
      }, 1500)
    } catch {
      setCopiedId(null)
    }
  }

  const getCustomerName = (order) => {
    const fullName = `${order?.user?.firstName || ""} ${order?.user?.lastName || ""}`.trim()
    return fullName || order?.user?.name || order?.shippingAddress?.fullName || "Customer"
  }

  const getStatusBadgeClass = (status) => {
    if (status === "Cancelled") return "bg-red-50 text-red-700"
    if (status === "Delivered") return "bg-emerald-50 text-emerald-700"
    return "bg-blue-50 text-blue-700"
  }

  const renderShipmentBadge = (order, isMobile = false) => {
    const isCancelled = order.orderStatus === "Cancelled"
    const isDelivered = order.orderStatus === "Delivered"
    const hasShipment = Boolean(
      order.shipmentId || order.shiprocketOrderId || order.awbCode
    )
    const extraClass = isMobile ? "inline-block max-w-full truncate" : ""

    if (isCancelled) {
      return (
        <span className={`${extraClass} rounded-full bg-red-100 px-2.5 py-0.5 font-medium text-red-700`}>
          Cancelled
        </span>
      )
    }
    if (isDelivered) {
      return (
        <span className={`${extraClass} rounded-full bg-emerald-100 px-2.5 py-0.5 font-medium text-emerald-800`}>
          Delivered
        </span>
      )
    }
    if (hasShipment) {
      return (
        <span className={`${extraClass} rounded-full bg-green-100 px-2.5 py-0.5 font-medium text-green-800`}>
          {order.awbCode || "Created"}
        </span>
      )
    }
    return <span className="text-gray-400">Pending</span>
  }

  return (
    <>
      <div className="mx-auto w-full min-w-0 max-w-7xl space-y-4 px-2 pb-20 sm:space-y-5 sm:px-4">
        {/* Top Bar */}
        <div className="flex flex-col gap-4 rounded-xl border bg-white px-5 py-4 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-5">
          <div className="min-w-0 space-y-1.5 pl-0.5">
            <h1 className="text-xl font-bold tracking-normal text-gray-900 sm:text-2xl">
              Orders
            </h1>
            <p className="text-xs leading-relaxed text-gray-500 sm:text-sm">
              View order details, update statuses, and create shipments.
            </p>
          </div>

          <div className="flex w-full shrink-0 items-center gap-2.5 sm:w-auto">
            <button
              type="button"
              onClick={() => {
                setSearchTerm("")
                setMobileFilterOpen(false)
                dispatch(resetOrderFilters())
              }}
              className="inline-flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 sm:flex-initial sm:text-sm"
            >
              <FiRotateCcw className="shrink-0" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              onClick={() => loadOrders(currentPage, orderStatus, limit)}
              disabled={loading}
              className="inline-flex min-w-0 flex-1 items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 sm:flex-initial sm:text-sm"
            >
              <FiRefreshCw className={`shrink-0 ${loading ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Status Filter & Search */}
        <div className="flex w-full min-w-0 flex-col gap-3 rounded-xl border bg-white p-3.5 sm:p-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Mobile Custom Dropdown */}
          <div className="relative w-full min-w-0 sm:hidden">
            <button
              type="button"
              onClick={() => setMobileFilterOpen((prev) => !prev)}
              className="flex w-full items-center justify-between rounded-lg border bg-gray-50 px-3 py-2.5 text-sm font-medium text-gray-800"
            >
              <span className="truncate">
                {orderStatus === "All" ? "All Orders" : orderStatus}
              </span>
              <FiChevronDown
                className={`shrink-0 transition-transform ${
                  mobileFilterOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {mobileFilterOpen && (
              <div className="mt-1.5 w-full rounded-lg border bg-white p-1 shadow-sm">
                {ORDER_FILTER_OPTIONS.map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => {
                      dispatch(setOrderStatusFilter(tab))
                      setMobileFilterOpen(false)
                    }}
                    className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm ${
                      orderStatus === tab
                        ? "bg-gray-900 font-medium text-white"
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    <span>{tab === "All" ? "All Orders" : tab}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Desktop / Tablet Tabs */}
          <div className="hidden flex-wrap gap-1.5 sm:flex">
            {ORDER_FILTER_OPTIONS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => dispatch(setOrderStatusFilter(tab))}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                  orderStatus === tab
                    ? "bg-gray-900 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="relative w-full min-w-0 lg:w-72">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search Order ID, Customer, AWB..."
              aria-label="Search Order ID, Customer, AWB"
              className="w-full min-w-0 rounded-lg border py-2 pl-3.5 text-xs text-gray-800 placeholder:text-[11px] focus:border-gray-400 focus:outline-none sm:text-sm sm:placeholder:text-sm lg:py-1.5"
              style={{ paddingRight: searchTerm ? "2.1rem" : "0.875rem" }}
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-gray-400 hover:text-gray-600"
              >
                <FiX className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="flex flex-col gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between">
            <span className="break-words">{error}</span>
            <button
              type="button"
              onClick={() => loadOrders(currentPage, orderStatus, limit)}
              className="shrink-0 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700"
            >
              Retry
            </button>
          </div>
        )}

        {/* Mobile Card View */}
        <div className="space-y-3 md:hidden">
          {loading && orders.length === 0 ? (
            <div className="rounded-xl border bg-white p-6 text-center text-sm text-gray-500">
              Loading orders...
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="rounded-xl border bg-white p-6 text-center text-sm text-gray-500">
              No orders found.
            </div>
          ) : (
            filteredOrders.map((order) => {
              const id = order._id || order.id
              const isCancelled = order.orderStatus === "Cancelled"
              const isDelivered = order.orderStatus === "Delivered"
              const isOrderLocked = isCancelled || isDelivered
              const hasShipment = Boolean(
                order.shipmentId || order.shiprocketOrderId || order.awbCode
              )

              return (
                <div
                  key={id}
                  className="w-full min-w-0 space-y-3 rounded-xl border bg-white p-4 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-medium uppercase text-gray-400">
                        Order ID
                      </p>
                      <div className="mt-0.5 flex min-w-0 items-center gap-1.5 font-mono text-xs text-gray-800">
                        <span className="overflow-x-auto whitespace-nowrap" title={id}>
                          {id}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(id)}
                          className="shrink-0 rounded p-1 text-gray-500 hover:bg-gray-100"
                          title="Copy Order ID"
                        >
                          {copiedId === id ? (
                            <FiCheck className="text-green-600" />
                          ) : (
                            <FiCopy />
                          )}
                        </button>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${getStatusBadgeClass(
                        order.orderStatus
                      )}`}
                    >
                      {order.orderStatus || "Processing"}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 border-y py-2.5 text-xs">
                    <div className="min-w-0">
                      <p className="text-gray-400">Customer</p>
                      <p className="mt-0.5 truncate font-medium text-gray-800">
                        {getCustomerName(order)}
                      </p>
                    </div>
                    <div className="min-w-0">
                      <p className="text-gray-400">Amount</p>
                      <p className="mt-0.5 font-semibold text-gray-900">
                        ₹{order.totalPrice ?? order.totalAmount ?? 0}
                      </p>
                    </div>
                    <div className="col-span-2 min-w-0">
                      <p className="text-gray-400">Shipment</p>
                      <div className="mt-0.5">{renderShipmentBadge(order, true)}</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setDetailsOrderId(id)}
                      className="inline-flex w-full min-w-0 items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50"
                    >
                      <FiEye className="shrink-0" />
                      <span className="truncate">Details</span>
                    </button>
                    <button
                      type="button"
                      disabled={hasShipment || isOrderLocked}
                      onClick={() => setShipmentOrderId(id)}
                      className="inline-flex w-full min-w-0 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-2.5 py-2 text-xs font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-emerald-600/40 disabled:text-white/90"
                    >
                      <FiTruck className="shrink-0" />
                      <span className="truncate">
                        {hasShipment
                          ? "Shipment Created"
                          : isCancelled
                          ? "Cancelled"
                          : isDelivered
                          ? "Delivered"
                          : "Create Shipment"}
                      </span>
                    </button>
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* Desktop Table View */}
        <div className="hidden overflow-x-auto rounded-xl border bg-white md:block">
          <table className="w-full min-w-[980px] divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50 text-left text-xs font-semibold uppercase text-gray-600">
              <tr>
                <th className="px-4 py-3 whitespace-nowrap">Order ID</th>
                <th className="px-4 py-3 whitespace-nowrap">Customer</th>
                <th className="px-4 py-3 whitespace-nowrap">Amount</th>
                <th className="px-4 py-3 whitespace-nowrap">Status</th>
                <th className="px-4 py-3 whitespace-nowrap">Shipment</th>
                <th className="px-4 py-3 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading && orders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                    Loading orders...
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                    No orders found.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const id = order._id || order.id
                  const isCancelled = order.orderStatus === "Cancelled"
                  const isDelivered = order.orderStatus === "Delivered"
                  const isOrderLocked = isCancelled || isDelivered
                  const hasShipment = Boolean(
                    order.shipmentId || order.shiprocketOrderId || order.awbCode
                  )

                  return (
                    <tr key={id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-mono text-xs whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <span title={id}>{id}</span>
                          <button
                            type="button"
                            onClick={() => handleCopy(id)}
                            className="shrink-0 rounded p-1 text-gray-500 hover:bg-gray-200"
                            title="Copy Order ID"
                          >
                            {copiedId === id ? (
                              <FiCheck className="text-green-600" />
                            ) : (
                              <FiCopy />
                            )}
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-800 whitespace-nowrap capitalize">
                        {getCustomerName(order)}
                      </td>
                      <td className="px-4 py-3 font-medium text-gray-900 whitespace-nowrap">
                        ₹{order.totalPrice ?? order.totalAmount ?? 0}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${getStatusBadgeClass(
                            order.orderStatus
                          )}`}
                        >
                          {order.orderStatus || "Processing"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs whitespace-nowrap">
                        {renderShipmentBadge(order, false)}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="ml-auto grid w-[260px] grid-cols-[96px_156px] items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setDetailsOrderId(id)}
                            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100"
                          >
                            <FiEye className="shrink-0" />
                            <span>Details</span>
                          </button>
                          <button
                            type="button"
                            disabled={hasShipment || isOrderLocked}
                            onClick={() => setShipmentOrderId(id)}
                            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-emerald-600/40 disabled:text-white/90"
                          >
                            <FiTruck className="shrink-0" />
                            <span className="truncate">
                              {hasShipment
                                ? "Shipment Created"
                                : isCancelled
                                ? "Cancelled"
                                : isDelivered
                                ? "Delivered"
                                : "Create Shipment"}
                            </span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-end">
            <button
              type="button"
              disabled={currentPage <= 1 || loading}
              onClick={() => dispatch(setOrderPage(Math.max(1, currentPage - 1)))}
              className="rounded-lg border bg-white px-3 py-1.5 text-sm disabled:opacity-50"
            >
              Prev
            </button>
            <span className="text-sm text-gray-600">
              Page {currentPage} of {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPage >= totalPages || loading}
              onClick={() =>
                dispatch(setOrderPage(Math.min(totalPages, currentPage + 1)))
              }
              className="rounded-lg border bg-white px-3 py-1.5 text-sm disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}
      </div>

      <OrderDetailsModal
        token={token}
        orderId={detailsOrderId}
        fallbackOrder={fallbackDetailsOrder}
        onClose={handleCloseDetailsModal}
        onOpenShipment={(ord) => {
          handledUrlOrderIdRef.current = null
          setDetailsOrderId(null)
          clearOrderIdFromUrl()
          setShipmentOrderId(ord._id || ord.id)
        }}
      />

      <ShipmentModal
        token={token}
        order={shipmentOrder}
        onClose={() => setShipmentOrderId(null)}
      />
    </>
  )
}

export default AdminOrders;