import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import { CgSpinner } from "react-icons/cg";
import { sendOtp, signUp } from "../services/operations/authAPI";

const VerifyEmail = () => {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const dispatch = useDispatch();
  const navigate = useNavigate();

 
  const { signupData, loading } = useSelector((state) => state.auth);


  useEffect(() => {
    if (!signupData) {
      toast.error("Please fill the signup form first!");
      navigate("/signup");
    }
  }, [signupData, navigate]);


  // 2. Multi-Box OTP Input Handling 
  const handleOtpChange = (element, index) => {
    if (isNaN(element.value)) return false;

    let newOtp = [...otp];
    newOtp[index] = element.value;
    setOtp(newOtp);

    
    if (element.value !== "" && element.nextSibling) {
      element.nextSibling.focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      e.target.previousSibling.focus();
    }
  };

  
  const handleVerifyAndSignup = (e) => {
    e.preventDefault();

    const fullOtp = otp.join("");

    if (fullOtp.length !== 6) {
      toast.error("Please enter a valid 6-digit OTP");
      return;
    }

    const { firstName, lastName, email, password, confirmPassword } = signupData;

    dispatch(
      signUp(
        firstName,
        lastName,
        email,
        password,
        confirmPassword,
        fullOtp,
        navigate
      )
    );
  };

  
  
  return (
    <div className="min-h-screen w-full bg-slate-950 flex items-center justify-center p-4 sm:p-6 font-sans pb-24 sm:pb-24 md:pb-10">
      
      {/* Outer Card */}
      <div className="w-full max-w-md bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
        
        {/* Header Logo */}
        <div className="flex justify-center items-center gap-2 mb-6">
          <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white font-extrabold text-base shadow-lg shadow-blue-600/30 shrink-0">
            E
          </div>
          <span className="text-xl font-bold text-white tracking-tight">
            E-commerce<span className="text-blue-500">.</span>
          </span>
        </div>

        {/* Icon */}
        <div className="flex justify-center mb-5">
          <div className="w-14 h-14 bg-blue-600/10 border border-blue-500/20 text-blue-400 rounded-2xl flex items-center justify-center text-2xl shadow-inner">
            ✉️
          </div>
        </div>

        {/* Heading & Email Text */}
        <div className="text-center mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Verify Email
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-2 leading-relaxed">
            A verification code has been sent to <br />
            <span className="font-semibold text-blue-400 break-all">
              {signupData?.email || "your email address"}
            </span>
          </p>
        </div>

        {/* OTP Form */}
        <form onSubmit={handleVerifyAndSignup} className="space-y-6">
          
          {/* OTP Boxes */}
          <div className="flex items-center justify-between gap-1.5 sm:gap-2">
            {otp.map((data, index) => (
              <input
                key={index}
                type="text"
                maxLength="1"
                value={data}
                onChange={(e) => handleOtpChange(e.target, index)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                onFocus={(e) => e.target.select()}
                className="w-11 h-12 sm:w-12 sm:h-14 text-center text-lg sm:text-xl font-bold text-white bg-slate-950 border border-slate-800 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all duration-200"
              />
            ))}
          </div>

          {/* Submit Button */}
          <button
            disabled={loading}
            type="submit"
            className="w-full py-3.5 px-4 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white font-semibold text-sm rounded-xl transition-all duration-200 shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
                <>
                  <CgSpinner className="w-5 h-5 animate-spin" />
                  <span>Verifying...</span>
                </>
              ) : 
              "Verify & Complete Signup"
            }
          </button>
        </form>

        {/* Footer Links */}
        <div className="mt-8 pt-6 border-t border-slate-800/80 flex items-center justify-between text-xs">
          <Link
            to="/signup"
            className="text-slate-400 hover:text-white transition-colors flex items-center gap-1"
          >
            ← Back to Signup
          </Link>

          <button
            type="button"
            onClick={() => dispatch(sendOtp(signupData?.email, navigate))}
            className="text-blue-400 hover:text-blue-300 font-semibold transition-colors flex items-center gap-1"
          >
            Resend OTP 🔄
          </button>
        </div>

        {/* Footer Copyright */}
        <p className="text-[10px] text-slate-500 text-center mt-6">
          © {new Date().getFullYear()} E-commerce Inc. All rights reserved.
        </p>

      </div>
    </div>
  );
};

export default VerifyEmail;