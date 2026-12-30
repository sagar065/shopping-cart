import { Routes, Route, useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setToken, setUser } from "./redux/slices/authSlice"; 
import { getWishlistItems } from "./services/operations/wishlistAPI"
import { getCartItems } from "./services/operations/cartAPI"
import { ACCOUNT_TYPE } from "./utils/constants"
import { resetCart } from "./redux/slices/cartSlice"



//Pages
import Signup from "./pages/Signup"
import Login from "./pages/Login"
import VerifyEmail from "./pages/VerifyEmail"
import AllProducts from "./pages/AllProducts"
import Cart from "./pages/Cart"
import ForgotPassword from "./pages/ForgotPassword"
import ResetPassword from "./pages/ResetPassword"
import ProductDetails from "./pages/ProductDetails"
import Wishlist from "./pages/Wishlist"
import ProductReviews from "./pages/ProductReviews"
import Profile from "./pages/Profile"
import Checkout from "./pages/Checkout"
import Payment from "./pages/Payment"
import MyOrders from "./pages/MyOrders"
import OrderDetails from "./pages/OrderDetails"

//Components
import Navbar from "./components/common/Navbar"
import AccountSettings from "./components/profile/AccountSettings"
import PersonalInfo from "./components/profile/PersonalInfo"
import Addresses from "./components/address/Addresses"
import ProtectedRoute from "./components/auth/ProtectedRoute"


