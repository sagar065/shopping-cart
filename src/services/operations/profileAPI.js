import { profileEndpoints } from "../apis";
import { setLoading, setUser, setError } from "../../redux/slices/authSlice"
import { apiConnector } from "../apiConnector"





const {
 GET_USER_DETAILS_API,
 UPDATE_PROFILE_API,
 UPDATE_DISPLAY_PICTURE_API,
} = profileEndpoints



export function getUserDetails(token) {
  return async (dispatch) => {
    dispatch(setError(null))
    try {
      const response = await apiConnector("GET", GET_USER_DETAILS_API, 
          null, 
          {
            Authorization: `Bearer ${token}`,
          }
      );
      
      console.log("Get user details API Response......", response)

      if (!response.data.success) {
        throw new Error(response.data.message)
      }

      const userDetails = response.data.data || response.data.user
      localStorage.setItem("user", JSON.stringify(userDetails))
      dispatch(setUser(userDetails))
          
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message || "Failed to fetch user details"
      dispatch(setError(errorMsg))
    }
  };
}



export function updateProfile(formData, token) {
  return async (dispatch) => {
    dispatch(setError(null))
    try {
      const response = await apiConnector("PATCH", UPDATE_PROFILE_API, 
          formData, 
          {
            Authorization: `Bearer ${token}`,
          }
      );
      
      console.log("Update profile API Response......", response)

      if (!response.data.success) {
        throw new Error(response.data.message)
      }
      
      const userDetails = response.data.data || response.data.user
      localStorage.setItem("user", JSON.stringify(userDetails))
      dispatch(setUser(userDetails))
      return true;
    
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message || "Failed to update profile"
      dispatch(setError(errorMsg))
      return false;
    }
  };
}



export function updateDisplayPicture(formDataImg, token) {
  return async (dispatch, getState) => {
    dispatch(setLoading(true))
    dispatch(setError(null))
    try {
      dispatch(setLoading(true))
      const response = await apiConnector("PATCH", UPDATE_DISPLAY_PICTURE_API, 
          formDataImg, 
          {
            Authorization: `Bearer ${token}`,
          }
      );
      
      console.log("Update display picture API Response......", response)

      if (!response.data.success) {
        throw new Error(response.data.message)
      }
      
      const { user } = getState().auth
      const newImage = response.data.data?.image || response.data?.image
      const updatedUser = {
        ...user,
        image:newImage
      }
      dispatch(setUser(updatedUser))
      localStorage.setItem("user", JSON.stringify(updatedUser))
    
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message || "Failed to update display picture"
      dispatch(setError(errorMsg));
    }
    dispatch(setLoading(false))
  };
}