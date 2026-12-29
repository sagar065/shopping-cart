import { customerOrderEndpoints, liveTrackingEndpoints } from "../apis" 
import { apiConnector } from "../apiConnector"
import { setOrders, setLoading, setError } from "../../redux/slices/orderSlice"


const {
    GET_ALL_ORDER_API,
    GET_ORDER_DETAILS_API,
    CANCEL_ORDER_API,
    DOWNLOAD_INVOICE_API
} = customerOrderEndpoints;

const {
    GET_LIVE_TRACKING_API,
    GET_LIVE_ORDER_STATUS_API,
}= liveTrackingEndpoints;



export function getAllOrders (token) {
    return async(dispatch) => {
        dispatch(setLoading(true))
        dispatch(setError(null))
        try{
            const response = await apiConnector("GET", GET_ALL_ORDER_API,
                null,
                {
                    Authorization: `Bearer ${token}`
                }
            )

            console.log("Get all orders API response......", response)

            if(!response.data.success) {
                throw new Error(response.data.message)
            }

            dispatch(setOrders(response.data.orders))
        }catch (error) {
            const errorMsg = error.response?.data?.message || error.message || "Failed to fetch orders"
            dispatch(setError(errorMsg))
        }finally {
            dispatch(setLoading(false))
        }
    }
}



export function getOrderDetails (orderId, token) {
    return async(dispatch) => {
        dispatch(setLoading(true))
        dispatch(setError(null))
        try{
            const response = await apiConnector("GET", 
                `${GET_ORDER_DETAILS_API}/${orderId}`,
                null,
                {
                    Authorization: `Bearer ${token}`
                }
            )

            console.log("Get order details API response......", response)

            if(!response.data.success) {
                throw new Error(response.data.message)
            }

            return response;

        }catch (error) {
            const errorMsg = error.response?.data?.message || error.message || "Failed to fetch order details"
            dispatch(setError(errorMsg))
            return null
        }finally {
            dispatch(setLoading(false))
        }
    }
}



export function cancelOrder (orderId, token) {
    return async(dispatch) => {
        dispatch(setError(null))
        try{
            const response = await apiConnector("PATCH", 
                `${CANCEL_ORDER_API}/${orderId}`,
                null,
                {
                    Authorization: `Bearer ${token}`
                }
            )

            console.log("Cancel order API response......", response)

            if(!response.data.success) {
                throw new Error(response.data.message)
            }

            return response;

        }catch (error) {
            const errorMsg = error.response?.data?.message || error.message || "Failed to cancel order"
            dispatch(setError(errorMsg))
            return null
        }
    }
}



export function getLiveTrackingDetails (awb, token) {
    return async(dispatch) => {
        dispatch(setError(null))
        try{
            const response = await apiConnector("GET", 
                `${GET_LIVE_TRACKING_API}/${awb}`,
                null,
                {
                    Authorization: `Bearer ${token}`
                }
            )

            console.log("Get live tracking API response......", response)

            if(!response.data.success) {
                throw new Error(response.data.message)
            }

            return response;

        }catch (error) {
            const errorMsg = error.response?.data?.message || error.message || "Failed to track order"
            dispatch(setError(errorMsg))
            return null
        }
    }
}



export function getLiveOrderStatus (orderId, token) {
    return async(dispatch) => {
        dispatch(setError(null))
        try{
            const response = await apiConnector("GET", 
                `${GET_LIVE_ORDER_STATUS_API}/${orderId}`,
                null,
                {
                    Authorization: `Bearer ${token}`
                }
            )

            console.log("Get live order status API response......", response)

            if(!response.data.success) {
                throw new Error(response.data.message)
            }

            return response;

        }catch (error) {
            const errorMsg = error.response?.data?.message || error.message || "Failed to get order status"
            dispatch(setError(errorMsg))
            return null
        }
    }
}



export function downloadInvoice(orderId, token) {
  return async (dispatch) => {
    dispatch(setError(null))
    try {
      const response = await fetch(`${DOWNLOAD_INVOICE_API}/${orderId}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        credentials: "include",
      })

      if (!response.ok) {
        throw new Error("Failed to download invoice")
      }

      const arrayBuffer = await response.arrayBuffer()
      return { data: arrayBuffer, status: response.status }
    } catch (error) {
      const errorMsg = error?.message || "Failed to download invoice"
      dispatch(setError(errorMsg))
      return null
    }
  }
}