//Admin pages and Components
import AdminDashboard from "./pages/admin/AdminDashboard"
import AdminOrders from "./pages/admin/AdminOrders"
import AdminProducts from "./pages/admin/AdminProducts"
import AdminUsers from "./pages/admin/AdminUsers"
import AdminLayout from "./components/admin/AdminLayout"
import AdminBlockRoute from "./components/auth/AdminBlockRoute"





 
function App () {
 const dispatch = useDispatch()
 const navigate = useNavigate()
 const { token, user } = useSelector((state) => state.auth)


 useEffect(() => {
  const urlParams = new URLSearchParams(window.location.search)
  const urlToken = urlParams.get("token") || urlParams.get("jwt") || urlParams.get("accessToken")
  const isReactivatedFromUrl = urlParams.get("reactivated") === "true"
  const savedToken = localStorage.getItem("token") || token

  let savedUser = user
  if(!savedUser) {
    try{
      const rawUser = localStorage.getItem("user")
      savedUser = rawUser ? JSON.parse(rawUser) : null
    }catch(e) {
      savedUser = null
    }
  }
   
  //Google login case
  let formattedUser = null
  
  if (urlToken && urlToken !== "null" && urlToken !== "undefined") {
    dispatch(setToken(urlToken))
    localStorage.setItem("token", urlToken)

    try {
      const base64Url = urlToken.split('.')[1]
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
      const decodedUser = JSON.parse(window.atob(base64))

      if (decodedUser) {
          const emailUsername = decodedUser.email ? decodedUser.email.split("@")[0] : "User"
    
          const derivedName = decodedUser.firstName || decodedUser.name || emailUsername

          formattedUser = {
            ...decodedUser,
            firstName: derivedName,
            image: decodedUser.image || decodedUser.picture || null,
          }

        dispatch(setUser(formattedUser))
        localStorage.setItem("user", JSON.stringify(formattedUser))
      }

    } catch (e) {
      console.error("Token decode Error:", e)
    }

    const rawGoogleRole = formattedUser?.accountType ||
                          formattedUser?.role ||
                          savedUser?.accountType || 
                          savedUser?.role || 
                          ""

    const isGoogleAdmin = rawGoogleRole === ACCOUNT_TYPE.ADMIN
    if(!isGoogleAdmin) {
      dispatch(getWishlistItems(urlToken))
    }

    if (isReactivatedFromUrl) {
      toast.success("Welcome back! Account reactivated.")
    }
    localStorage.removeItem("isAccountReactivated")
    localStorage.removeItem("selectedCheckoutAddress")

    window.history.replaceState({}, document.title, window.location.pathname)
    if(isGoogleAdmin) {
      navigate("/admin")
    }
  
  } else if (savedToken && savedToken !== "null" && savedToken !== "undefined") {
    //Normal login case
    dispatch(setToken(savedToken))
    if(savedUser?.accountType !== ACCOUNT_TYPE.ADMIN) {
      dispatch(getWishlistItems(savedToken)) 
    } 
  }

  //login case + Guset user case
  const validUrlToken = (urlToken && urlToken !== "null" && urlToken !== "undefined") 
                        ? urlToken 
                        : null
  const validSavedToken = (savedToken && savedToken !== "null" && savedToken !== "undefined") 
                          ? savedToken 
                          : null
  const activeToken = validUrlToken || validSavedToken
  const activeRole = formattedUser?.accountType ||
                      formattedUser?.role || 
                      savedUser?.accountType ||
                      savedUser?.role || 
                      ""
  const isAdmin = activeRole === ACCOUNT_TYPE.ADMIN
  
  if(activeToken) {
    if(!isAdmin) {
      dispatch(getCartItems(activeToken))
    }
  } else {
    if(sessionStorage.getItem("sessionExpired") === "true" || !localStorage.getItem("user")) {
      dispatch(resetCart())
      localStorage.removeItem("selectedCheckoutAddress")
      sessionStorage.removeItem("sessionExpired")
      return;
    } 
   // Guest user case
    dispatch(getCartItems())
  }
  
}, [dispatch, navigate])
 

 


return(
    <div className="min-h-screen">
      <Navbar/>
      
        <Routes>
              <Route path="/signup" element={<Signup/>} />
              <Route path="/verify-email" element={<VerifyEmail/>} />
              <Route path="/login" element={<Login/>} />
              <Route path="/" element={<AllProducts/>} />
              <Route 
                path="/cart" 
                element={
                  <AdminBlockRoute>
                    <Cart/>
                  </AdminBlockRoute>
                } 

              />
              <Route path="/forgot-password" element={<ForgotPassword/>} />
              <Route path="/reset-password/:token" element={<ResetPassword/>} />
              <Route path="/product-details/:productId" element={<ProductDetails/>} />
              <Route path="/product-reviews/:productId" element={<ProductReviews/>} />
            



              {/* Protected Route for customer */}
              
              <Route 
                path="/wishlist" 
                element={
                  <ProtectedRoute allowedRole={[ACCOUNT_TYPE.CUSTOMER]}>
                    <Wishlist />
                  </ProtectedRoute>
                }  
              />
              
              <Route 
                  path="/my-profile" 
                  element={
                    <ProtectedRoute allowedRole={[ACCOUNT_TYPE.CUSTOMER, ACCOUNT_TYPE.ADMIN]}>
                      <Profile />
                    </ProtectedRoute>
                  }  
              >
                  <Route index element={<PersonalInfo/>} />
                  <Route 
                    path="addresses" 
                    element={
                      <ProtectedRoute allowedRole={[ACCOUNT_TYPE.CUSTOMER]}>
                        <Addresses/>
                      </ProtectedRoute>
                    } 
                  />
                  <Route path="settings" element={<AccountSettings/>} />
              </Route>

              <Route
                path="/checkout"
                element={
                  <ProtectedRoute allowedRole={[ACCOUNT_TYPE.CUSTOMER]}>
                    <Checkout/>
                  </ProtectedRoute>
                }
              />
              
              <Route
                path="/payment"
                element={
                  <ProtectedRoute allowedRole={[ACCOUNT_TYPE.CUSTOMER]}>
                    <Payment/>
                  </ProtectedRoute>
                }
              />
              
              <Route
                path="/my-orders"
                element={
                  <ProtectedRoute allowedRole={[ACCOUNT_TYPE.CUSTOMER]}>
                    <MyOrders/>
                  </ProtectedRoute>
                }
              />
              
              <Route
                path="/order-details/:orderId"
                element={
                  <ProtectedRoute allowedRole={[ACCOUNT_TYPE.CUSTOMER]}>
                    <OrderDetails/>
                  </ProtectedRoute>
                }
              />

              
              {/* Protected Route for admin */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRole={[ACCOUNT_TYPE.ADMIN]}>
                      <AdminLayout/>
                  </ProtectedRoute>   
                }
              >
                <Route index element={<AdminDashboard/>} />
                <Route path="orders" element={<AdminOrders/>} />
                <Route path="products" element={<AdminProducts/>} />
                <Route path="users" element={<AdminUsers/>} />
              </Route>
            
        </Routes>
  
    </div>
    
  )
}

export default App
