import { apiConnector } from "../../apiConnector";
import { adminUserEndpoints } from "../../apis";
import { 
    setLoading,
    setError,
    setUsersResponse,
    setSelectedUserDetails,
    updateUserStatusInState
} from "../../../redux/slices/Admin/adminUserSlice";



const {
    GET_ALL_USERS_API,
    GET_USER_DETAILS_API,
    UPDATE_USER_STATUS_API,
} = adminUserEndpoints



export function fetchAllUser (token, { page = 1, limit = 10, status = "All"} = {}) {
    return async (dispatch) => {
        dispatch(setLoading(true))
        dispatch(setError(null))
        try {
            const response = await apiConnector("GET", GET_ALL_USERS_API,
                   null,
                { 
                    Authorization: `Bearer ${token}`    
                },
                {
                    page,
                    limit,
                    status
                }
            )

            console.log("fetch all users API response......", response)

            if(!response.data.success) {
                throw new Error(response.data.message)
            }

            dispatch(setUsersResponse({
                    data: response.data.data,
                    pagination: response.data.pagination
                })
            )

            return response;

        } catch (error) {
            const errorMsg = error.response?.data?.message || error.message || "Failed to fetch users"
            dispatch(setError(errorMsg))
            return null
        }finally {
            dispatch(setLoading(false))
        }       
    }
}



export function fetchUserDetails (token, userId) {
    return async (dispatch) => {
        dispatch(setLoading(true))
        dispatch(setError(null))
        try {
            const response = await apiConnector("GET",
                `${GET_USER_DETAILS_API}/${userId}`,
                   null,
                { 
                    Authorization: `Bearer ${token}`    
                }
            )

            console.log("fetch user details API response......", response)

            if(!response.data.success) {
                throw new Error(response.data.message)
            }

            dispatch(setSelectedUserDetails(response.data.data))
            return response;

        } catch (error) {
            const errorMsg = error.response?.data?.message || error.message || "Failed to fetch user details"
            dispatch(setError(errorMsg))
            return null
        }finally {
            dispatch(setLoading(false))
        }       
    }
}



export function toggleUserStatus (token, userId) {
    return async (dispatch) => {
        dispatch(setLoading(true))
        dispatch(setError(null))
        try {
            const response = await apiConnector("PATCH",
                `${UPDATE_USER_STATUS_API}/${userId}`,
                   null,
                { 
                    Authorization: `Bearer ${token}`    
                }
            )

            console.log("Response from toogleUserStatus API response......", response)

            if(!response.data.success) {
                throw new Error(response.data.message)
            }

            dispatch(updateUserStatusInState(response.data.data))
            return response;

        } catch (error) {
            const errorMsg = error.response?.data?.message || error.message || "Failed to update user status"
            dispatch(setError(errorMsg))
            return null
        }finally {
            dispatch(setLoading(false))
        }       
    }
}



