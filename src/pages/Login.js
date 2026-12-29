import { useEffect } from "react";
import LoginForm from "../components/auth/LoginForm";
import { FiCheckCircle, FiStar } from "react-icons/fi";
import { toast } from "react-toastify"




const Login = () => {

  useEffect(() => {
    if(sessionStorage.getItem("sessionExpired") === "true")
      setTimeout(() => {   
        toast.error("Your session has expired. Please log in again.")     
    }, 100)
    sessionStorage.removeItem("sessionExpired")
  }, [])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const authError = params.get("error")

    if (authError) {
      setTimeout(() => {
        toast.error(decodeURIComponent(authError))
      }, 100)
      window.history.replaceState({}, document.title, window.location.pathname)
    }
  }, [])



  
  return (
    <div className="min-h-screen w-full bg-slate-950 flex items-center justify-center p-4 sm:p-6 md:p-8 font-sans">
      
      <div className="w-full max-w-4xl grid grid-cols-1 sm:grid-cols-12 items-center gap-6 sm:gap-8 lg:gap-12">
        
        {/* Left Side */}
        <div className="flex sm:col-span-5 flex-col justify-between border-b sm:border-b-0 sm:border-r border-slate-800/80 pb-6 sm:pb-0 sm:pr-6 lg:pr-8 h-full w-full max-w-sm sm:max-w-none mx-auto">
          
          {/* Logo */}
          <div className="flex items-center gap-2 mb-6 sm:mb-8">
            <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center text-white font-extrabold text-sm shrink-0 shadow-lg shadow-blue-600/30">
              E
            </div>
            <span className="text-lg font-bold text-white tracking-tight">
              E-com<span className="text-blue-500">.</span>
            </span>
          </div>

          {/* Center Info Section */}
          <div className="my-auto w-full space-y-6">
            
            {/* Returning User Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse"></span>
              Welcome Back Member
            </div>

            {/* Main Hero Text */}
            <div>
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white leading-tight tracking-tight mb-2 text-center sm:text-left">
                Your Saved Cart & Orders Are Waiting.
              </h1>
              <p className="text-xs text-slate-400 leading-relaxed text-center sm:text-left">
                Sign in to quickly pick up where you left off and complete your purchase with saved preferences.
              </p>
            </div>

            {/* Quick Stat */}
            <div className="pt-2 border-t border-slate-900 space-y-2.5">
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <FiCheckCircle className="text-blue-500 shrink-0 text-sm" />
                <span>Instant access to saved cart items</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <FiCheckCircle className="text-blue-500 shrink-0 text-sm" />
                <span>Track order history & active deliveries</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <FiCheckCircle className="text-blue-500 shrink-0 text-sm" />
                <span>Exclusive member-only discounts</span>
              </div>
            </div>

            {/* Mini Quote/Trust Element */}
            <div className="p-3.5 bg-slate-900/60 rounded-2xl border border-slate-800/60 backdrop-blur-sm">
              <div className="flex items-center gap-1 text-amber-400 text-xs mb-1">
                <FiStar /><FiStar /><FiStar /><FiStar /><FiStar />
              </div>
              <p className="text-[11px] text-slate-300 italic leading-snug">
                "Fastest checkout experience I've used on any shopping app."
              </p>
              <p className="text-[10px] text-slate-500 font-medium mt-1">
                — Verified Buyer
              </p>
            </div>

          </div>

          {/* Footer Note */}
          <p className="text-[10px] text-slate-500 mt-6 sm:mt-8 text-center sm:text-left">
            © {new Date().getFullYear()} E-com Inc. All rights reserved.
          </p>
        </div>

        {/* Right Side: Login Form */}
        <div className="sm:col-span-7 flex items-center justify-center sm:pl-2 lg:pl-4">
          <div className="w-full max-w-sm">
            <LoginForm />
          </div>
        </div>

      </div>

    </div>
  );
};

export default Login;