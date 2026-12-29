import { apiConnector } from "../../apiConnector";
import { adminStatEndpoints } from "../../apis";
import { 
    setLoading,
    setError,
    setOrderStats,
    setUserStats,
    setRevenueStats,
    setRecentOrders,
    setLowStockProducts
} from "../../../redux/slices/Admin/adminStatSlice";



const {
    GET_ALL_ORDERS_STAT_API,
    GET_ALL_USERS_STAT_API,
    GET_REVENUE_STAT_API,
    GET_RECENT_ORDERS_STAT_API,
    GET_STOCK_AVAILABILITY_STAT_API
} = adminStatEndpoints



export function fetchOrderStats (token) {
    return async (dispatch) => {
        dispatch(setLoading(true))
        dispatch(setError(null))
        try {
            const response = await apiConnector("GET", GET_ALL_ORDERS_STAT_API,
                   null,
                { 
                    Authorization: `Bearer ${token}`    
                }
            )

            console.log("GET all orders stats API response......", response)

            if(!response.data.success) {
                throw new Error(response.data.message)
            }

            dispatch(setOrderStats(response.data.stats))

        } catch (error) {
            const errorMsg = error.response?.data?.message || error.message || "Failed to fetch orders stats"
            dispatch(setError(errorMsg))
        }finally {
            dispatch(setLoading(false))
        }       
    }
}



export function fetchUserStats (token) {
    return async (dispatch) => {
        dispatch(setLoading(true))
        dispatch(setError(null))
        try {
            const response = await apiConnector("GET", GET_ALL_USERS_STAT_API, 
               null,
                { 
                    Authorization: `Bearer ${token}`    
                }
            )

            console.log("GET all users stats API response......", response)

            if(!response.data.success) {
                throw new Error(response.data.message)
            }

            dispatch(setUserStats(response.data.stats))
            
        } catch (error) {
            const errorMsg = error.response?.data?.message || error.message || "Failed to fetch users stats"
            dispatch(setError(errorMsg))
        } finally {
            dispatch(setLoading(false))
        }
    }
}



export function fetchRevenueStats (token) {
    return async (dispatch) => {
        dispatch(setLoading(true))
        dispatch(setError(null))
        try {
            const response = await apiConnector("GET", GET_REVENUE_STAT_API,
                    null,
                { 
                    Authorization: `Bearer ${token}`    
                }
            )

            console.log("GET revenue stats API response......", response)

            if(!response.data.success) {
                throw new Error(response.data.message)
            }

            dispatch(setRevenueStats(response.data.stats))

        } catch (error) {
            const errorMsg = error.response?.data?.message || error.message || "Failed to fetch revenue stats"
            dispatch(setError(errorMsg))
        }finally {
            dispatch(setLoading(false))
        }   
    }
}



export function fetchRecentOrdersStat (token) {
    return async (dispatch) => {
        dispatch(setLoading(true))
        dispatch(setError(null))
        try {
            const response = await apiConnector("GET", GET_RECENT_ORDERS_STAT_API,
                null,
                { 
                    Authorization: `Bearer ${token}`    
                }
            )

            console.log("GET recent orders API response......", response)

            if(!response.data.success) {
                throw new Error(response.data.message)
            }

            dispatch(setRecentOrders(response.data.latestOrders))

        } catch (error) {
            const errorMsg = error.response?.data?.message || error.message || "Failed to fetch recent orders"
            dispatch(setError(errorMsg))
        }finally{
            dispatch(setLoading(false))
        }
    }
}



export function fetchLowStockProductStat (token) {
    return async (dispatch) => {
        dispatch(setLoading(true))
        dispatch(setError(null))
        try {
            const response = await apiConnector("GET", GET_STOCK_AVAILABILITY_STAT_API,
                null,
                { 
                    Authorization: `Bearer ${token}`    
                }
            )

            console.log("GET low stock product stat API response......", response)

            if(!response.data.success) {
                throw new Error(response.data.message)
            }

            dispatch(setLowStockProducts(response.data.lowStockProduct))

        } catch (error) {
            const errorMsg = error.response?.data?.message || error.message || "Failed to fetch low stock product stat"
            dispatch(setError(errorMsg))
        }finally{
            dispatch(setLoading(false))
        }
    }
}


//fetch all admin stats in one function
export function fetchAllAdminStats(token, threshold = 5) {
  return async (dispatch) => {
    if (!token) return

    dispatch(setLoading(true))
    dispatch(setError(null))

    const headers = { Authorization: `Bearer ${token}` }

    const results = await Promise.allSettled([
      apiConnector("GET", GET_ALL_ORDERS_STAT_API, null, headers),
      apiConnector("GET", GET_ALL_USERS_STAT_API, null, headers),
      apiConnector("GET", GET_REVENUE_STAT_API, null, headers),
      apiConnector("GET", GET_RECENT_ORDERS_STAT_API, null, headers),
      apiConnector(
        "GET",
        `${GET_STOCK_AVAILABILITY_STAT_API}?threshold=${threshold}`,
        null,
        headers
      )
    ])

    const [ordersRes, usersRes, revenueRes, recentRes, stockRes] = results

    if (ordersRes.status === "fulfilled" && ordersRes.value?.data?.success) {
      dispatch(setOrderStats(ordersRes.value.data.stats))
    }
    if (usersRes.status === "fulfilled" && usersRes.value?.data?.success) {
      dispatch(setUserStats(usersRes.value.data.stats))
    }
    if (revenueRes.status === "fulfilled" && revenueRes.value?.data?.success) {
      dispatch(setRevenueStats(revenueRes.value.data.stats))
    }
    if (recentRes.status === "fulfilled" && recentRes.value?.data?.success) {
      dispatch(setRecentOrders(recentRes.value.data.latestOrders))
    }
    if (stockRes.status === "fulfilled" && stockRes.value?.data?.success) {
      dispatch(setLowStockProducts(stockRes.value.data.lowStockProduct))
    }

    const allFailed = results.every((r) => r.status === "rejected")
    if (allFailed) {
      dispatch(setError("Failed to fetch dashboard stats"))
    }

    dispatch(setLoading(false))
  }
}