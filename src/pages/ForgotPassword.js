import { useState } from "react";
import { HiArrowLeft } from "react-icons/hi2";
import { CgSpinner } from "react-icons/cg";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { getPasswordResetToken } from "../services/operations/authAPI";


function ResetPassword() {
  const [email, setEmail] = useState("");
  const [emailSent, setEmailSent] = useState(false);
  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.auth);

  const handleOnSubmit = (e) => {
    e.preventDefault();
    dispatch(getPasswordResetToken(email, setEmailSent))
  }

  
  
  return (
    <div className="min-h-[calc(100vh-3.5rem)] grid place-items-center p-4 bg-slate-950/50 pb-24 sm:pb-24 md:pb-10">
      <div className="w-full max-w-[440px] p-6 sm:p-8 bg-slate-800/90 rounded-2xl border border-slate-700/80 shadow-xl backdrop-blur-md">
        
        {/* Header Title */}
        <h1 className="text-xl sm:text-2xl font-bold text-slate-100">
          {!emailSent ? "Reset your password" : "Check your email"}
        </h1>

        {/* Subtitle / Instructions */}
        <p className="mt-2 mb-6 text-xs sm:text-sm text-slate-400 leading-relaxed">
          {!emailSent
            ? "Have no fear. We'll email you instructions to reset your password. If you don't have access, you can try account recovery."
            : `We have sent the password reset link to ${email}`}
        </p>

        {/* Form */}
        <form onSubmit={handleOnSubmit} className="flex flex-col gap-4">
          {!emailSent && (
            <label className="flex flex-col gap-1.5 w-full">
              <span className="text-xs font-medium text-slate-300">
                Email Address <span className="text-pink-400">*</span>
              </span>
              <input
                required
                type="email"
                name="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter email address"
                className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-lg text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </label>
          )}

          {/* Action Button with In-Button Spinner */}
          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-2.5 px-4 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold text-sm rounded-lg transition-all flex items-center justify-center gap-2 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <CgSpinner className="w-5 h-5 animate-spin" />
                <span>Sending...</span>
              </>
            ) : (
              <span>{!emailSent ? "Submit" : "Resend Email"}</span>
            )}
          </button>
        </form>

        {/* Navigation Link */}
        <div className="mt-6 pt-4 border-t border-slate-700/60 flex items-center justify-between">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-xs sm:text-sm text-slate-400 hover:text-slate-200 transition-colors"
          >
            <HiArrowLeft className="w-4 h-4" />
            <span>Back To Login</span>
          </Link>
        </div>

      </div>
    </div>
  );
}

export default ResetPassword;