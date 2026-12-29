import { toast } from "react-hot-toast";
import { apiConnector } from "../apiConnector";
import { cartEndpoints } from "../apis";
import { 
  setCart, 
  setLoading, 
  setError, 
  addToCartLocal, 
  removeFromCartLocal, 
  updateQuantityLocal, 
  resetCart 
} from "../../redux/slices/cartSlice";


const { 
    ADD_TO_CART_API, 
    GET_ALL_CART_PRODUCTS_API, 
    REMOVE_CART_PRODUCT_API, 
    UPDATE_CART_PRODUCT_QUANTITY_API, 
    CLEAR_CART_API 
} = cartEndpoints;




export function addToCart(product, quantity = 1, token, showToast = true) {
  return async (dispatch) => {
    const actualProduct = product?.product || product
    const productId = actualProduct?._id || actualProduct?.id
    
    dispatch(addToCartLocal(actualProduct))
    dispatch(setError(null))
    try {
        const response = await apiConnector("POST", ADD_TO_CART_API, 
        {
          productId,
          quantity
        },
        { 
          Authorization: `Bearer ${token}`    
        }
      );

      console.log("Add to cart API response......", response)

      if (!response.data.success) {
          throw new Error(response.data.message)
      }
      dispatch(setCart(response.data.cart))
      if(showToast) {
        toast.success("Product added to cart!")
      }
    
      return true;
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message || "Failed to add to cart"
      dispatch(setError(errorMsg))  

      if(error.response?.status !== 401) {
        dispatch(getCartItems(token))
      }
      return false;  
    }
  }
}



export function getCartItems(token) {
  return async (dispatch) => {
    dispatch(setLoading(true));
    dispatch(setError(null))
    try {
        const headers = (token && token !== "null" && token !== "undefined") 
                        ? { Authorization: `Bearer ${token}` } 
                        : null
        
      const response = await apiConnector("GET", GET_ALL_CART_PRODUCTS_API,
        null,
        headers
      );
      console.log("Get all cart product API response......", response)

      if (!response.data.success) {
          throw new Error(response.data.message)
      }

      dispatch(setCart(response.data.cart)); 
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message || "Failed to fetch cart"
      dispatch(setError(errorMsg))
    } finally {
      dispatch(setLoading(false))
    }   
  }
}


export function updateCartQuantity(productId, currentQuantity, token) {
  return async (dispatch) => {
    dispatch(updateQuantityLocal({ productId, currentQuantity }))
    dispatch(setError(null))
    try {
      
      const response = await apiConnector("PATCH", UPDATE_CART_PRODUCT_QUANTITY_API,
        {
          productId,
          quantity: currentQuantity
        },
        { 
          Authorization: `Bearer ${token}`    
        }  
      );
      
      console.log("Update cart quantity API response......", response)
      
      if (!response.data.success) {
        throw new Error(response.data.message)
      }

      dispatch(setCart(response.data.cart))

    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message || "Failed to update product quantity"
      dispatch(setError(errorMsg))
      dispatch(getCartItems(token))
    }
  }
}



export function removeFromCart(productId, token, showToast = true) {
  return async (dispatch) => {
    dispatch(removeFromCartLocal(productId))
    dispatch(setError(null))
    try {
      const response = await apiConnector("DELETE", 
        `${REMOVE_CART_PRODUCT_API}/${productId}`, 
        null,
        { 
          Authorization: `Bearer ${token}`    
        }
      );

      console.log("Remove from cart API response......", response)

      if (!response.data.success) {
       throw new Error(response.data.message)
      }

      dispatch(setCart(response.data.cart))
      if (showToast) {
        toast.success("Item removed from cart!")
      }
      return true;
      
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message || "Failed to remove item"
      dispatch(setError(errorMsg))
      dispatch(getCartItems(token))
      return false;
    }
  }
}



export function clearCart(token) {
  return async (dispatch) => {
    dispatch(setError(null))
    try {
      const response = await apiConnector("DELETE", CLEAR_CART_API, 
        null,
        { 
          Authorization: `Bearer ${token}`    
        }
      );

      console.log("Clear cart API response......", response)
      
      if (!response.data.success) {
        throw new Error(response.data.message)
      }

      dispatch(resetCart());
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message || "Failed to clear cart"
      dispatch(setError(errorMsg))
    }
  };
}