import { customerRatingEndpoints } from "../apis" 
import { apiConnector } from "../apiConnector"
import { setRatings, setLoading, setError } from "../../redux/slices/ratingSlice"


const {
    CREATE_RATING_REVIEW_API,
    UPDATE_RATING_REVIEW_API,
    REMOVE_RATING_REVIEW_API
} = customerRatingEndpoints


export function createRatingReview (productId, ratingData, token) {
    return async(dispatch) => {
        dispatch(setLoading(true))
        dispatch(setError(null))
        try{
            const response = await apiConnector("POST", 
                `${CREATE_RATING_REVIEW_API}/${productId}`,
                ratingData,
                {
                    Authorization: `Bearer ${token}`
                }
            )

            console.log("CREATE RATING API response......", response)

            if(!response.data.success) {
                throw new Error(response.data.message)
            }

            dispatch(setRatings(response.data.data))
            return true;
        }catch (error) {
            const errorMsg = error.response?.data?.message || error.message || "Failed to create rating"
            dispatch(setError(errorMsg))
            return false
        }finally {
            dispatch(setLoading(false))
        }
    }
}



export function updateRatingReview (productId, ratingData, token) {
    return async(dispatch) => {
        dispatch(setLoading(true))
        dispatch(setError(null))
        try{
            const response = await apiConnector("PATCH", 
                `${UPDATE_RATING_REVIEW_API}/${productId}`,
                ratingData,
                {
                    Authorization: `Bearer ${token}`
                }
            )

            console.log("UPDATE RATING API response......", response)

            if(!response.data.success) {
                throw new Error(response.data.message)
            }

            dispatch(setRatings(response.data.data))
            return true;
        }catch (error) {
            const errorMsg = error.response?.data?.message || error.message || "Failed to update rating"
            dispatch(setError(errorMsg))
            return false;
        }finally {
            dispatch(setLoading(false))
        }
    }
}



export function removeRatingReview (productId, token) {
    return async(dispatch) => {
        dispatch(setLoading(true))
        dispatch(setError(null))
        try{
            const response = await apiConnector("DELETE", 
                `${REMOVE_RATING_REVIEW_API}/${productId}`,
                null,
                {
                    Authorization: `Bearer ${token}`
                }
            )

            console.log("REMOVE RATING API response......", response)

            if(!response.data.success) {
                throw new Error(response.data.message)
            }

            dispatch(setRatings(response.data.data))
            return true;
        }catch (error) {
            const errorMsg = error.response?.data?.message || error.message || "Failed to remove rating"
            dispatch(setError(errorMsg))
            return false;
        }finally {
            dispatch(setLoading(false))
        }
    }
}