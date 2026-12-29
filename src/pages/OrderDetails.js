import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import OrderDetailsSkeleton from "../components/order/OrderDetailsSkeleton";
import {
  FiStar,
  FiCheckCircle,
  FiEdit3,
  FiTrash2,
  FiArrowLeft,
} from "react-icons/fi";
import { toast } from "react-toastify";
import ConfirmModal from "../components/common/ConfirmModal";
import { io } from "socket.io-client";
import {
  getOrderDetails,
  cancelOrder,
  getLiveTrackingDetails,
  getLiveOrderStatus,
  downloadInvoice,
} from "../services/operations/orderAPI";
import {
  createRatingReview,
  updateRatingReview,
  removeRatingReview,
} from "../services/operations/ratingAPI";

const STEPS = ["Processing", "Shipped", "Out for delivery", "Delivered"]
const CANCELLED_STEPS = ["Processing", "Cancelled"]

const getStepIndex = (status = "") => {
  const s = String(status).toLowerCase().trim()
  if (s.includes("cancel")) return 1
  if (s.includes("deliver") && !s.includes("out for")) return 3
  if (s.includes("out for")) return 2
  if (s.includes("ship") || s.includes("transit")) return 1
  return 0
}

// get the live order status from the API response and normalize it to a standard format
const extractLiveStatus = (res, fallbackStatus = "") => {
  const raw = res?.data?.orderStatus || ""

  const normalized = String(raw || "").trim().toLowerCase()
  if (!normalized) return fallbackStatus

  if (normalized.includes("cancel")) return "Cancelled"
  if (normalized.includes("deliver") && !normalized.includes("out for")) {
    return "Delivered"
  }
  if (normalized.includes("out for") || normalized.includes("out_for_delivery")) {
    return "Out for delivery"
  }
  if (normalized.includes("ship") || normalized.includes("transit")) {
    return "Shipped"
  }
  if (
    normalized.includes("process") ||
    normalized.includes("new") ||
    normalized.includes("pickup")
  ) {
    return "Processing"
  }

  return String(raw).trim()
}

const formatDate = (dateString) => {
  if (!dateString) return "Soon"
  const options = { day: "numeric", month: "short", year: "numeric" }
  return new Date(dateString).toLocaleDateString("en-IN", options)
}

const getLabelForStar = (val) =>
  val === 1
    ? "Bad"
    : val === 2
    ? "Not Good"
    : val === 3
    ? "Average"
    : val === 4
    ? "Good"
    : val === 5
    ? "Excellent"
    : "Tap to rate"

