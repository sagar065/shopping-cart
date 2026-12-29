import SignupForm from "../components/auth/SignForm";
import { FiShoppingBag, FiShield, FiTruck } from "react-icons/fi";

const Signup = () => {
  return (
    <div className="min-h-screen w-full bg-slate-950 flex items-center justify-center p-4 sm:p-6 md:p-8 font-sans">
      
      
      <div className="w-full max-w-4xl grid grid-cols-1 sm:grid-cols-12 items-center gap-6 sm:gap-6 lg:gap-12">
        
        {/* Left Side */}
        <div className="flex sm:col-span-5 flex-col justify-between border-b sm:border-b-0 sm:border-r border-slate-800/80 pb-6 sm:pb-0 sm:pr-6 lg:pr-8 h-full w-full max-w-sm sm:max-w-none mx-auto">
          
          {/* Logo */}
          <div className="flex items-center gap-2 mb-4 sm:mb-6">
            <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center text-white font-extrabold text-sm shrink-0">
              E
            </div>
            <span className="text-lg font-bold text-white tracking-tight">
              E-com<span className="text-blue-500">.</span>
            </span>
          </div>

          {/* Center Info Content */}
          <div className="my-auto w-full">
            <h1 className="text-lg sm:text-xl lg:text-2xl font-bold text-white leading-snug mb-3 sm:mb-4 text-center sm:text-left mx-auto sm:mx-0 max-w-[280px] sm:max-w-none">
              Unlock a Faster <br className="hidden sm:block" />
              <span className="text-blue-400">Shopping Experience.</span>
            </h1>

            {/* Feature Cards  */}
            <div className="space-y-2 sm:space-y-2.5 w-full">
              <div className="p-2 sm:p-2.5 bg-slate-900 border border-slate-800 rounded-xl flex items-center gap-2.5 sm:gap-3 w-full">
                <div className="p-1.5 sm:p-2 rounded-lg bg-slate-800 text-blue-400 text-xs shrink-0">
                  <FiShoppingBag />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-200 leading-tight">Express Checkout</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">Save items & buy with 1-click</p>
                </div>
              </div>

              <div className="p-2 sm:p-2.5 bg-slate-900 border border-slate-800 rounded-xl flex items-center gap-2.5 sm:gap-3 w-full">
                <div className="p-1.5 sm:p-2 rounded-lg bg-slate-800 text-emerald-400 text-xs shrink-0">
                  <FiTruck />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-200 leading-tight">Real-Time Tracking</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">Live updates on all shipments</p>
                </div>
              </div>

              <div className="p-2 sm:p-2.5 bg-slate-900 border border-slate-800 rounded-xl flex items-center gap-2.5 sm:gap-3 w-full">
                <div className="p-1.5 sm:p-2 rounded-lg bg-slate-800 text-purple-400 text-xs shrink-0">
                  <FiShield />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-200 leading-tight">Buyer Protection</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">100% secure payment gateway</p>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Note */}
          <p className="text-[10px] text-slate-500 mt-4 sm:mt-6 text-center sm:text-left">
            © {new Date().getFullYear()} E-com Inc. All rights reserved.
          </p>
        </div>

        
        {/* Right Side */}
        <div className="sm:col-span-7 flex items-center justify-center sm:pl-2 lg:pl-4">
          <div className="w-full max-w-sm">
            <SignupForm />
          </div>
        </div>

      </div>

    </div>
  );
};

export default Signup;