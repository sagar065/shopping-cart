import { useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai"
import { FaSpinner } from "react-icons/fa"
import { FiTrash2 } from "react-icons/fi"
import { toast } from "react-hot-toast"
import { changePassword, closeAccount } from "../../services/operations/settingsAPI"
import ConfirmModal from "../../components/common/ConfirmModal"





const AccountSettings = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { token, loading } = useSelector((state) => state.auth)

  const [formData, setFormData] = useState({
    oldPassword: "",
    newPassword: "",
    confirmNewPassword: "",
  })

  const [closureReason, setClosureReason] = useState("")
  const [showConfirmModal, setShowConfirmModal] = useState(false)

  const [showOldPassword, setShowOldPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false)

  const handleOnChange = (e) => {
    setFormData((prevData) => ({
      ...prevData,
      [e.target.name]: e.target.value,
    }))
  }

  const handleOnSubmit = async (e) => {
    e.preventDefault()

    if (formData.newPassword !== formData.confirmNewPassword) {
      toast.error("New Password and Confirm Password do not match!")
      return
    }

    try {
      await dispatch(changePassword(formData, token, navigate))

      setFormData({
        oldPassword: "",
        newPassword: "",
        confirmNewPassword: "",
      })
    } catch (error) {
      console.log("ERROR IN CHANGE PASSWORD:", error)
      toast.error("Failed to update password")
    }
  }

  const handleCloseAccount = async (e) => {
    if (e?.preventDefault) e.preventDefault()

    if (!closureReason.trim()) {
      toast.error("Please provide a reason for account closure!")
      return
    }

    try {
      const result = await dispatch(
        closeAccount({ closureReason: closureReason.trim() }, token, navigate)
      )
      if (!result) return

      localStorage.setItem("isAccountReactivated", "true")
      setShowConfirmModal(false)
    } catch (error) {
      console.log("ERROR IN CLOSE ACCOUNT:", error)
      toast.error("Failed to close account")
    }
  }

  
  
  
  return (
    <div className="my-6 md:my-10 flex flex-col gap-y-8 w-full max-w-4xl px-4 md:px-0 mx-auto pb-16">
      {/* SECTION 1: CHANGE PASSWORD */}
      <div className="flex flex-col gap-y-6 rounded-lg border border-slate-800 bg-slate-900 p-6 sm:p-8 md:p-10 text-slate-50 shadow-lg">
        <h2 className="text-lg md:text-xl font-semibold text-slate-100">Change Password</h2>

        <form onSubmit={handleOnSubmit} className="flex flex-col gap-y-6">
          <div className="flex flex-col gap-5 w-full max-w-[420px]">
            <div className="relative flex flex-col gap-2">
              <label htmlFor="oldPassword" className="text-[14px] text-slate-200">
                Current Password <span className="text-pink-500">*</span>
              </label>
              <input
                type={showOldPassword ? "text" : "password"}
                name="oldPassword"
                id="oldPassword"
                placeholder="Enter current password"
                value={formData.oldPassword}
                onChange={handleOnChange}
                required
                className="w-full rounded-lg bg-slate-800 border border-slate-700 p-3 pr-12 text-slate-50 placeholder-slate-400 focus:outline-none focus:border-yellow-500 text-xs sm:text-sm"
              />
              <span
                onClick={() => setShowOldPassword((prev) => !prev)}
                className="absolute right-3 top-[38px] z-[10] cursor-pointer p-1"
              >
                {showOldPassword ? (
                  <AiOutlineEyeInvisible fontSize={22} fill="#94A3B8" />
                ) : (
                  <AiOutlineEye fontSize={22} fill="#94A3B8" />
                )}
              </span>
            </div>

            <div className="relative flex flex-col gap-2">
              <label htmlFor="newPassword" className="text-[14px] text-slate-200">
                New Password <span className="text-pink-500">*</span>
              </label>
              <input
                type={showNewPassword ? "text" : "password"}
                name="newPassword"
                id="newPassword"
                placeholder="Enter new password"
                value={formData.newPassword}
                onChange={handleOnChange}
                required
                className="w-full rounded-lg bg-slate-800 border border-slate-700 p-3 pr-12 text-slate-50 placeholder-slate-400 focus:outline-none focus:border-yellow-500 text-xs sm:text-sm"
              />
              <span
                onClick={() => setShowNewPassword((prev) => !prev)}
                className="absolute right-3 top-[38px] z-[10] cursor-pointer p-1"
              >
                {showNewPassword ? (
                  <AiOutlineEyeInvisible fontSize={22} fill="#94A3B8" />
                ) : (
                  <AiOutlineEye fontSize={22} fill="#94A3B8" />
                )}
              </span>
            </div>

            <div className="relative flex flex-col gap-2">
              <label htmlFor="confirmNewPassword" className="text-[14px] text-slate-200">
                Confirm New Password <span className="text-pink-500">*</span>
              </label>
              <input
                type={showConfirmNewPassword ? "text" : "password"}
                name="confirmNewPassword"
                id="confirmNewPassword"
                placeholder="Confirm new password"
                value={formData.confirmNewPassword}
                onChange={handleOnChange}
                required
                className="w-full rounded-lg bg-slate-800 border border-slate-700 p-3 pr-12 text-slate-50 placeholder-slate-400 focus:outline-none focus:border-yellow-500 text-xs sm:text-sm"
              />
              <span
                onClick={() => setShowConfirmNewPassword((prev) => !prev)}
                className="absolute right-3 top-[38px] z-[10] cursor-pointer p-1"
              >
                {showConfirmNewPassword ? (
                  <AiOutlineEyeInvisible fontSize={22} fill="#94A3B8" />
                ) : (
                  <AiOutlineEye fontSize={22} fill="#94A3B8" />
                )}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 mt-2">
            <button
              type="submit"
              disabled={loading}
              className={`flex items-center gap-x-2 rounded-lg bg-yellow-500 py-2.5 px-6 font-semibold text-slate-950 transition-all duration-200 text-sm ${
                loading ? "opacity-70 cursor-not-allowed" : "hover:bg-yellow-400 cursor-pointer"
              }`}
            >
              {loading ? (
                <>
                  <FaSpinner className="animate-spin text-base" />
                  <span>Updating...</span>
                </>
              ) : (
                "Update"
              )}
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => navigate("/my-profile")}
              className="cursor-pointer rounded-lg bg-slate-800 border border-slate-700 py-2.5 px-5 font-medium text-slate-200 transition-all duration-200 hover:bg-slate-700 text-sm disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>

      {/* SECTION 2: CLOSE / DELETE ACCOUNT */}
      <div className="flex flex-col sm:flex-row gap-5 rounded-lg border border-pink-900/60 bg-pink-950/30 p-6 sm:p-8 md:p-10 text-slate-50 shadow-lg">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-pink-900/50 text-pink-200 border border-pink-700/50">
          <FiTrash2 className="text-3xl text-pink-400" />
        </div>

        <div className="flex flex-col space-y-4 w-full">
          <h2 className="text-lg md:text-xl font-semibold text-pink-200">Close Account</h2>
          <div className="space-y-1 text-sm text-pink-200/80 leading-relaxed">
            <p>Would you like to delete your account?</p>
            <p>
              This action is permanent and will close your account completely.
              You will receive an email confirmation upon closure.
            </p>
          </div>

          <form onSubmit={handleCloseAccount} className="mt-2 flex flex-col gap-4">
            <div className="flex flex-col gap-2 w-full max-w-[420px]">
              <label htmlFor="closureReason" className="text-sm text-slate-200">
                Reason for closing account <span className="text-pink-500">*</span>
              </label>
              <textarea
                id="closureReason"
                rows="2"
                placeholder="Why are you closing your account?"
                value={closureReason}
                onChange={(e) => setClosureReason(e.target.value)}
                required
                className="w-full rounded-lg bg-slate-800 border border-slate-700 p-3 text-slate-50 placeholder-slate-400 focus:outline-none focus:border-pink-500 text-xs sm:text-sm resize-none"
              />
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={() => {
                if (!closureReason.trim()) {
                  toast.error("Please provide a reason for account closure!")
                  return
                }
                setShowConfirmModal(true)
              }}
              className="w-fit cursor-pointer rounded-lg bg-pink-600/80 hover:bg-pink-600 py-2.5 px-5 font-medium text-white transition-all duration-200 text-sm disabled:opacity-50 flex items-center gap-x-2"
            >
              I want to delete my account
            </button>
          </form>
        </div>
      </div>

      <ConfirmModal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        onConfirm={handleCloseAccount}
        title="Close Account?"
        message="This action is permanent and will close your account completely. You will receive an email confirmation upon closure."
        confirmText="Yes, Delete My Account"
        cancelText="Cancel"
        requireTextMatch="DELETE"
        loading={loading}
      />
    </div>
  )
}

export default AccountSettings;