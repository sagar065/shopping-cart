import { apiConnector } from "../../apiConnector";
import { adminOrdersEndpoints, liveTrackingEndpoints } from "../../apis";
import { 
    setLoading,
    setError,
    setOrdersResponse,
    setSelectedOrder,
    updateOrderStatusInState,
    updateShipmentInState,
    syncOrderStatus
} from "../../../redux/slices/Admin/adminOrderSlice";


const {
    GET_ALL_ORDERS_API,
    GET_ORDER_DETAILS_API,
    CREATE_SHIPMENT_API,
    UPDATE_ORDER_STATUS_API
} = adminOrdersEndpoints;

const { GET_LIVE_ORDER_STATUS_API } = liveTrackingEndpoints;



export function fetchAllOrders (token, { page = 1, limit = 10, orderStatus = "All" } = {}) {
    return async (dispatch) => {
        dispatch(setLoading(true))
        dispatch(setError(null))
        try {
            const params = new URLSearchParams({
                page: String(page),
                limit: String(limit)
            })

            if(orderStatus && orderStatus !== "All") {
                params.set("orderStatus", orderStatus)
            }
            
            const response = await apiConnector("GET", 
                `${GET_ALL_ORDERS_API}?${params.toString()}`,
                   null,
                { 
                    Authorization: `Bearer ${token}`    
                }
            )

            console.log("GET all orders API response......", response)

            if(!response.data.success) {
                throw new Error(response.data.message)
            }

            dispatch(setOrdersResponse({
                    data:response.data.data || [],
                    pagination:response.data.pagination
                })
            )
        } catch (error) {
            const errorMsg = error.response?.data?.message || error.message || "Failed to fetch orders"
            dispatch(setError(errorMsg))
        }finally {
            dispatch(setLoading(false))
        }       
    }
}



export function fetchOrderDetails (token, orderId) {
    return async (dispatch) => {
        dispatch(setLoading(true))
        dispatch(setError(null))
        try {
            const response = await apiConnector("GET", 
                `${GET_ORDER_DETAILS_API}/${orderId}`, 
                null,
                { 
                    Authorization: `Bearer ${token}`    
                }
            )

            console.log("GET order details API response......", response)

            if(!response.data.success) {
                throw new Error(response.data.message)
            }

            dispatch(setSelectedOrder(response.data.orderDetails))
            
        } catch (error) {
            const errorMsg = error.response?.data?.message || error.message || "Failed to fetch order details"
            dispatch(setError(errorMsg))
        } finally {
            dispatch(setLoading(false))
        }
    }
}



export function updateOrderStatus (token, orderId, orderStatus) {
    return async (dispatch) => {
        dispatch(setLoading(true))
        dispatch(setError(null))
        try {
            const response = await apiConnector("PATCH", 
                `${UPDATE_ORDER_STATUS_API}/${orderId}`,
                { orderStatus },
                { 
                    Authorization: `Bearer ${token}`    
                }
            )

            console.log("Update orderStatus API response......", response)

            if(!response.data.success) {
                throw new Error(response.data.message)
            }

            dispatch(updateOrderStatusInState(response.data.order))

        } catch (error) {
            const errorMsg = error.response?.data?.message || error.message || "Failed to update orderStatus"
            dispatch(setError(errorMsg))
        }finally {
            dispatch(setLoading(false))
        }   
    }
}



export function createShipment (token, orderId) {
    return async (dispatch) => {
        dispatch(setLoading(true))
        dispatch(setError(null))
        try { 
            const response = await apiConnector("POST", CREATE_SHIPMENT_API,
                { orderId },
                { 
                    Authorization: `Bearer ${token}`    
                }
            )

            console.log("CREATE SHIPMENT API response......", response)

            if(!response.data.success) {
                throw new Error(response.data.message)
            }

            dispatch(updateShipmentInState({
                    orderId,
                    shipment: response.data.data
                })
            )

        } catch (error) {
            const errorMsg = error.response?.data?.message || error.message || "Failed to create shipment"
            dispatch(setError(errorMsg))
        }finally{
            dispatch(setLoading(false))
        }
    }
}



export function fetchLiveOrderStatus (token, orderId) {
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

            console.log("Fetch live order status API response......", response)

            if(!response.data.success) {
                throw new Error(response.data.message)
            }

            dispatch(syncOrderStatus({
                orderId,
                orderStatus: response.data.orderStatus
            }))

            return response;

        }catch (error) {
            const errorMsg = error.response?.data?.message || error.message || "Failed to fetch order status"
            dispatch(setError(errorMsg))
            return null
        }
    }
}



