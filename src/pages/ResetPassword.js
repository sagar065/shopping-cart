import { useState } from "react";
import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";
import { HiArrowLeft } from "react-icons/hi2";
import { CgSpinner } from "react-icons/cg";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { resetPassword } from "../services/operations/authAPI";


function ResetPassword() {
  
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const { loading } = useSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const { password, confirmPassword } = formData;

  const handleOnChange = (e) => {
    setFormData((prevData) => ({
      ...prevData,
      [e.target.name]: e.target.value,
    }));
  };

  const handleOnSubmit = (e) => {
    e.preventDefault();
    const token = location.pathname.split("/").at(-1);
    dispatch(resetPassword(password, confirmPassword, token, navigate))
  }

  
  
  
  
  return (
    <div className="min-h-[calc(100vh-3.5rem)] grid place-items-center p-4 bg-slate-950/50 pb-24 sm:pb-24 md:pb-10">
      <div className="w-full max-w-[440px] p-6 sm:p-8 bg-slate-800/90 rounded-2xl border border-slate-700/80 shadow-xl backdrop-blur-md">
        
        {/* Header Title */}
        <h1 className="text-xl sm:text-2xl font-bold text-slate-100">
          Choose new password
        </h1>

        {/* Subtitle */}
        <p className="mt-2 mb-6 text-xs sm:text-sm text-slate-400 leading-relaxed">
          Almost done. Enter your new password and you're all set.
        </p>

        {/* Form */}
        <form onSubmit={handleOnSubmit} className="flex flex-col gap-4">
          
          {/* New Password Field */}
          <label className="relative flex flex-col gap-1.5 w-full">
            <span className="text-xs font-medium text-slate-300">
              New Password <span className="text-pink-400">*</span>
            </span>
            <input
              required
              type={showPassword ? "text" : "password"}
              name="password"
              value={password}
              onChange={handleOnChange}
              placeholder="Enter Password"
              className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-lg text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-blue-500 transition-colors pr-10"
            />
            <span
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3 top-[34px] z-[10] cursor-pointer text-slate-400 hover:text-slate-200"
            >
              {showPassword ? (
                <AiOutlineEyeInvisible />
              ) : (
                <AiOutlineEye />
              )}
            </span>
          </label>

          {/* Confirm Password Field */}
          <label className="relative flex flex-col gap-1.5 w-full">
            <span className="text-xs font-medium text-slate-300">
              Confirm New Password <span className="text-pink-400">*</span>
            </span>
            <input
              required
              type={showConfirmPassword ? "text" : "password"}
              name="confirmPassword"
              value={confirmPassword}
              onChange={handleOnChange}
              placeholder="Confirm Password"
              className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-lg text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-blue-500 transition-colors pr-10"
            />
            <span
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              className="absolute right-3 top-[34px] z-[10] cursor-pointer text-slate-400 hover:text-slate-200"
            >
              {showConfirmPassword ? (
                <AiOutlineEyeInvisible />
              ) : (
                <AiOutlineEye />
              )}
            </span>
          </label>

          {/* Action Button with In-Button Spinner */}
          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-2.5 px-4 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-medium text-sm rounded-lg transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <CgSpinner className="w-5 h-5 animate-spin" />
                <span>Resetting Password...</span>
              </>
            ) : (
              <span>Reset Password</span>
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