import { wishlistEndpoints } from "../apis";
import { apiConnector } from "../apiConnector";
import { toast } from "react-hot-toast"
import { ACCOUNT_TYPE }  from "../../utils/constants";
import { 
    setLoading, 
    setError, 
    setWishlist, 
    addToWishlistLocal, 
    removeFromWishlistLocal, 
    resetWishlist 
} from "../../redux/slices/wishlistSlice"

const {
    ADD_TO_WISHLIST_API,
    GET_ALL_WISHLIST_ITEM_API,
    REMOVE_WISHLIST_ITEM_API,
    CLEAR_WISHLIST_API
} = wishlistEndpoints



export function addToWishlist (product, token, showToast = true) {
    return async (dispatch) => {
        dispatch(addToWishlistLocal(product))
        dispatch(setError(null))
        
        try{
            const response = await apiConnector("POST", ADD_TO_WISHLIST_API, 
                { productId: product._id },
                { 
                    Authorization: `Bearer ${token}`    
                }
            )
            console.log("Add to wishlist API response......", response)

            if (!response.data.success) {
                throw new Error(response.data.message)
            }
            dispatch(setWishlist(response.data.wishlist))
            if (showToast) {
                toast.success("Product added to wishlist!")
            }
            return true;
        }
        catch (error) {
            const errorMsg = error.response?.data?.message || error.message || "Failed to add wishlist"
            dispatch(setError(errorMsg))
            dispatch(getWishlistItems(token))
            return false;
        }
    }
}



export function getWishlistItems (token) {
    return async (dispatch, getState) => {
        const stateUser = getState()?.auth?.user
        let localUser = null
        try{
            const raw = localStorage.getItem("user")
            localUser = raw ? JSON.parse(raw) : null
        }catch (e){
            localUser = null
        }

        const role = stateUser?.accountType || localUser?.accountType
        if(role === ACCOUNT_TYPE.ADMIN) {
            dispatch(setLoading(false))
            return;
        }

        dispatch(setLoading(true))
        dispatch(setError(null))

        try{
            const response = await apiConnector("GET", GET_ALL_WISHLIST_ITEM_API, 
                null,
                { 
                    Authorization: `Bearer ${token}`    
                }
            )
            console.log("Get wishlist API response......", response)

            if (!response.data.success) {
                throw new Error(response.data.message)
            }
            dispatch(setWishlist(response.data.wishlist))
            return true;
        }
        catch (error) {
            const errorMsg = error.response?.data?.message || error.message || "Failed to fetch wishlist"
            dispatch(setError(errorMsg))
            return false;
        } finally {
            dispatch(setLoading(false))
        }   
    }
}



export function removeFromWishlist (productId, token, showToast = true) {
    return async (dispatch) => {
        dispatch(removeFromWishlistLocal(productId))
        dispatch(setError(null))
        
        try{
            const response = await apiConnector("DELETE", 
                `${REMOVE_WISHLIST_ITEM_API}/${productId}`, 
                null,
                { 
                    Authorization: `Bearer ${token}`    
                }
            )
            console.log("Remove from wishlist API response......", response)

            if (!response.data.success) {
                throw new Error(response.data.message)
            }
            
            dispatch(setWishlist(response.data.wishlist))
            if(showToast) {
                toast.success("Removed from wishlist")
            }
            return true;
            
        }
        catch (error) {
            const errorMsg = error.response?.data?.message || error.message || "Failed to remove from wishlist"
            dispatch(setError(errorMsg))
            
            if(error.response?.status !== 401) {
                dispatch(getWishlistItems(token))
            }
            return false;
        }
    }
}



export function clearWishlist (token) {
    return async (dispatch) => {
        dispatch(setError(null))

        try{
            const response = await apiConnector("DELETE", CLEAR_WISHLIST_API, 
                null,
                { 
                    Authorization: `Bearer ${token}`    
                }
            )
            console.log("Clear wishlist API response......", response)

            if (!response.data.success) {
                throw new Error(response.data.message)
            }
            dispatch(resetWishlist())
        }
        catch (error) {
            const errorMsg = error.response?.data?.message || error.message || "Failed to clear wishlist"
            dispatch(setError(errorMsg))
        }
    }
}

