import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, useLocation, Outlet } from "react-router-dom";
import { getUserDetails } from "../services/operations/profileAPI";
import { FaUser, FaMapMarkerAlt, FaCog, FaShieldAlt, FaBars, FaTimes } from "react-icons/fa";
import { ACCOUNT_TYPE } from "../utils/constants";




const Profile = () => {
    
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();

    const { token, user } = useSelector((state) => state.auth)
    const isAdmin = user?.accountType === ACCOUNT_TYPE.ADMIN
    
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    useEffect(() => {
        if (token) {
            dispatch(getUserDetails(token));
        }
    }, [token, dispatch]);


    const currentTab = location.pathname.includes("/addresses") && !isAdmin
        ? "addresses"
        : location.pathname.includes("/settings")
        ? "settings"
        : "personal";

    const navTabs = [
        { id: "personal", label: "Personal Info", icon: <FaUser size={14} /> },
        ...(!isAdmin
        ? [{ id: "addresses", label: "My Addresses", icon: <FaMapMarkerAlt size={14} /> }]
        : []),
        { id: "settings", label: "Account Settings", icon: <FaCog size={14} /> },
    ];

    const handleTabClick = (tabId) => {
        if (tabId === "addresses") {
            if (isAdmin) {
                navigate("/my-profile")
            }else {
                navigate("/my-profile/addresses");
            }
        } else if (tabId === "settings") {
            navigate("/my-profile/settings");
        } else {
            navigate("/my-profile");
        }
        setIsMobileMenuOpen(false);
    };

    
    
    
    return (
        <div className="min-h-screen bg-slate-950 py-4 sm:py-8 px-3 sm:px-6 lg:px-8 text-slate-100 pb-24 sm:pb-24 md:pb-10">
            <div className="max-w-6xl mx-auto space-y-4 sm:space-y-6">
                
                <div className="flex items-center justify-between border-b border-slate-800 pb-3 sm:pb-4">
                    <h1 className="text-lg sm:text-2xl font-bold text-slate-100 tracking-wide">
                        My Account
                    </h1>

                    <button
                        onClick={() => setIsMobileMenuOpen(true)}
                        className="lg:hidden flex items-center gap-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-200 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold shadow-md transition-all cursor-pointer"
                    >
                        <FaBars className="text-indigo-400 text-sm" />
                        <span>Menu</span>
                    </button>
                </div>

                {/* ================= SLIDING DRAWER (HAMBURGER MENU) ================= */}
                {isMobileMenuOpen && (
                    <div className="fixed inset-0 z-50 flex lg:hidden">
                        <div 
                            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm transition-opacity"
                            onClick={() => setIsMobileMenuOpen(false)}
                        ></div>

                        <div className="relative w-72 max-w-[80%] bg-slate-900 border-r border-slate-800 h-full shadow-2xl p-4 flex flex-col justify-between z-10 animate-in slide-in-from-left duration-300">
                            
                            <div className="space-y-6">
                                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                                    <h2 className="text-sm font-bold text-slate-200 tracking-wider uppercase">Account Menu</h2>
                                    <button 
                                        onClick={() => setIsMobileMenuOpen(false)}
                                        className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 cursor-pointer"
                                    >
                                        <FaTimes className="text-xs" />
                                    </button>
                                </div>

                                <div className="space-y-1.5">
                                    {navTabs.map((tab) => {
                                        const isActive = currentTab === tab.id;
                                        return (
                                            <button
                                                key={tab.id}
                                                onClick={() => handleTabClick(tab.id)}
                                                className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                                                    isActive
                                                        ? "bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 shadow-md"
                                                        : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"
                                                }`}
                                            >
                                                <span className={isActive ? "text-indigo-400" : "text-slate-500"}>
                                                    {tab.icon}
                                                </span>
                                                <span>{tab.label}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            <div className="bg-slate-950/60 p-3.5 rounded-2xl border border-slate-800/80 flex items-center gap-3">
                                <FaShieldAlt className="text-indigo-400 text-base shrink-0" />
                                <p className="text-[11px] leading-tight font-medium text-slate-400">
                                    100% Secure & Encrypted Account.
                                </p>
                            </div>

                        </div>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-5 sm:gap-6 items-start">
                    
                    {/* ================= DESKTOP SIDEBAR ================= */}
                    <div className="hidden lg:block lg:col-span-1 space-y-4">
                        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-2 shadow-xl space-y-1">
                            {navTabs.map((tab) => {
                                const isActive = currentTab === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        onClick={() => handleTabClick(tab.id)}
                                        className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                                            isActive
                                                ? "bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 shadow-md shadow-indigo-500/10"
                                                : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"
                                        }`}
                                    >
                                        <span className={`shrink-0 ${isActive ? "text-indigo-400" : "text-slate-500"}`}>
                                            {tab.icon}
                                        </span>
                                        <span>{tab.label}</span>
                                    </button>
                                );
                            })}
                        </div>

                        <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 flex items-center gap-3 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-20 h-20 bg-indigo-600/10 rounded-full blur-xl pointer-events-none"></div>
                            <FaShieldAlt className="text-indigo-400 text-lg flex-shrink-0 relative z-10" />
                            <p className="text-[11px] leading-tight font-medium text-slate-400 relative z-10">
                                Your account & personal details are 100% secure with us.
                            </p>
                        </div>
                    </div>

                    {/* ================= RIGHT MAIN CONTENT ================= */}
                    <div className="col-span-1 lg:col-span-3">
                        <Outlet />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;