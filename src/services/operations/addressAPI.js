import { apiConnector } from "../apiConnector";
import { toast } from "react-hot-toast";
import { addressEndpoints } from "../apis";
import { 
    setLoading, 
    setError, 
    setAddress
} from "../../redux/slices/addressSlice";



const {
    ADD_ADDRESS_API,
    GET_ALL_ADDRESSES_API,
    UPDATE_ADDRESS_API,
    REMOVE_ADDRESS_API
} = addressEndpoints



export function addAddress (formData, token) {
    return async (dispatch) => {
        dispatch(setLoading(true))
        dispatch(setError(null))
        try {
            const response = await apiConnector("POST", ADD_ADDRESS_API,
                   formData,
                { 
                    Authorization: `Bearer ${token}`    
                }
            )

            console.log("ADD ADDRESS API response......", response)

            if(!response.data.success) {
                throw new Error(response.data.message)
            }

            dispatch(setAddress(response.data.address))
            toast.success("Address Added successfully!")

        } catch (error) {
            const errorMsg = error.response?.data?.message || error.message || "Failed to add address"
            dispatch(setError(errorMsg))
        }finally {
            dispatch(setLoading(false))
        }
       
    }
}



export function getAddresses (token) {
    return async (dispatch) => {
        dispatch(setLoading(true))
        dispatch(setError(null))
        try {
            const response = await apiConnector("GET", GET_ALL_ADDRESSES_API, 
               null,
                { 
                    Authorization: `Bearer ${token}`    
                }
            )

            console.log("GET all address API response......", response)

            if(!response.data.success) {
                throw new Error(response.data.message)
            }

            dispatch(setAddress(response.data.address))
            return response;

        } catch (error) {
            const errorMsg = error.response?.data?.message || error.message || "Failed to fetch address"
            dispatch(setError(errorMsg))
            return false
        } finally {
            dispatch(setLoading(false))
        }
    }
}



export function updateAddress (payload, token) {
    return async (dispatch) => {
        const addressId = payload._id || payload.id
        dispatch(setLoading(true))
        dispatch(setError(null))
        try {
            const response = await apiConnector("PATCH", 
                `${UPDATE_ADDRESS_API}/${addressId}`,
                    payload,
                { 
                    Authorization: `Bearer ${token}`    
                }
            )

            console.log("Update address API response......", response)

            if(!response.data.success) {
                throw new Error(response.data.message)
            }

            dispatch(setAddress(response.data.addresses))
            toast.success("Address Updated successfully!")

        } catch (error) {
            const errorMsg = error.response?.data?.message || error.message || "Failed to update address"
            dispatch(setError(errorMsg))
        }finally {
            dispatch(setLoading(false))
        }   
    }
}



export function deleteAddress (addressId, token) {
    return async (dispatch) => {
        dispatch(setError(null))
        try {
            const response = await apiConnector("DELETE", 
                `${REMOVE_ADDRESS_API}/${addressId}`,
                null,
                { 
                    Authorization: `Bearer ${token}`    
                }
            )

            console.log("Delete address API response......", response)

            if(!response.data.success) {
                throw new Error(response.data.message)
            }

            dispatch(setAddress(response.data.address))
            toast.success("Address Removed successfully!");

        } catch (error) {
            const errorMsg = error.response?.data?.message || error.message || "Failed to delete address"
            dispatch(setError(errorMsg))
        }
    }
}