import { customerPaymentEndpoints } from "../apis"
import { apiConnector } from "../apiConnector"
import { 
    setLoading, 
    setError 
} from "../../redux/slices/orderSlice"

const {
    CAPTURE_PAYMENT_API,
    VERIFY_PAYMENT_API
} = customerPaymentEndpoints;




export function buyProduct (bodyData, token) {
    return async (dispatch) => {
        dispatch(setLoading(true))
        dispatch(setError(null))
        try {
            const response = await apiConnector("POST", CAPTURE_PAYMENT_API,
                bodyData,
                { 
                    Authorization: `Bearer ${token}`    
                }
            )
            
            console.log("CAPUTURE payment API response......", response)

            if(!response.data.success) {
                throw new Error(response.data.message)
            }
            
            return response;
          
        } catch (error) {
            const errorMsg = error.response?.data?.message || error.message || "Failed to initiate payment"
            dispatch(setError(errorMsg))
        }finally {
            dispatch(setLoading(false))
        }        
    }
}



export function verifyPayment (bodyData, token) {
    return async (dispatch) => {
        dispatch(setLoading(true))
        dispatch(setError(null))
        try {
            const response = await apiConnector("POST", VERIFY_PAYMENT_API,
                bodyData,
                { 
                    Authorization: `Bearer ${token}`    
                }
            )
            
            console.log("VERIFY payment API response......", response)

            if(!response.data.success) {
                throw new Error(response.data.message)
            }
            
            return response;
                    
        } catch (error) {
            const errorMsg = error.response?.data?.message || error.message || "Failed to verify payment"
            dispatch(setError(errorMsg))
            return false;
        } finally {
            dispatch(setLoading(false))
        }    
    }
}