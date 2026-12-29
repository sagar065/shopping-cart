import { apiConnector } from "../../apiConnector";
import { adminProductEndpoints, productsEndpoints } from "../../apis";
import { 
    setLoading,
    setError,
    setProducts,
    addProductToState,
    updateProductInState,
    removeProductFromState
} from "../../../redux/slices/Admin/adminProductSlice";

const { 
    GET_ALL_PRODUCTS_API, 
} = productsEndpoints;



const {
    CREATE_PRODUCT_API,
    UPDATE_PRODUCT_API,
    DELETE_PRODUCT_API,
    UPDATE_PRODUCT_STOCK_API,    
} = adminProductEndpoints;



export function fetchAllProduct () {
    return async (dispatch) => {
        dispatch(setLoading(true))
        dispatch(setError(null))
        try{
            const response = await apiConnector("GET", GET_ALL_PRODUCTS_API)
            
            console.log("Response from fetchAllProduct API......", response)
            
            if (!response.data.success) {
                throw new Error(response.data.message)
            }

            dispatch(setProducts(response.data.products))
        }  
        catch (error) {
            const errorMsg = error.response?.data?.message || error.message || "Fetching products failed"
            dispatch(setError(errorMsg))
        }finally {
            dispatch(setLoading(false))
        }        
    }    
}



export function createProduct (token, formData) {
    return async (dispatch) => {
        dispatch(setLoading(true))
        dispatch(setError(null))
        try { 
            const response = await apiConnector("POST", CREATE_PRODUCT_API,
                formData,
                { 
                    Authorization: `Bearer ${token}`    
                }
            )

            console.log("CREATE product API response......", response)

            if(!response.data.success) {
                throw new Error(response.data.message)
            }

            dispatch(addProductToState(response.data.product))
            return response;

        } catch (error) {
            const errorMsg = error.response?.data?.message || error.message || "Failed to create product"
            dispatch(setError(errorMsg))
            return null
        }finally {
            dispatch(setLoading(false))
        }       
    }
}



export function updateProduct (token, productId, formData) {
    return async (dispatch) => {
        dispatch(setLoading(true))
        dispatch(setError(null))
        try { 
            const response = await apiConnector("PATCH", 
                `${UPDATE_PRODUCT_API}/${productId}`,
                formData,
                { 
                    Authorization: `Bearer ${token}`    
                }
            )

            console.log("UPDATE product API response......", response)

            if(!response.data.success) {
                throw new Error(response.data.message)
            }

            dispatch(updateProductInState(response.data.product))
            return response;

        } catch (error) {
            const errorMsg = error.response?.data?.message || error.message || "Failed to update product"
            dispatch(setError(errorMsg))
            return null
        }finally {
            dispatch(setLoading(false))
        }       
    }
}



export function deleteProduct (token, productId) {
    return async (dispatch) => {
        dispatch(setLoading(true))
        dispatch(setError(null))
        try { 
            const response = await apiConnector("DELETE", 
                `${DELETE_PRODUCT_API}/${productId}`,
                null,
                { 
                    Authorization: `Bearer ${token}`    
                }
            )

            console.log("DELETE product API response......", response)

            if(!response.data.success) {
                throw new Error(response.data.message)
            }

            dispatch(removeProductFromState(response.data.product))

        } catch (error) {
            const errorMsg = error.response?.data?.message || error.message || "Failed to delete product"
            dispatch(setError(errorMsg))
        }finally {
            dispatch(setLoading(false))
        }       
    }
}



export function updateProductStock (token, productId, stock) {
    return async (dispatch) => {
        dispatch(setLoading(true))
        dispatch(setError(null))
        try { 
            const response = await apiConnector("PATCH", 
                `${UPDATE_PRODUCT_STOCK_API}/${productId}`,
                { stock },
                { 
                    Authorization: `Bearer ${token}`    
                }
            )

            console.log("UPDATE product stock API response......", response)

            if(!response.data.success) {
                throw new Error(response.data.message)
            }

            dispatch(updateProductInState(response.data.product))
            return response;

        } catch (error) {
            const errorMsg = error.response?.data?.message || error.message || "Failed to update product stock"
            dispatch(setError(errorMsg))
            return null
        }finally {
            dispatch(setLoading(false))
        }       
    }
}