const OrderDetails = () => {
  const { orderId } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const dispatch = useDispatch()

  const { token } = useSelector((state) => state.auth || {})
  const { loading: ratingLoading } = useSelector((state) => state.rating || {})
  const { loading } = useSelector((state) => state.order || {})

  const incomingReview = location.state?.reviewState || {}
  const hasIncomingReview = Boolean(
    Number(incomingReview?.rating) > 0 &&
      String(incomingReview?.comment || "").trim().length > 0
  )

  const [order, setOrder] = useState(location.state?.order || null)
  const [showTracking, setShowTracking] = useState(false)
  const [liveTracking, setLiveTracking] = useState(null)
  const [trackingLoading, setTrackingLoading] = useState(false)
  const [invoiceLoading, setInvoiceLoading] = useState(false)
  const [cancellingOrder, setCancellingOrder] = useState(false)
  const [showCancelModal, setShowCancelModal] = useState(false)

  const [rating, setRating] = useState(
    hasIncomingReview ? Number(incomingReview.rating) : 0
  )
  const [comment, setComment] = useState(
    hasIncomingReview ? String(incomingReview.comment) : ""
  )
  const [isSubmitted, setIsSubmitted] = useState(
    hasIncomingReview ? Boolean(incomingReview.isSubmitted ?? true) : false
  )
  const [isEditing, setIsEditing] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)

  const [ratingText, setRatingText] = useState(
    hasIncomingReview
      ? incomingReview.ratingText || getLabelForStar(Number(incomingReview.rating))
      : "Tap to rate"
  )

  // order details fetching function
  const loadOrder = async () => {
    if (!orderId || typeof getOrderDetails !== "function") return null
    const res = await dispatch(getOrderDetails(orderId, token))
    const fetchedOrder = res?.data?.order || res?.order
    if (!fetchedOrder) return null

    setOrder((prev) => ({
      ...(prev || {}),
      ...fetchedOrder,
    }))

    const firstItem = fetchedOrder?.items?.[0] || {}
    const dbRating = Number(firstItem?.rating) || 0
    const dbComment = String(firstItem?.comment || "")

    if (dbRating > 0 && dbComment.trim().length > 0) {
      setRating(dbRating)
      setComment(dbComment)
      setIsSubmitted(true)
      setRatingText(getLabelForStar(dbRating))
    }

    return fetchedOrder
  }

  useEffect(() => {
    loadOrder()
  }, [orderId, token])

  useEffect(() => {
    if (typeof io !== "function" || !orderId) return
    const socketUrl = process.env.REACT_APP_SOCKET_URL || ""
    if (!socketUrl) return

    const socket = io(socketUrl)
    socket.on("orderStatusUpdated", (data) => {
      if (String(data?.orderId) === String(orderId)) {
        setOrder((prev) =>
          prev ? { ...prev, orderStatus: data.orderStatus } : prev
        )
      }
    })

    return () => {
      socket.off("orderStatusUpdated")
      socket.disconnect()
    }
  }, [orderId])

  // fetch the live order status and update the order state if it has changed
  const handleFetchOrderStatus = async (targetOrder = order) => {
    const currentId = targetOrder?._id || targetOrder?.orderId || orderId
    const currentStatus = targetOrder?.orderStatus || "Processing"

    if (!currentId || typeof getLiveOrderStatus !== "function") {
      return currentStatus
    }

    try {
      const statusRes = await dispatch(getLiveOrderStatus(currentId, token))
      const resolvedStatus = extractLiveStatus(statusRes, currentStatus)

      if (resolvedStatus && resolvedStatus !== currentStatus) {
        setOrder((prev) =>
          prev ? { ...prev, orderStatus: resolvedStatus } : prev
        )
      }

      return resolvedStatus
    } catch (error) {
      console.error("Failed to fetch live order status:", error)
      return currentStatus
    }
  }

  useEffect(() => {
    if (!orderId || !token) return

    const syncLiveStatus = async () => {
      await handleFetchOrderStatus(order)
    }

    syncLiveStatus()
  }, [orderId, token])

  // Track Order button click handler to toggle tracking view and fetch live tracking details
  const handleTrackOrder = async () => {
    const next = !showTracking
    setShowTracking(next)
    if (!next) return

    const latestOrder = (await loadOrder()) || order
    const awb = latestOrder?.awbCode
    if (!awb || typeof getLiveTrackingDetails !== "function") return

    setTrackingLoading(true)
    try {
      const res = await dispatch(getLiveTrackingDetails(awb, token))
      const data =
        res?.data?.liveTracking ||
        res?.liveTracking ||
        res?.trackingData ||
        null
      if (data) setLiveTracking(data)
    } finally {
      setTrackingLoading(false)
    }
  }

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1)
    } else {
      navigate("/orders")
    }
  }

  const handleDownloadInvoice = async () => {
    const id = order?._id || orderId
    if (!id || typeof downloadInvoice !== "function") return

    try {
      setInvoiceLoading(true)
      const res = await dispatch(downloadInvoice(id, token))

      if (!res || !res.data || (res.status && res.status >= 400)) {
        toast.error("Failed to download invoice.")
        return
      }

      const blob = new Blob([res.data], { type: "application/pdf" })
      const url = window.URL.createObjectURL(blob)

      const a = document.createElement("a")
      a.href = url
      a.download = `invoice-${id}.pdf`
      document.body.appendChild(a)
      a.click()
      a.remove()

      setTimeout(() => {
        window.URL.revokeObjectURL(url)
      }, 1000)
    } catch (error) {
      console.error("Failed to download invoice:", error)
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to download invoice."
      )
    } finally {
      setInvoiceLoading(false)
    }
  }

  // Cancel Order confirmation handler
  const handleConfirmCancelOrder = async () => {
    const id = order?._id || orderId
    if (!id || typeof cancelOrder !== "function") {
      setShowCancelModal(false)
      return
    }

    try {
      setCancellingOrder(true)
      const res = await dispatch(cancelOrder(id, token))

      if (!res || res?.data?.success === false) {
        toast.error(res?.data?.message || "Failed to cancel order.")
        return
      }

      const updatedOrder = res?.data?.data || res?.data?.order
      setOrder((prev) =>
        prev
          ? {
              ...prev,
              ...(updatedOrder || {}),
              orderStatus: updatedOrder?.orderStatus || "Cancelled",
            }
          : prev
      )

      toast.success(res?.data?.message || "Order cancelled successfully!")
      setShowCancelModal(false)
      await loadOrder()
    } catch (error) {
      console.error("Failed to cancel order:", error)
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to cancel order."
      )
    } finally {
      setCancellingOrder(false)
      setShowCancelModal(false)
    }
  }

  const firstItem = order?.items?.[0] || {}
  const productId =
    firstItem?.product?._id ||
    firstItem?.productId?._id ||
    firstItem?.productId

  const handleStarClick = (selectedStar) => {
    if (isSubmitted && !isEditing) return
    setRating(selectedStar)
    setRatingText(getLabelForStar(selectedStar))
  }

  const handleSubmitReview = async () => {
    if (rating === 0 || !comment.trim()) return
    if (!productId) {
      toast.error("Product ID not found!")
      return
    }

    const ratingData = { rating, comment }
    try {
      let res
      if (isEditing && typeof updateRatingReview === "function") {
        res = await dispatch(updateRatingReview(productId, ratingData, token))
      } else if (typeof createRatingReview === "function") {
        res = await dispatch(createRatingReview(productId, ratingData, token))
      }

      if (res) {
        setIsSubmitted(true)
        setIsEditing(false)
        setRatingText(getLabelForStar(rating))
        toast.success(
          isEditing
            ? "Review updated successfully!"
            : "Review submitted successfully!"
        )
      }
    } catch {
      toast.error("Failed to save review.")
    }
  }

  const handleConfirmDelete = async () => {
    if (!productId || typeof removeRatingReview !== "function") {
      setShowDeleteModal(false)
      return
    }
    try {
      const res = await dispatch(removeRatingReview(productId, token))
      if (res) {
        setIsSubmitted(false)
        setIsEditing(false)
        setRating(0)
        setComment("")
        setRatingText("Tap to rate")
        toast.success("Review deleted successfully!")
      }
    } catch {
      toast.error("Something went wrong while deleting.")
    } finally {
      setShowDeleteModal(false)
    }
  }

  const items = order?.items || []
  const addr = order?.shippingAddress || {}
  const normalizedStatus = String(order?.orderStatus || "").trim().toLowerCase()
  const isCancelled = normalizedStatus === "cancelled"
  const isDelivered = normalizedStatus === "delivered"
  const canCancelOrder = normalizedStatus === "processing"
  const refundId = order?.refundId || order?.refund_id || ""

  const activeSteps = isCancelled ? CANCELLED_STEPS : STEPS
  const stepIndex = getStepIndex(order?.orderStatus)

  const isFormValid = rating > 0 && comment.trim().length > 0
  const activities =
    liveTracking?.tracking_data?.shipment_track_activities ||
    liveTracking?.shipment_track_activities ||
    []

  const itemsTotal = items.reduce(
    (sum, item) =>
      sum +
      Number(item?.priceAtPurchase || item?.price || item?.product?.price || 0) *
        Number(item?.quantity || 1),
    0
  )

  const totalAmount = Number(order?.totalAmount ?? itemsTotal)
  const deliveryCharge =
    totalAmount > itemsTotal
      ? totalAmount - itemsTotal
      : itemsTotal > 0 && itemsTotal < 500
      ? 20
      : 0

  const fullName =
    [addr.firstName, addr.lastName].filter(Boolean).join(" ") ||
    addr.fullName ||
    addr.name ||
    "Customer"

  const fullAddressLine = [
    addr.street,
    addr.city,
    addr.state,
    addr.postalCode,
    addr.contactNumber,
  ]
    .filter(Boolean)
    .join(", ")

  
  
  
  return (
    <>
      {loading || !order ? (
        <OrderDetailsSkeleton />
      ) : (
        <div className="max-w-4xl mx-auto p-4 space-y-4 pb-20">
          <div className="bg-white border rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <button
                type="button"
                onClick={handleBack}
                aria-label="Go back"
                className="mt-0.5 p-2 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-100 cursor-pointer"
              >
                <FiArrowLeft className="w-4 h-4" />
              </button>

              <div>
                <h1 className="text-lg font-bold">Order Details</h1>
                <p className="text-xs text-gray-500">
                  Order ID: {order._id || orderId}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {isCancelled ? (
                    <>
                      Delivery status:{" "}
                      <span className="font-semibold text-red-600">Cancelled</span>
                    </>
                  ) : isDelivered ? (
                    <>
                      Delivered on:{" "}
                      <span className="font-semibold text-emerald-600">
                        {formatDate(order?.expectedDeliveryDate)}
                      </span>
                    </>
                  ) : (
                    <>
                      Delivery by:{" "}
                      <span className="font-semibold text-emerald-600">
                        {formatDate(order?.expectedDeliveryDate)}
                      </span>
                    </>
                  )}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleTrackOrder}
                className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-xl cursor-pointer"
              >
                {showTracking ? "Hide Tracking" : "Track Order"}
              </button>

              {canCancelOrder && (
                <button
                  type="button"
                  onClick={() => setShowCancelModal(true)}
                  disabled={cancellingOrder}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-xl cursor-pointer disabled:opacity-60"
                >
                  {cancellingOrder ? "Cancelling..." : "Cancel Order"}
                </button>
              )}

              <button
                type="button"
                onClick={handleDownloadInvoice}
                disabled={invoiceLoading}
                className="px-4 py-2 bg-gray-800 text-white text-sm font-medium rounded-xl cursor-pointer disabled:opacity-60"
              >
                {invoiceLoading ? "Downloading..." : "Download Invoice"}
              </button>
            </div>
          </div>

          {showTracking && (
            <div className="bg-white border border-blue-200 rounded-2xl p-4 space-y-3">
              <div className="flex justify-between items-center text-sm">
                <span>
                  Current Status:{" "}
                  <strong>{order.orderStatus || "Processing"}</strong>
                </span>
                {order.awbCode && (
                  <span>
                    AWB: <strong>{order.awbCode}</strong>
                  </span>
                )}
              </div>

              <div
                className={`grid grid-cols-2 ${
                  isCancelled ? "sm:grid-cols-2" : "sm:grid-cols-4"
                } gap-2`}
              >
                {activeSteps.map((step, i) => {
                  const isChecked = isCancelled
                    ? step === "Cancelled"
                    : i <= stepIndex
                  const isCancelStep = step === "Cancelled"

                  return (
                    <div
                      key={step}
                      className={`p-2 rounded-xl border text-xs font-semibold ${
                        isChecked
                          ? isCancelStep
                            ? "bg-red-50 border-red-400 text-red-700"
                            : "bg-green-50 border-green-400 text-green-800"
                          : "bg-gray-50 border-gray-200 text-gray-400"
                      }`}
                    >
                      {isChecked ? "✓ " : ""}
                      {step}
                    </div>
                  )
                })}
              </div>

              {trackingLoading && (
                <p className="text-xs text-gray-500">Loading live tracking...</p>
              )}

              {!isCancelled && activities.length > 0 && (
                <div className="space-y-1.5 pt-2 border-t text-xs">
                  {activities.map((act, idx) => (
                    <div key={idx}>
                      <strong>{act.activity}</strong> — {act.location} ({act.date})
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="bg-white border rounded-2xl p-4 space-y-3">
            <h2 className="font-bold text-xs uppercase text-gray-500">
              Order Products
            </h2>
            {items.map((item, idx) => {
              const prod = item?.product || {}
              const title = prod?.name || item?.title || item?.name || "Product"
              const img = prod?.images?.[0] || item?.image || ""
              const qty = item?.quantity || 1
              const price = item?.priceAtPurchase || item?.price || prod?.price || 0

              return (
                <div
                  key={item?._id || idx}
                  className="flex items-center justify-between gap-3 border-b last:border-b-0 pb-2"
                >
                  <div className="flex items-center gap-3">
                    {img && (
                      <img
                        src={img}
                        alt={title}
                        className="w-14 h-14 rounded-xl object-cover bg-gray-100 border"
                      />
                    )}
                    <div>
                      <p className="font-semibold text-sm">{title}</p>
                      <p className="text-xs text-gray-500">
                        Qty: {qty} × ₹{price}
                      </p>
                    </div>
                  </div>
                  <p className="font-bold text-sm">₹{qty * price}</p>
                </div>
              )
            })}

            <div className="pt-2 border-t space-y-1.5 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Items Price</span>
                <span>₹{itemsTotal}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Delivery Charges</span>
                <span>{deliveryCharge > 0 ? `₹${deliveryCharge}` : "FREE"}</span>
              </div>
              <div className="flex justify-between font-bold text-base pt-1.5 border-t">
                <span>Total Amount</span>
                <span>₹{totalAmount}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white border rounded-2xl p-4 space-y-1 text-sm">
              <h2 className="font-bold text-xs uppercase text-gray-500 mb-2">
                Shipping Address
              </h2>
              <p className="font-semibold">{fullName}</p>
              {fullAddressLine && <p className="text-gray-600">{fullAddressLine}</p>}
            </div>

            <div className="bg-white border rounded-2xl p-4 space-y-1 text-sm">
              <h2 className="font-bold text-xs uppercase text-gray-500 mb-2">
                Payment Details
              </h2>
              <p>
                Method:{" "}
                <strong>
                  {order.paymentMethod ||
                    (order.razorpay_payment_id ? "Razorpay" : "Online")}
                </strong>
              </p>
              <p>
                Status: <strong>{order.paymentStatus || "N/A"}</strong>
              </p>
              {order.razorpay_payment_id && (
                <p className="text-xs text-gray-500 break-all">
                  Payment ID: {order.razorpay_payment_id}
                </p>
              )}
              {isCancelled && refundId && (
                <p className="text-xs text-purple-800 break-all pt-0.5">
                  <span className="font-semibold">Refund ID:</span>{" "}
                  <span className="font-mono">{refundId}</span>
                </p>
              )}
            </div>
          </div>

          {isDelivered && (
            <div className="bg-white border rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-emerald-700">
                  {ratingText}
                </span>
                {isSubmitted && !isEditing && (
                  <FiCheckCircle className="w-4 h-4 text-emerald-600" />
                )}
              </div>

              <div
                className={`flex items-center space-x-1 ${
                  isSubmitted && !isEditing ? "opacity-90" : ""
                }`}
              >
                {[1, 2, 3, 4, 5].map((star) => (
                  <FiStar
                    key={star}
                    onClick={() => handleStarClick(star)}
                    className={`w-5 h-5 ${
                      isSubmitted && !isEditing ? "cursor-default" : "cursor-pointer"
                    } ${
                      rating >= star
                        ? "text-emerald-600 fill-current"
                        : "text-gray-300"
                    }`}
                  />
                ))}
              </div>

              {!isSubmitted || isEditing ? (
                <div className="space-y-2 pt-1">
                  <input
                    type="text"
                    placeholder="Write your review here..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="w-full text-xs bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:border-emerald-600"
                  />
                  <div className="flex justify-end space-x-2">
                    {isEditing && (
                      <button
                        type="button"
                        onClick={() => setIsEditing(false)}
                        className="text-xs font-semibold text-gray-600 bg-gray-100 px-3 py-1.5 rounded-xl cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleSubmitReview}
                      disabled={!isFormValid || ratingLoading}
                      className={`text-xs font-semibold text-white px-4 py-1.5 rounded-xl ${
                        !isFormValid || ratingLoading
                          ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                          : "bg-emerald-600 hover:bg-emerald-700 cursor-pointer"
                      }`}
                    >
                      {ratingLoading
                        ? "Submitting..."
                        : isEditing
                        ? "Update Review"
                        : "Submit Review"}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-emerald-50/60 border border-emerald-100 rounded-xl p-2.5 gap-2">
                  <p className="text-xs text-emerald-900 italic truncate flex-1 font-medium">
                    "{comment}"
                  </p>
                  <div className="flex items-center space-x-2">
                    <button
                      type="button"
                      onClick={() => setIsEditing(true)}
                      className="flex items-center space-x-1 text-xs font-semibold text-emerald-700 bg-white border border-emerald-300 px-3 py-1.5 rounded-lg cursor-pointer"
                    >
                      <FiEdit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowDeleteModal(true)}
                      className="flex items-center space-x-1 text-xs font-semibold px-3 py-1.5 rounded-lg text-red-600 bg-white border border-red-300 cursor-pointer"
                    >
                      <FiTrash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              )}

              {typeof ConfirmModal === "function" && (
                <ConfirmModal
                  isOpen={showDeleteModal}
                  onClose={() => setShowDeleteModal(false)}
                  onConfirm={handleConfirmDelete}
                  title="Delete Review?"
                  message="Are you sure you want to delete your review? This action cannot be undone."
                  confirmText="Delete"
                  loading={ratingLoading}
                />
              )}
            </div>
          )}

          {typeof ConfirmModal === "function" && (
            <ConfirmModal
              isOpen={showCancelModal}
              onClose={() => setShowCancelModal(false)}
              onConfirm={handleConfirmCancelOrder}
              title="Cancel Order?"
              message="Are you sure you want to cancel this order? Once shipped, it cannot be cancelled."
              confirmText="Yes, Cancel Order"
              loading={cancellingOrder}
            />
          )}
        </div>
      )}
    </>
  )
}

export default OrderDetails;