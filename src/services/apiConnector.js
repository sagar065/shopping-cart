import axios from "axios";
import { store } from "../redux/store"
import { resetCart } from "../redux/slices/cartSlice";
import { resetWishlist } from "../redux/slices/wishlistSlice";
import { resetAddress } from "../redux/slices/addressSlice";
import { logout as resetAuth } from "../redux/slices/authSlice"

export const axiosInstance = axios.create({
                            withCredentials: true
})


axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token")
    if (token && token !== "null" && token !== "undefined") {
      config.headers.Authorization = `Bearer ${token}`
    } else {
      delete config.headers.Authorization
    }
    
    return config
  },
  (error) => Promise.reject(error)
)



axiosInstance.interceptors.response.use(
  (response) => response, 
  (error) => {
    const currentPath = window.location.pathname
    const isAuthPage = currentPath.includes("/login") || currentPath.includes("/signup") || currentPath.includes("/verify-email") || currentPath.includes("/change-password")
    
    if (error.response && error.response.status === 401 && !isAuthPage) {
      localStorage.removeItem("token")
      localStorage.removeItem("user")
      localStorage.removeItem("cart")
      localStorage.removeItem("wishlist")
      localStorage.removeItem("address")

      store.dispatch(resetAuth())
      store.dispatch(resetCart())
      store.dispatch(resetWishlist())
      store.dispatch(resetAddress())

      sessionStorage.setItem("sessionExpired", "true")
      window.location.href = "/login"
      return Promise.reject(error)
    }
    return Promise.reject(error)
  }
)



export const apiConnector = (method, url, bodyData, headers, params) => {
  return axiosInstance({
    method: `${method}`,
    url: `${url}`,
    data: bodyData ? bodyData : null,
    headers: headers ? headers : undefined,
    params: params ? params : null,
    withCredentials: true,
  })
}
