import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";
import { toast } from "react-hot-toast";
import { FcGoogle } from "react-icons/fc";
import { CgSpinner } from "react-icons/cg";
import { login, googleLogin } from "../../services/operations/authAPI";



const LoginForm = () => {
  
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);

  const { email, password } = formData;

  const handleOnChange = (e) => {
    setFormData((prevData) => ({
      ...prevData,
      [e.target.name]: e.target.value,
    }));
  };

  const handleOnSubmit = (e) => {
    e.preventDefault();

    if (!email || !password) {
      toast.error("Please fill all fields!");
      return;
    }

    dispatch(login(email, password, navigate));
  };


  const inputStyle = 
    "w-full h-11 bg-slate-900 border border-slate-800 rounded-xl px-4 text-sm text-slate-100 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 placeholder-slate-500 transition duration-200 tracking-wide";

  return (
    <div className="w-full bg-transparent text-white pb-20 md:pb-0">
      
      {/* Header */}
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold tracking-tight text-white">
          Welcome Back
        </h2>
        <p className="text-xs text-slate-400 mt-1 font-normal">
          Log in to manage your orders & shopping cart
        </p>
      </div>

      {/* Google Login Button */}
      <button
        type="button"
        onClick={() => googleLogin()}
        className="w-full h-11 flex items-center justify-center gap-3 bg-white hover:bg-slate-100 text-slate-800 font-semibold rounded-xl transition duration-200 shadow-md text-sm mb-5"
      >

        <FcGoogle fontSize={20}/>
        Sign in with Google
      </button>

      {/* Divider */}
      <div className="flex items-center my-6">
        <div className="flex-grow border-t border-slate-800"></div>
        <span className="px-3 text-[11px] text-slate-400 font-medium tracking-wider">
          Or Continue With Email
        </span>
        <div className="flex-grow border-t border-slate-800"></div>
      </div>

      {/* Form */}
      <form onSubmit={handleOnSubmit} className="space-y-4">
        
        {/* Email */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-300 tracking-wider mb-1.5">
            Email Address <span className="text-rose-500">*</span>
          </label>
          <input
            required
            type="email"
            name="email"
            value={email}
            onChange={handleOnChange}
            placeholder="John@example.com"
            className={inputStyle}
          />
        </div>

        {/* Password */}
        <div className="relative">
          <div className="flex justify-between items-center mb-1.5">
            <label className="block text-[11px] font-semibold text-slate-300 tracking-wider">
              Password <span className="text-rose-500">*</span>
            </label>
            <Link
              to="/forgot-password"
              className="text-[11px] text-blue-400 hover:text-blue-300 transition font-medium"
            >
              Forgot Password?
            </Link>
          </div>
          <div className="relative">
            <input
              required
              type={showPassword ? "text" : "password"}
              name="password"
              value={password}
              onChange={handleOnChange}
              placeholder="••••••••"
              className={`${inputStyle} pr-10`}
            />
            <span
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3 bottom-3 cursor-pointer text-slate-400 hover:text-white text-lg select-none"
            >
              {showPassword ? <AiOutlineEyeInvisible /> : <AiOutlineEye />}
            </span>
          </div>
        </div>

        {/* Submit Button */}
        <button
          disabled={loading}
          type="submit"
          className="w-full h-11 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl transition duration-200 mt-2 disabled:opacity-50 text-sm flex items-center justify-center gap-2 disabled:cursor-not-allowed"
        >
          {loading ? (
              <>
                <CgSpinner className="w-5 h-5 animate-spin" />
                <span>Signing In...</span>
              </>
            )
            : "Sign In →"
          }

        </button>
      </form>

      {/* Footer */}
      <p className="text-center text-xs text-slate-400 mt-6 font-normal">
        Don't have an account?{" "}
        <Link to="/signup" className="text-blue-400 hover:text-blue-300 font-semibold transition">
          Create Account
        </Link>
      </p>
    </div>
  );
};

export default LoginForm;