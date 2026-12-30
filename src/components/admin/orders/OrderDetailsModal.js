import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FiCopy, FiCheck, FiX, FiRefreshCw } from "react-icons/fi";
import {
  fetchOrderDetails,
  updateOrderStatus,
  fetchLiveOrderStatus,
} from "../../../services/operations/Admin/adminOrderAPI";




const VALID_ORDER_STATUSES = [
  "Processing",
  "Shipped",
  "Out for delivery",
  "Delivered",
  "Cancelled",
];


const OrderDetailsModal = ({
  token,
  orderId,
  fallbackOrder,
  onClose,
  onOpenShipment,
}) => {
  const dispatch = useDispatch();
  const { orderDetails, selectedOrder, loading } = useSelector(
    (state) => state.adminOrder || {}
  );

  const [copied, setCopied] = useState(false);
  const [syncingStatus, setSyncingStatus] = useState(false);

  const reduxOrder = orderDetails || selectedOrder;
  const order =
    reduxOrder?._id === orderId || reduxOrder?.id === orderId
      ? { ...fallbackOrder, ...reduxOrder }
      : fallbackOrder;

  const [status, setStatus] = useState(
    order?.orderStatus || VALID_ORDER_STATUSES[0]
  );

  const syncOrderStatus = async () => {
    if (!token || !orderId || syncingStatus) return;
    setSyncingStatus(true);
    try {
      const res = await dispatch(fetchLiveOrderStatus(token, orderId));
      const latestStatus = res?.data?.orderStatus || res?.orderStatus;
      if (latestStatus) {
        setStatus(latestStatus);
      }
    } finally {
      setSyncingStatus(false);
    }
  };

  useEffect(() => {
    if (token && orderId) {
      dispatch(fetchOrderDetails(token, orderId));
      syncOrderStatus();
    }
  }, [dispatch, token, orderId]);

  useEffect(() => {
    if (order?.orderStatus) {
      setStatus(order.orderStatus);
    }
  }, [order?.orderStatus]);

  if (!orderId || !order) return null;

  const id = order._id || order.id;
  const isCancelled = order.orderStatus === "Cancelled";
  const isDelivered = order.orderStatus === "Delivered";
  const isOrderLocked = isCancelled || isDelivered;
  const hasShipment = Boolean(
    order.shipmentId || order.shiprocketOrderId || order.awbCode
  );

  const customerName =
    `${order.user?.firstName || ""} ${order.user?.lastName || ""}`.trim() ||
    order.user?.name ||
    "—";

  const address = order.shippingAddress || order.address || {};
  const shippingName =
    `${address.firstName || ""} ${address.lastName || ""}`.trim() ||
    address.fullName ||
    "—";

  const contactNumber =
    address.contactNumber || address.phone || address.mobile || "—";

  const shippingLines = [
    shippingName,
    address.street || address.addressLine1 || address.address,
    [address.city, address.state, address.postalCode || address.pincode]
      .filter(Boolean)
      .join(", "),
  ].filter(Boolean);

  const items = order.items || order.orderItems || [];
  const totalAmount = order.totalAmount ?? order.totalPrice ?? 0;

  const formatDate = (value) => {
    if (!value) return "—";
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return String(value);
    return parsed.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(String(id));
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  const handleStatusSubmit = (e) => {
    e.preventDefault();
    if (isOrderLocked || !status || status === order.orderStatus) return;
    dispatch(updateOrderStatus(token, id, status));
  };

  const paymentBadgeStyle =
    order.paymentStatus === "Refunded"
      ? "bg-purple-100 text-purple-800"
      : order.paymentStatus === "Completed" || order.paymentStatus === "Paid"
      ? "bg-emerald-100 text-emerald-800"
      : "bg-amber-100 text-amber-800";

  const orderStatusBadgeStyle = isCancelled
    ? "bg-red-100 text-red-800"
    : isDelivered
    ? "bg-emerald-100 text-emerald-800"
    : "bg-blue-100 text-blue-800";

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-2 sm:items-center sm:p-4">
      <div className="max-h-[92vh] w-full max-w-2xl min-w-0 overflow-y-auto rounded-t-2xl bg-white p-4 shadow-xl sm:rounded-xl sm:p-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b pb-3.5">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-gray-900 sm:text-lg">
                Order Details
              </h2>
              {order.orderStatus && (
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${orderStatusBadgeStyle}`}
                >
                  {order.orderStatus}
                </span>
              )}
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-gray-600 sm:text-sm">
              <span className="break-all font-mono">{id}</span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex shrink-0 items-center gap-1 rounded border px-2 py-0.5 text-xs hover:bg-gray-50"
              >
                {copied ? <FiCheck className="text-green-600" /> : <FiCopy />}
                <span>{copied ? "Copied!" : "Copy"}</span>
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-lg p-1.5 text-gray-500 hover:bg-gray-100"
            aria-label="Close modal"
          >
            <FiX size={20} />
          </button>
        </div>

        {/* Customer, Payment & Shipping */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
          <div className="min-w-0 rounded-xl border border-gray-200 bg-slate-50/60 p-3.5 text-xs sm:text-sm">
            <p className="font-semibold text-gray-900">Customer & Payment</p>

            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <span className="text-gray-500">Name:</span>
              <span className="rounded-md bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-900 sm:text-sm">
                {customerName}
              </span>
            </div>

            <p className="mt-2 break-all text-gray-600">
              <span className="font-medium text-gray-700">Email:</span>{" "}
              {order.user?.email || "—"}
            </p>

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t pt-2.5">
              <span className="text-gray-700">
                Total Amount:{" "}
                <strong className="text-sm font-bold text-gray-900 sm:text-base">
                  ₹{totalAmount}
                </strong>
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${paymentBadgeStyle}`}
              >
                {order.paymentStatus || "Pending"}
              </span>
            </div>

            {(order.razorpay_order_id ||
              order.razorpay_payment_id ||
              order.refundId) && (
              <div className="mt-2.5 space-y-1.5 border-t pt-2.5 text-[11px] text-gray-600 sm:text-xs">
                {order.razorpay_order_id && (
                  <div className="break-all">
                    <span className="font-medium text-gray-800">
                      Razorpay Order ID:
                    </span>{" "}
                    <span className="font-mono">{order.razorpay_order_id}</span>
                  </div>
                )}
                {order.razorpay_payment_id && (
                  <div className="break-all">
                    <span className="font-medium text-gray-800">
                      Razorpay Payment ID:
                    </span>{" "}
                    <span className="font-mono">{order.razorpay_payment_id}</span>
                  </div>
                )}
                {order.refundId && (
                  <div className="break-all">
                    <span className="font-medium text-purple-900">
                      Refund ID:
                    </span>{" "}
                    <span className="font-mono text-purple-800">
                      {order.refundId}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="min-w-0 rounded-xl border border-gray-200 bg-white p-3.5 text-xs sm:text-sm">
            <div className="flex items-center justify-between gap-2">
              <p className="font-semibold text-gray-900">
                {isOrderLocked ? "Shipping Address" : "Shipping & Dates"}
              </p>
              {address.addressType && (
                <span className="rounded bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-700">
                  {address.addressType}
                </span>
              )}
            </div>

            <div className="mt-2 space-y-0.5 text-gray-700">
              {shippingLines.map((line, i) => (
                <p key={i} className="break-words">
                  {line}
                </p>
              ))}
            </div>

            <div className="mt-2 rounded-lg bg-gray-50 px-2.5 py-1.5 text-xs text-gray-700">
              <span className="font-medium text-gray-800">Contact Number:</span>{" "}
              <span className="font-mono">{contactNumber}</span>
            </div>

            {!isOrderLocked && (
              <div className="mt-2.5 space-y-0.5 border-t pt-2 text-[11px] text-gray-500 sm:text-xs">
                <p>
                  <span className="font-medium text-gray-700">Created:</span>{" "}
                  {formatDate(order.createdAt)}
                </p>
                <p>
                  <span className="font-medium text-gray-700">
                    Expected Delivery:
                  </span>{" "}
                  {formatDate(order.expectedDeliveryDate)}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Shipment Info */}
        <div className="mt-4 rounded-lg border bg-gray-50 p-3 text-xs sm:text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-medium text-gray-900">Shipment Info</p>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                hasShipment
                  ? "bg-green-100 text-green-800"
                  : "bg-amber-100 text-amber-800"
              }`}
            >
              {hasShipment ? "Shipment Created" : "Not Created"}
            </span>
          </div>
          <div className="mt-2 grid grid-cols-1 gap-1.5 text-xs text-gray-700 sm:grid-cols-2">
            <div className="break-all">Shipment ID: {order.shipmentId || "—"}</div>
            <div className="break-all">
              SR Order ID: {order.shiprocketOrderId || "—"}
            </div>
            <div className="break-all">AWB: {order.awbCode || "—"}</div>
            <div className="break-words">Courier: {order.courierName || "—"}</div>
          </div>
        </div>

        {/* Items */}
        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between text-xs sm:text-sm">
            <p className="font-medium text-gray-900">Items ({items.length})</p>
            <p className="text-gray-600">
              Total Amount:{" "}
              <span className="font-semibold text-gray-900">₹{totalAmount}</span>
            </p>
          </div>
          <div className="divide-y rounded-lg border">
            {items.length === 0 ? (
              <p className="p-3 text-xs text-gray-500 sm:text-sm">No items found.</p>
            ) : (
              items.map((item, idx) => {
                const product = item.product || {};
                const qty = item.quantity ?? item.qty ?? 1;
                const productName =
                  product.name || product.title || item.name || item.title || "Product";
                const imageUrl = product.images?.[0] || "";

                return (
                  <div
                    key={item._id || product._id || idx}
                    className="flex items-start justify-between gap-3 p-3 text-xs sm:text-sm"
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-2.5">
                      {imageUrl && (
                        <img
                          src={imageUrl}
                          alt={productName}
                          className="h-12 w-12 shrink-0 rounded-md border object-cover"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="break-words font-medium text-gray-800">
                          {productName}
                        </p>
                        <p className="mt-0.5 text-[11px] text-gray-500 sm:text-xs">
                          Qty: {qty}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Status Update & Shipment Action */}
        <form
          onSubmit={handleStatusSubmit}
          className="mt-5 flex flex-col gap-3 border-t pt-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between"
        >
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
            <div className="flex items-center gap-2">
              <label htmlFor="modal-status" className="text-xs font-medium sm:text-sm">
                Status:
              </label>
              {isOrderLocked ? (
                <span
                  id="modal-status"
                  aria-disabled="true"
                  className={`cursor-not-allowed rounded-lg border px-3 py-2 text-xs font-semibold select-none sm:py-1.5 sm:text-sm ${
                    isCancelled
                      ? "border-red-200 bg-red-50 text-red-700"
                      : "border-emerald-200 bg-emerald-50 text-emerald-700"
                  }`}
                >
                  {order.orderStatus}
                </span>
              ) : (
                <select
                  id="modal-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  disabled={loading || syncingStatus}
                  className="flex-1 rounded-lg border px-3 py-2 text-xs sm:py-1.5 sm:text-sm"
                >
                  {VALID_ORDER_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <button
              type="button"
              onClick={syncOrderStatus}
              disabled={loading || syncingStatus || isOrderLocked}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-gray-300 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 sm:py-1.5 sm:text-sm"
            >
              <FiRefreshCw className={syncingStatus ? "animate-spin" : ""} />
              <span>{syncingStatus ? "Syncing..." : "Sync Status"}</span>
            </button>

            <button
              type="submit"
              disabled={
                loading ||
                syncingStatus ||
                isOrderLocked ||
                status === order.orderStatus
              }
              className="rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 sm:py-1.5 sm:text-sm"
            >
              {loading ? "Saving..." : "Update Status"}
            </button>
          </div>

          <button
            type="button"
            disabled={hasShipment || loading || syncingStatus || isOrderLocked}
            onClick={() => onOpenShipment(order)}
            className="w-full rounded-lg border border-gray-300 px-3.5 py-2 text-xs font-medium text-gray-800 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:py-1.5 sm:text-sm"
          >
            {hasShipment ? "Shipment Created" : "Create Shipment"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default OrderDetailsModal;