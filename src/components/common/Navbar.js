import { useState, useRef, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../../services/operations/authAPI";
import { ACCOUNT_TYPE } from "../../utils/constants";
import {
  FiSearch,
  FiShoppingCart,
  FiLogOut,
  FiHeart,
  FiUser,
  FiShoppingBag,
  FiHome,
  FiLogIn,
  FiGrid,
  FiX
} from "react-icons/fi";
import { FaStore } from "react-icons/fa";





const Navbar = () => {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const location = useLocation()


  const { token, user } = useSelector((state) => state.auth || {})
  const { cart } = useSelector((state) => state.cart || { cart: [] })
  const { wishlist } = useSelector((state) => state.wishlist || { wishlist: [] })

  // Admin Check
  const isAdmin = user?.accountType === ACCOUNT_TYPE.ADMIN

  const getDisplayName = () => {
    if (!user) return "User"
    if (user.firstName) return user.firstName
    if (user.name) return user.name
    if (user.email) {
      const nameFromEmail = user.email.split("@")[0]
      return nameFromEmail.charAt(0).toUpperCase() + nameFromEmail.slice(1)
    }
    return "User"
  }

  // UI States & Ref
  const [searchQuery, setSearchQuery] = useState("")
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false)
  const dropdownRef = useRef(null)

  // Sync input with URL search param when on home/products
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const urlSearch = params.get("search") || ""
    setSearchQuery(urlSearch)
  }, [location.pathname, location.search])


  useEffect(() => {
    if (isAdmin) return

    const trimmed = searchQuery.trim()
    const params = new URLSearchParams(location.search)
    const currentUrlSearch = (params.get("search") || "").trim()

    if (trimmed === currentUrlSearch) return

    const timer = setTimeout(() => {
      if (location.pathname === "/") {
        if (trimmed) {
          navigate(`/?search=${encodeURIComponent(trimmed)}`, { replace: true })
        } else {
          navigate("/", { replace: true })
        }
      }
    }, 250)

    return () => clearTimeout(timer)
  }, [searchQuery, isAdmin, location.pathname, location.search, navigate])

  
  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsProfileDropdownOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [])

  // Search Handler
  const handleSearchSubmit = (e) => {
    e.preventDefault()
    const trimmed = searchQuery.trim()
    if (trimmed) {
      navigate(`/?search=${encodeURIComponent(trimmed)}`)
    } else {
      navigate("/")
    }
  }

  const handleClearSearch = () => {
    setSearchQuery("")
    if (location.pathname === "/" && location.search.includes("search=")) {
      navigate("/", { replace: true })
    }
  }

  // Logout Handler
  const handleLogout = () => {
    setIsProfileDropdownOpen(false)
    dispatch(logout(navigate))
  }

  if (location.pathname === "/checkout" || location.pathname === "/payment") {
    return null
  }

  
  
  return (
    <>
      {/* 1. Main Navbar (Top Bar) */}
      <nav className="bg-slate-900 border-b border-slate-800 text-slate-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8 pt-2 pb-2 sm:py-0">

          {/* Mobile Search Bar */}
          {!isAdmin && (
            <div className="block sm:hidden pt-1 pb-1.5">
              <form onSubmit={handleSearchSubmit}>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search products, brands..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-slate-800 text-slate-200 placeholder-slate-400 text-xs sm:text-sm rounded-full pl-8 pr-8 py-2 border border-slate-700 focus:outline-none focus:border-blue-500"
                  />
                  <FiSearch className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-3" />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={handleClearSearch}
                      aria-label="Clear search"
                      className="text-slate-400 hover:text-slate-200 absolute right-2.5 top-2.5 cursor-pointer"
                    >
                      <FiX className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </form>
            </div>
          )}

          {/* Main Navigation Bar */}
          <div className="flex items-center justify-between h-12 sm:h-16 gap-1.5 sm:gap-3">

            {/* Logo */}
            <Link
              to={isAdmin ? "/admin" : "/"}
              className="flex items-center gap-1.5 text-lg sm:text-xl font-bold text-blue-500 shrink-0"
            >
              <span className="bg-blue-600 border border-blue-400/50 text-white px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg text-sm sm:text-base font-extrabold shadow-sm">
                E
              </span>
              <span>{isAdmin ? "Ecom Admin" : "Ecom."}</span>
            </Link>

            {/* Desktop Search Bar */}
            {!isAdmin && (
              <form onSubmit={handleSearchSubmit} className="flex-1 max-w-md hidden sm:block">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search products, brands..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-slate-800 text-slate-200 placeholder-slate-400 text-sm rounded-full pl-10 pr-9 py-2 border border-slate-700 focus:outline-none focus:border-blue-500 transition-all"
                  />
                  <FiSearch className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={handleClearSearch}
                      aria-label="Clear search"
                      className="text-slate-400 hover:text-slate-200 absolute right-3 top-2.5 cursor-pointer"
                    >
                      <FiX className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </form>
            )}

            {/* Action Icons & Auth Section */}
            <div className="flex items-center gap-1 sm:gap-3 shrink-0 mr-1 sm:mr-2">

              {/* Wishlist & Cart Icons */}
              {!isAdmin && (
                <>
                  {/* Wishlist Icon */}
                  <Link
                    to="/wishlist"
                    className="relative hidden md:block p-1 sm:p-2 transition-all duration-300 group"
                    title="Wishlist"
                  >
                    <FiHeart
                      className={`w-4.5 h-4.5 sm:w-5 sm:h-5 transition-all duration-300 ${
                        wishlist && wishlist.length > 0
                          ? "text-rose-500 fill-rose-500 drop-shadow-[0_0_8px_rgba(244,63,94,0.6)] scale-110"
                          : "text-slate-300 hover:text-rose-400"
                      }`}
                    />
                    {wishlist && wishlist.length > 0 && (
                      <span className="absolute top-1 right-1 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-slate-900 animate-pulse" />
                    )}
                  </Link>

                  {/* Cart Icon */}
                  <Link
                    to="/cart"
                    className="relative p-1.5 sm:p-2 text-slate-300 hover:text-blue-400 transition-colors"
                    title="Cart"
                  >
                    <FiShoppingCart className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
                    {cart && cart.length > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 bg-blue-600 text-white text-[9px] font-bold w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full flex items-center justify-center">
                        {cart.length}
                      </span>
                    )}
                  </Link>
                </>
              )}

              {/* Auth Section */}
              {token !== null ? (
                /* Logged-In User Profile Button & Dropdown */
                <div className="relative ml-1" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setIsProfileDropdownOpen((prev) => !prev)}
                    className="flex items-center gap-1.5 p-1 rounded-full hover:bg-slate-800 focus:outline-none ring-2 ring-transparent hover:ring-blue-500 transition-all cursor-pointer"
                  >
                    {user?.image ? (
                      <img
                        src={user.image}
                        alt="profile"
                        className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover border border-slate-700"
                      />
                    ) : (
                      <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-blue-600/20 text-blue-400 flex items-center justify-center border border-blue-500/30 font-bold text-xs sm:text-sm">
                        {getDisplayName().charAt(0).toUpperCase()}
                      </div>
                    )}

                    <span className="text-xs sm:text-sm font-medium text-slate-200 max-w-[80px] sm:max-w-[120px] truncate pr-1">
                      Hi, {getDisplayName()}
                    </span>
                  </button>

                  {/* Profile Dropdown Menu */}
                  {isProfileDropdownOpen && (
                    <div className="absolute right-0 top-full mt-2 w-52 sm:w-56 bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl p-2 z-[999]">
                      <div className="px-3 py-2 mb-1 bg-slate-900/60 rounded-xl border border-slate-700/50">
                        <p className="text-sm font-semibold text-white truncate">
                          {user?.firstName
                            ? `${user?.firstName} ${user?.lastName || ""}`
                            : (user?.name || user?.displayName || "User Profile")}
                        </p>
                        <p className="text-xs text-slate-400 truncate mt-0.5">
                          {user?.email || "Logged in"}
                        </p>
                      </div>

                      <div className="space-y-1 my-1">
                        {isAdmin ? (
                          <Link
                            to="/"
                            onClick={() => setIsProfileDropdownOpen(false)}
                            className="hidden md:flex items-center gap-2.5 px-3 py-2 text-sm font-medium text-slate-200 hover:text-white bg-slate-800 hover:bg-slate-700/70 rounded-xl transition-all group"
                          >
                            <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                              <FaStore className="w-4 h-4" />
                            </div>
                            <span>View Store</span>
                          </Link>
                        ) : (
                          <Link
                            to="/"
                            onClick={() => setIsProfileDropdownOpen(false)}
                            className="hidden md:flex items-center gap-2.5 px-3 py-2 text-sm font-medium text-slate-200 hover:text-white bg-slate-800 hover:bg-slate-700/70 rounded-xl transition-all group"
                          >
                            <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                              <FiHome className="w-4 h-4" />
                            </div>
                            <span>Home / Products</span>
                          </Link>
                        )}

                        {isAdmin && (
                          <Link
                            to="/admin"
                            onClick={() => setIsProfileDropdownOpen(false)}
                            className="hidden md:flex items-center gap-2.5 px-3 py-2 text-sm font-medium text-slate-200 hover:text-white bg-slate-800 hover:bg-slate-700/70 rounded-xl transition-all group"
                          >
                            <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                              <FiGrid className="w-4 h-4" />
                            </div>
                            <span>Dashboard</span>
                          </Link>
                        )}

                        <Link
                          to="/my-profile"
                          onClick={() => setIsProfileDropdownOpen(false)}
                          className="hidden md:flex items-center gap-2.5 px-3 py-2 text-sm font-medium text-slate-200 hover:text-white bg-slate-800 hover:bg-slate-700/70 rounded-xl transition-all group"
                        >
                          <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                            <FiUser className="w-4 h-4" />
                          </div>
                          <span>My Profile</span>
                        </Link>

                        {!isAdmin && (
                          <Link
                            to="/my-orders"
                            onClick={() => setIsProfileDropdownOpen(false)}
                            className="hidden md:flex items-center gap-2.5 px-3 py-2 text-sm font-medium text-slate-200 hover:text-white bg-slate-800 hover:bg-slate-700/70 rounded-xl transition-all group"
                          >
                            <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 group-hover:bg-amber-600 group-hover:text-white transition-colors">
                              <FiShoppingBag className="w-4 h-4" />
                            </div>
                            <span>My Orders</span>
                          </Link>
                        )}
                      </div>

                      <div className="border-t border-slate-700/60 my-1" />

                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-sm font-medium text-rose-400 hover:text-rose-300 bg-rose-500/5 hover:bg-rose-500/15 rounded-xl transition-all group mt-1 cursor-pointer"
                      >
                        <div className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 group-hover:bg-rose-500 group-hover:text-white transition-colors">
                          <FiLogOut className="w-4 h-4" />
                        </div>
                        <span>Logout</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="hidden md:flex items-center ml-3">
                  <Link
                    to="/login"
                    className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs sm:text-sm font-medium bg-blue-600/90 hover:bg-blue-600 text-white rounded-lg shadow-sm border border-blue-500/40 transition-all whitespace-nowrap"
                  >
                    <FiLogIn className="w-3.5 h-3.5" />
                    <span>Log in</span>
                  </Link>
                </div>
              )}

            </div>
          </div>
        </div>
      </nav>

      {/* 2. Mobile & Tablet Bottom Navigation Bar */}
      {location.pathname !== "/checkout" && location.pathname !== "/payment" && (
        <div className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-900 border-t border-slate-800 py-2 px-4 z-40 shadow-2xl">
          <div className={`grid ${isAdmin ? "grid-cols-3" : "grid-cols-4"} items-center justify-items-center w-full`}>

            {isAdmin ? (
              <>
                <Link
                  to="/admin"
                  className="flex flex-col items-center justify-center gap-0.5 text-slate-400 hover:text-blue-400 active:text-blue-500 transition-colors w-full py-1"
                >
                  <FiGrid className="w-5 h-5" />
                  <span className="text-[10px] font-medium">Dashboard</span>
                </Link>

                <Link
                  to="/"
                  className="flex flex-col items-center justify-center gap-0.5 text-slate-400 hover:text-blue-400 active:text-blue-500 transition-colors w-full py-1"
                >
                  <FaStore className="w-5 h-5" />
                  <span className="text-[10px] font-medium">Store</span>
                </Link>

                <Link
                  to="/my-profile"
                  className="flex flex-col items-center justify-center gap-0.5 text-slate-400 hover:text-blue-400 active:text-blue-500 transition-colors w-full py-1"
                >
                  <FiUser className="w-5 h-5" />
                  <span className="text-[10px] font-medium">Profile</span>
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/"
                  className="flex flex-col items-center justify-center gap-0.5 text-slate-400 hover:text-blue-400 active:text-blue-500 transition-colors w-full py-1"
                >
                  <FiHome className="w-5 h-5" />
                  <span className="text-[10px] font-medium">Home</span>
                </Link>

                <Link
                  to="/wishlist"
                  className="flex flex-col items-center justify-center gap-0.5 transition-colors w-full py-1"
                >
                  <div className="relative">
                    <FiHeart
                      className={`w-5 h-5 transition-all duration-300 ${
                        wishlist && wishlist.length > 0
                          ? "text-rose-500 fill-rose-500 drop-shadow-[0_0_6px_rgba(244,63,94,0.5)]"
                          : "text-slate-400"
                      }`}
                    />
                    {wishlist && wishlist.length > 0 && (
                      <span className="absolute -top-0.5 -right-1 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-slate-900" />
                    )}
                  </div>
                  <span className={`text-[10px] font-medium ${
                    wishlist && wishlist.length > 0 ? "text-rose-400" : "text-slate-400"
                  }`}>
                    Wishlist
                  </span>
                </Link>

                <Link
                  to={token ? "/my-orders" : "/login"}
                  className="flex flex-col items-center justify-center gap-0.5 text-slate-400 hover:text-amber-400 active:text-amber-500 transition-colors w-full py-1"
                >
                  <FiShoppingBag className="w-5 h-5" />
                  <span className="text-[10px] font-medium">Orders</span>
                </Link>

                <Link
                  to={token ? "/my-profile" : "/login"}
                  className="flex flex-col items-center justify-center gap-0.5 text-slate-400 hover:text-blue-400 active:text-blue-500 transition-colors w-full py-1"
                >
                  <FiUser className="w-5 h-5" />
                  <span className="text-[10px] font-medium">
                    {token ? "Profile" : "Login"}
                  </span>
                </Link>
              </>
            )}

          </div>
        </div>
      )}
    </>
  )
}

export default Navbar;