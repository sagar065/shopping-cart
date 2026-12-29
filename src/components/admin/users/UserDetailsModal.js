import { useEffect } from "react";
import { FiX } from "react-icons/fi";




const UserDetailsModal = ({ isOpen, onClose, details, loading }) => {
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null;

  const user = details?.user
  const orders = Array.isArray(details?.orderDetails) ? details.orderDetails : []

  
  
  
  
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 sm:p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 text-slate-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3.5 sm:px-6">
          <h2 className="text-base sm:text-lg font-semibold">User Details</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {loading && !user ? (
            <div className="py-10 text-center text-sm text-slate-400">
              Loading user details...
            </div>
          ) : !user ? (
            <div className="py-10 text-center text-sm text-slate-400">
              No user details available.
            </div>
          ) : (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                <img
                  src={user.image || ""}
                  alt={user.firstName}
                  className="h-16 w-16 rounded-full border border-slate-700 object-cover bg-slate-800 shrink-0"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-semibold text-white">
                      {user.firstName} {user.lastName}
                    </h3>
                    <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-200">
                      {user.status}
                    </span>
                    <span className="rounded-full bg-blue-500/15 px-2.5 py-0.5 text-xs font-medium text-blue-300">
                      {user.accountType}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-400 break-all">
                    {user.email}
                  </p>
                  {user.additionalDetails?.contactNumber && (
                    <p className="text-xs text-slate-400">
                      Phone: {user.additionalDetails.contactNumber}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <h4 className="mb-2.5 text-sm font-semibold text-slate-200">
                  Recent Orders ({orders.length})
                </h4>

                {orders.length === 0 ? (
                  <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4 text-center text-xs sm:text-sm text-slate-400">
                    No orders found for this user.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {orders.map((order) => (
                      <div
                        key={order._id}
                        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/40 px-4 py-3 text-xs sm:text-sm"
                      >
                        <div>
                          <p className="font-medium text-slate-100 break-all">
                            Order #{order._id}
                          </p>
                          <p className="text-xs text-slate-400">
                            {order.createdAt
                              ? new Date(order.createdAt).toLocaleDateString("en-IN")
                              : ""}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-semibold text-white">
                            ₹{(order.totalAmount ?? order.amount ?? 0).toLocaleString("en-IN")}
                          </span>
                          <span className="rounded-md bg-slate-800 px-2 py-0.5 text-xs text-slate-200">
                            {order.orderStatus || order.status || "Pending"}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-slate-800 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-700 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}

export default UserDetailsModal;