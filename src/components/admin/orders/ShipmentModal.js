import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FiX } from "react-icons/fi";
import { createShipment } from "../../../services/operations/Admin/adminOrderAPI";





const ShipmentModal = ({ token, order, onClose }) => {
  const dispatch = useDispatch()
  const { loading, error } = useSelector((state) => state.adminOrder || {})
  const [submitError, setSubmitError] = useState("")

  if (!order) return null

  const orderId = order._id || order.id
  const normalizedStatus = String(order.orderStatus || "").trim().toLowerCase()
  const isCancelled = normalizedStatus === "cancelled"
  const isDelivered = normalizedStatus === "delivered"
  const isAlreadyShipped =
    normalizedStatus === "shipped" || normalizedStatus === "out for delivery"
  const alreadyCreated = Boolean(
    order.shipmentId || order.shiprocketOrderId || order.awbCode
  )

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (
      !orderId ||
      isCancelled ||
      isDelivered ||
      isAlreadyShipped ||
      alreadyCreated ||
      loading
    ) {
      return
    }

    setSubmitError("")
    const res = await dispatch(createShipment(token, orderId))

    if (res?.success === false || res?.error) {
      setSubmitError(res?.message || res?.error || "Failed to create shipment.")
      return
    }

    onClose()
  }

  const displayError = submitError || error

  
  
  
  
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b pb-3">
          <h2 className="text-lg font-semibold text-gray-900">
            Create Shipment
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100"
            aria-label="Close modal"
          >
            <FiX size={20} />
          </button>
        </div>

        <p className="mt-3 text-xs text-gray-600">
          Order ID: <span className="break-all font-mono">{orderId}</span>
        </p>

        {displayError && (
          <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-700">
            {displayError}
          </div>
        )}

        {isCancelled ? (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            Cancelled order cannot be shipped.
          </div>
        ) : isDelivered ? (
          <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
            Delivered order cannot be shipped again.
          </div>
        ) : alreadyCreated || isAlreadyShipped ? (
          <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
            Shipment already created (AWB:{" "}
            <span className="font-mono">{order.awbCode || "Assigned"}</span>).
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <p className="text-sm text-gray-600">
              Package details are resolved automatically on the server from this
              order. Confirm to create the shipment.
            </p>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border px-4 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="rounded-lg bg-emerald-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                {loading ? "Creating..." : "Create Shipment"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

export default ShipmentModal;