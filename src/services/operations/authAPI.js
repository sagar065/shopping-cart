import { endpoints } from "../apis";
import { setLoading, setToken, setError, setUser } from "../../redux/slices/authSlice"
import { apiConnector } from "../apiConnector"
import { toast } from "react-hot-toast"
import { resetWishlist } from "../../redux/slices/wishlistSlice"
import { resetCart } from "../../redux/slices/cartSlice";
import { getWishlistItems } from "./wishlistAPI";
import { getCartItems } from "./cartAPI";
import { resetAddress } from "../../redux/slices/addressSlice"
import { ACCOUNT_TYPE } from "../../utils/constants";

import { resetAdminOrders } from "../../redux/slices/Admin/adminOrderSlice"
import { resetAdminProducts } from "../../redux/slices/Admin/adminProductSlice"
import { resetAdminStats } from "../../redux/slices/Admin/adminStatSlice"
import { resetAdminUsers } from "../../redux/slices/Admin/adminUserSlice" 



const {
  SENDOTP_API,
  SIGNUP_API,
  LOGIN_API,
  RESETPASSTOKEN_API,
  RESETPASSWORD_API,
  GOOGLE_LOGIN_API,
  LOGOUT_API,
} = endpoints



export function sendOtp(email, navigate) {
  return async (dispatch) => {
    dispatch(setLoading(true))
    dispatch(setError(null))
    try {
      const response = await apiConnector("POST", SENDOTP_API, 
        {
          email,
          checkUserPresent: true,
        }
      )

      console.log("SEND OTP API response......", response)
    
      if (!response.data.success) {
        throw new Error(response.data.message)
      }

      toast.success("OTP Sent Successfully")
      if(navigate){
        navigate("/verify-email")
      }
      
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message || "Failed to send OTP"
      dispatch(setError(errorMsg))
      toast.error(errorMsg)
    }
    dispatch(setLoading(false))
  }
}


export function signUp(
  firstName,
  lastName,
  email,
  password,
  confirmPassword,
  otp,
  navigate
) {
  return async (dispatch) => {
    dispatch(setLoading(true))
    dispatch(setError(null))
    try {
      const response = await apiConnector("POST", SIGNUP_API, 
        {
          firstName,
          lastName,
          email,
          password,
          confirmPassword,
          otp
        } 
      )

      console.log("SIGN UP API response......", response)

      if (!response.data.success) {
        throw new Error(response.data.message)
      }
      toast.success("Signup Successful")
      navigate("/login")
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message || "Signup Failed"
      dispatch(setError(errorMsg))
      toast.error(errorMsg)
    }
    dispatch(setLoading(false))
  }
}

 
export function googleLogin() {
  window.location.href = GOOGLE_LOGIN_API; 
 }




 export function login(email, password, navigate) {
  return async (dispatch) => {
    dispatch(setLoading(true))
    dispatch(setError(null))
    try {
      const response = await apiConnector("POST", LOGIN_API, 
        {
          email,
          password,
        }
      )

      console.log("LOGIN API response......", response)

      if (!response.data.success) {
        throw new Error(response.data.message)
      }

      const wasReactivated = Boolean (response.data?.reactivated)
      if (wasReactivated) {
        toast.success("Welcome back! Account reactivated.")
      }else {
        toast.success("Login Successful")
      }
      localStorage.removeItem("isAccountReactivated")
      localStorage.removeItem("selectedCheckoutAddress")

     
      const userImage = response.data?.user?.image
        ? response.data.user.image
        : `https://api.dicebear.com/5.x/initials/svg?seed=${response.data.user.firstName}${response.data.user.lastName}`
      
      const userDetails = { ...response.data.user, image: userImage }
      localStorage.setItem("token", JSON.stringify(response.data?.token))
      localStorage.setItem("user", JSON.stringify(userDetails))
      
      dispatch(setToken(response.data.token))
      dispatch(setUser(userDetails))

      const isAdmin = 
        String(userDetails?.accountType || userDetails?.role || "").toUpperCase() === String(ACCOUNT_TYPE.ADMIN).toUpperCase()

        if(!isAdmin) {
          dispatch(getWishlistItems(response.data.token))
          dispatch(getCartItems(response.data.token))
        }
               
      if(isAdmin) {
        navigate("/admin")
      }else {
        navigate("/")
      }
      
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message || "Login Failed"
      dispatch(setError(errorMsg))
      toast.error(errorMsg)
    }
    dispatch(setLoading(false))
  }
}



export function getPasswordResetToken(email, setEmailSent) {
  return async (dispatch) => {
    dispatch(setLoading(true))
    dispatch(setError(null))
    try {
      const response = await apiConnector("POST", RESETPASSTOKEN_API, 
        {
          email
        }
      )

      console.log("RESETPASSTOKEN response......", response)

      if (!response.data.success) {
        throw new Error(response.data.message)
      }

      toast.success("Reset Email Sent")
      setEmailSent(true)
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message || "Failed to send reset email"
      dispatch(setError(errorMsg))
      toast.error(errorMsg)
    }
    dispatch(setLoading(false))
  }
}



export function resetPassword(password, confirmPassword, token, navigate) {
  return async (dispatch) => {
    dispatch(setLoading(true))
    dispatch(setError(null))
    try {
      const response = await apiConnector("POST", RESETPASSWORD_API, 
        {
          password,
          confirmPassword,
          token,
        }
      )

      console.log("RESETPASSWORD response......", response)

      if (!response.data.success) {
        throw new Error(response.data.message)
      }

      toast.success("Password Reset Successfully")
      navigate("/login")
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message || "Failed to reset password"
      dispatch(setError(errorMsg))
      toast.error(errorMsg)
    }
    dispatch(setLoading(false))
  }
}



export function logout(navigate, route = "/", showToast = true) {
  return async (dispatch) => {
    try {
      await apiConnector("POST", LOGOUT_API)
    } catch (error) {
      console.log("Backend cookie cleanup error:", error);
    } finally {

      if (showToast) {
        toast.success("Logged out successfully");
      }
       
        dispatch(setToken(null));
        dispatch(setUser(null));

        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("selectedCheckoutAddress")

        dispatch(resetWishlist())
        dispatch(resetCart())
        dispatch(resetAddress())

        //admin slices reset
        dispatch(resetAdminOrders())
        dispatch(resetAdminProducts())
        dispatch(resetAdminStats())
        dispatch(resetAdminUsers()) 

      if (navigate) {
        navigate(route)
      }       
    }
  }
}


