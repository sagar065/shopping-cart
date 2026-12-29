import { settingsEndpoints } from "../apis";
import { setError, setLoading } from "../../redux/slices/authSlice"
import { apiConnector } from "../apiConnector"
import { logout } from "../operations/authAPI";
import { toast } from "react-hot-toast"





const {
CHANGE_PASSWORD_API,
CLOSE_ACCOUNT_API
} = settingsEndpoints



export function changePassword(formData, token, navigate) {
    return async (dispatch) => {
        dispatch(setLoading(true))
        dispatch(setError(null))
        try {
            const response = await apiConnector("POST", CHANGE_PASSWORD_API, 
                formData, 
                {
                    Authorization: `Bearer ${token}`,
                }
            );

            console.log("Change password API Response......", response)

            if (!response.data.success) {
                throw new Error(response.data.message)
            }
            toast.success("Password Changed Successfully!")
            dispatch(logout(navigate, "/login", false))
        } catch (error) {
            const errorMsg = error.response?.data?.message || error.message || "Failed to change password"
            dispatch(setError(errorMsg))
            toast.error(errorMsg)                        
        } finally {
            dispatch(setLoading(false))
        }      
    }
}



export function closeAccount({ closureReason }, token, navigate) {
    return async (dispatch) => {
        dispatch(setLoading(true))
        dispatch(setError(null))
        try {
            const response = await apiConnector("PATCH", CLOSE_ACCOUNT_API, 
                { closureReason }, 
                {
                    Authorization: `Bearer ${token}`,
                }
            );

            console.log("Close account API Response......", response)

            if (!response.data.success) {
                throw new Error(response.data.message)
            }
            toast.success("Account closed Successfully!")
            dispatch(logout(navigate, "/login", false))
            return true;
        } catch (error) {
            const errorMsg = error.response?.data?.message || error.message || "Failed to close account"
            dispatch(setError(errorMsg))  
            toast.error(errorMsg)   
            return false;       
        }finally {
            dispatch(setLoading(false))
        }
    }
}


