import { productsEndpoints } from "../apis"
import { apiConnector } from "../apiConnector"
import { 
    setProducts, 
    setLoading, 
    setError 
} from "../../redux/slices/productSlice"


const { 
    GET_ALL_PRODUCTS_API, 
    GET_PRODUCT_DETAILS_API,
    GET_PRODUCT_ALL_REVIEW_API 
} = productsEndpoints



export function getAllProduct () {
    return async (dispatch) => {
        dispatch(setLoading(true))
        dispatch(setError(null))
        try{
            const response = await apiConnector("GET", GET_ALL_PRODUCTS_API)
            
            console.log("Response from getAllProduct API......", response)
            
            if (!response.data.success) {
                throw new Error(response.data.message)
            }

            dispatch(setProducts(response.data.products))
        }  
        catch (error) {
            const errorMsg = error.response?.data?.message || error.message || "Fetching products failed"
            dispatch(setError(errorMsg))
        }
        dispatch(setLoading(false))
    }
    
}



export function getProductDetails (productId) {
    return async (dispatch) => {
        dispatch(setLoading(true))
        dispatch(setError(null))
        try{
            const response = await apiConnector("GET", 
                `${GET_PRODUCT_DETAILS_API}/${productId}`
            )
            
            console.log("Response from GET Product Details API......", response)
            
            if (!response.data.success) {
                throw new Error(response.data.message)
            }

            return response;
        }  
        catch (error) {
            const errorMsg = error.response?.data?.message || error.message || "Fetching products failed"
            dispatch(setError(errorMsg))
        }finally {
            dispatch(setLoading(false))
        }
    }   
}


export function getProductReviews (productId) {
    return async (dispatch) => {
        dispatch(setError(null))
        try{
            const response = await apiConnector("GET", 
                `${GET_PRODUCT_ALL_REVIEW_API}/${productId}`
            )
            
            console.log("Response from GET Product all reviews API......", response)
            
            if (!response.data.success) {
                throw new Error(response.data.message)
            }

            return response;
        }  
        catch (error) {
            const errorMsg = error.response?.data?.message || error.message || "Fetching product reviews failed"
            dispatch(setError(errorMsg))
        }
    }
    
}
