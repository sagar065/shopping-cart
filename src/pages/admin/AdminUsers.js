import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FiRefreshCw, FiEye, FiShield, FiRotateCcw } from "react-icons/fi";
import {
  fetchAllUser,
  fetchUserDetails,
  toggleUserStatus,
} from "../../services/operations/Admin/adminUserAPI";
import ConfirmModal from "../../components/common/ConfirmModal";
import UserDetailsModal from "../../components/admin/users/UserDetailsModal";
import {
  USER_FILTER_OPTIONS,
  clearSelectedUserDetails,
  resetUserFilters,
  setUserPage,
  setUserStatusFilter,
} from "../../redux/slices/Admin/adminUserSlice";

const UserAvatar = ({ user, sizeClass = "h-9 w-9 text-xs" }) => {
  const [imgError, setImgError] = useState(false)
  const fullName =
    `${user?.firstName || ""} ${user?.lastName || ""}`.trim() || "User"
  const initials =
    `${user?.firstName?.[0] || ""}${user?.lastName?.[0] || ""}`.toUpperCase()

  useEffect(() => {
    setImgError(false)
  }, [user?.image])

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-gray-200 bg-slate-100 font-semibold text-slate-700 ${sizeClass}`}
    >
      {user?.image && !imgError ? (
        <img
          src={user.image}
          alt={fullName}
          onError={() => setImgError(true)}
          className="block h-full w-full object-cover object-center"
        />
      ) : (
        <span>{initials}</span>
      )}
    </div>
  )
}





const AdminUsers = () => {
  const dispatch = useDispatch()
  const { token } = useSelector((state) => state.auth || {})
  const {
    users,
    selectedUserDetails,
    pagination,
    filters,
    loading,
    error,
  } = useSelector((state) => state.adminUser)

  const [isDetailsOpen, setIsDetailsOpen] = useState(false)
  const [isDetailsLoading, setIsDetailsLoading] = useState(false)
  const [userToToggle, setUserToToggle] = useState(null)

  const currentPage = pagination?.currentPage || 1
  const totalPages = pagination?.totalPages || 1
  const limit = pagination?.limit || 10
  const statusFilter = filters?.status || "All"

  useEffect(() => {
    if (!token) return
    dispatch(
      fetchAllUser(token, { page: currentPage, limit, status: statusFilter })
    )
  }, [dispatch, token, currentPage, limit, statusFilter])

  const handleRefresh = () => {
    if (!token) return
    dispatch(
      fetchAllUser(token, { page: currentPage, limit, status: statusFilter })
    )
  }

  const handleFilterChange = (status) => {
    dispatch(setUserStatusFilter(status))
  }

  const handleResetFilters = () => {
    dispatch(resetUserFilters())
  }

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages || page === currentPage) return
    dispatch(setUserPage(page))
  }

  const handleOpenDetails = async (userId) => {
    if (!token || !userId) return
    dispatch(clearSelectedUserDetails())
    setIsDetailsOpen(true)
    setIsDetailsLoading(true)
    try {
      await dispatch(fetchUserDetails(token, userId))
    } finally {
      setIsDetailsLoading(false)
    }
  }

  const handleCloseDetails = () => {
    setIsDetailsOpen(false)
    dispatch(clearSelectedUserDetails())
  }

  const handleConfirmToggle = async () => {
    if (!token || !userToToggle?._id || userToToggle.status === "Closed") return
    const res = await dispatch(toggleUserStatus(token, userToToggle._id))
    if (res?.data?.success) {
      setUserToToggle(null)
    }
  }

  const nextTitle =
    userToToggle?.status === "Active" ? "Suspend User?" : "Activate User?"

  return (
    <div className="w-full max-w-full overflow-x-hidden px-3 sm:px-6 pt-4 pb-24 space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5 shadow-sm flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between min-w-0">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">
            Admin Users
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
            Total users: {pagination?.totalUsers ?? 0} · Page {currentPage} of{" "}
            {totalPages}
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
          {statusFilter !== "All" && (
            <button
              type="button"
              onClick={handleResetFilters}
              disabled={loading}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 cursor-pointer"
            >
              <FiRotateCcw className="w-4 h-4" />
              <span>Reset</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 cursor-pointer"
          >
            <FiRefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Status Filter Pills */}
      <div className="bg-white rounded-xl border border-gray-200 p-3 sm:p-3.5 shadow-sm min-w-0">
        <div className="flex flex-wrap gap-2">
          {USER_FILTER_OPTIONS.map((option) => {
            const active = statusFilter === option
            return (
              <button
                key={option}
                type="button"
                onClick={() => handleFilterChange(option)}
                className={`rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-black text-white"
                    : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                }`}
              >
                {option}
              </button>
            )
          })}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 break-words">
          {error}
        </div>
      )}

      {/* Mobile Cards */}
      <div className="space-y-3 md:hidden min-w-0">
        {users.map((user) => {
          const isClosed = user.status === "Closed"
          return (
            <div
              key={user._id}
              className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-sm min-w-0"
            >
              <div className="flex items-center gap-3 min-w-0">
                <UserAvatar user={user} sizeClass="h-11 w-11 text-sm" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-gray-900 truncate capitalize">
                    {user.firstName} {user.lastName}
                  </p>
                  <p className="text-xs text-gray-500 truncate">{user.email}</p>
                </div>
                <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-800 shrink-0">
                  {user.status}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 pt-2.5 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => handleOpenDetails(user._id)}
                  className="rounded-lg border border-gray-300 bg-white py-1.5 text-xs font-medium text-gray-800 hover:bg-gray-50 cursor-pointer"
                >
                  View Details
                </button>
                <button
                  type="button"
                  disabled={loading || isClosed}
                  onClick={() => setUserToToggle(user)}
                  className="rounded-lg border border-amber-200 bg-amber-50 py-1.5 text-xs font-medium text-amber-800 hover:bg-amber-100 disabled:opacity-50 cursor-pointer"
                >
                  {isClosed
                    ? "Closed"
                    : user.status === "Active"
                      ? "Suspend"
                      : "Activate"}
                </button>
              </div>
            </div>
          )
        })}

        {!loading && users.length === 0 && (
          <div className="rounded-xl border border-gray-200 bg-white p-6 text-center text-sm text-gray-500 shadow-sm">
            No users found
          </div>
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b bg-gray-50 text-gray-700">
            <tr>
              <th className="p-3.5 whitespace-nowrap">User</th>
              <th className="p-3.5 whitespace-nowrap">Email</th>
              <th className="p-3.5 whitespace-nowrap">Role</th>
              <th className="p-3.5 whitespace-nowrap">Status</th>
              <th className="p-3.5 whitespace-nowrap">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => {
              const isClosed = user.status === "Closed"
              return (
                <tr
                  key={user._id}
                  className="border-b last:border-b-0 hover:bg-gray-50/70"
                >
                  <td className="p-3.5 whitespace-nowrap">
                    <div className="flex items-center gap-2.5">
                      <UserAvatar user={user} sizeClass="h-9 w-9 text-xs" />
                      <span className="font-medium text-gray-900 capitalize">
                        {user.firstName} {user.lastName}
                      </span>
                    </div>
                  </td>
                  <td className="p-3.5 text-gray-600 whitespace-nowrap">
                    {user.email}
                  </td>
                  <td className="p-3.5 text-gray-700 whitespace-nowrap">
                    {user.accountType}
                  </td>
                  <td className="p-3.5 whitespace-nowrap">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        user.status === "Active"
                          ? "bg-emerald-100 text-emerald-800"
                          : user.status === "Suspended"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {user.status}
                    </span>
                  </td>
                  <td className="p-3.5 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpenDetails(user._id)}
                        className="inline-flex items-center gap-1 rounded-md border border-gray-300 px-2.5 py-1 text-xs font-medium hover:bg-gray-50 cursor-pointer"
                      >
                        <FiEye className="w-3.5 h-3.5" />
                        <span>Details</span>
                      </button>
                      <button
                        type="button"
                        disabled={loading || isClosed}
                        onClick={() => setUserToToggle(user)}
                        className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 hover:bg-amber-100 disabled:opacity-50 cursor-pointer"
                      >
                        <FiShield className="w-3.5 h-3.5" />
                        <span>
                          {isClosed
                            ? "Closed"
                            : user.status === "Active"
                              ? "Suspend"
                              : "Activate"}
                        </span>
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}

            {!loading && users.length === 0 && (
              <tr>
                <td colSpan={5} className="p-6 text-center text-gray-500">
                  No users found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            disabled={loading || currentPage <= 1}
            onClick={() => handlePageChange(currentPage - 1)}
            className="rounded-lg border border-gray-300 bg-white px-3.5 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 cursor-pointer"
          >
            Previous
          </button>
          <span className="text-sm text-gray-600">
            Page {currentPage} of {totalPages}
          </span>
          <button
            type="button"
            disabled={loading || currentPage >= totalPages}
            onClick={() => handlePageChange(currentPage + 1)}
            className="rounded-lg border border-gray-300 bg-white px-3.5 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 cursor-pointer"
          >
            Next
          </button>
        </div>
      )}

      <UserDetailsModal
        isOpen={isDetailsOpen}
        onClose={handleCloseDetails}
        details={selectedUserDetails}
        loading={isDetailsLoading}
      />

      <ConfirmModal
        isOpen={Boolean(userToToggle)}
        onClose={() => setUserToToggle(null)}
        onConfirm={handleConfirmToggle}
        title={nextTitle}
        message="This will update the account status and send an email notification to the user."
        itemName={
          userToToggle
            ? `${userToToggle.firstName} ${userToToggle.lastName} (${userToToggle.email})`
            : ""
        }
        confirmText={userToToggle?.status === "Active" ? "Suspend" : "Activate"}
        cancelText="Cancel"
        loading={loading}
      />
    </div>
  )
}

export default AdminUsers;