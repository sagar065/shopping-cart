const BASE_URL = process.env.REACT_APP_BASE_URL

// AUTH ENDPOINTS
export const endpoints = {
  SENDOTP_API: BASE_URL + "/auth/sendotp",
  SIGNUP_API: BASE_URL + "/auth/signUp",
  LOGIN_API: BASE_URL + "/auth/logIn",
  RESETPASSTOKEN_API: BASE_URL + "/auth/reset-password-token",
  RESETPASSWORD_API: BASE_URL + "/auth/reset-password",
  GOOGLE_LOGIN_API: BASE_URL + "/auth/google",
  LOGOUT_API: BASE_URL + "/auth/logout"
}

// PROFILE ENDPOINTS
export const profileEndpoints = {
  GET_USER_DETAILS_API: BASE_URL + "/profile/profile-details",
  UPDATE_PROFILE_API: BASE_URL + "/profile/update-profile",
  UPDATE_DISPLAY_PICTURE_API: BASE_URL + "/profile/update-display-picture" 
}

// CART ENDPOINTS
export const cartEndpoints = {
  ADD_TO_CART_API: BASE_URL + "/cart/add-to-cart",
  GET_ALL_CART_PRODUCTS_API: BASE_URL + "/cart/cart-products",
  REMOVE_CART_PRODUCT_API: BASE_URL + "/cart/remove-product",
  UPDATE_CART_PRODUCT_QUANTITY_API: BASE_URL + "/cart/product-quantity",
  CLEAR_CART_API: BASE_URL + "/cart/clear-cart"

}


// ADDRESSES ENDPOINTS
export const addressEndpoints = {
  ADD_ADDRESS_API: BASE_URL + "/address/add-address",
  GET_ALL_ADDRESSES_API: BASE_URL + "/address/addresses",
  UPDATE_ADDRESS_API: BASE_URL + "/address/update-address",
  REMOVE_ADDRESS_API: BASE_URL + "/address/delete-address"

}

// CUSTOMER ORDER ENDPOINTS
export const customerOrderEndpoints = {
  GET_ALL_ORDER_API: BASE_URL + "/order/all-orders",
  GET_ORDER_DETAILS_API: BASE_URL + "/order/order-details",
  CANCEL_ORDER_API: BASE_URL + "/order/cancel-order",
  DOWNLOAD_INVOICE_API: BASE_URL + "/order/download-invoice" 
}

// CUSTOMER PAYMENT ENDPOINTS
export const customerPaymentEndpoints = {
  CAPTURE_PAYMENT_API: BASE_URL + "/order/create-order",
  VERIFY_PAYMENT_API: BASE_URL + "/order/verify-payment",
}

// LIVE TRACKING ENDPOINTS
export const liveTrackingEndpoints = {
  GET_LIVE_TRACKING_API: BASE_URL + "/shipment/track-order",
  GET_LIVE_ORDER_STATUS_API: BASE_URL + "/shipment/order-status",
}


// WISHLIST ENDPOINTS
export const wishlistEndpoints = {
  ADD_TO_WISHLIST_API: BASE_URL + "/wishList/add-to-wishlist",
  GET_ALL_WISHLIST_ITEM_API: BASE_URL + "/wishList/wishlist-product",
  REMOVE_WISHLIST_ITEM_API: BASE_URL + "/wishList/remove-wishlist-product",
  CLEAR_WISHLIST_API: BASE_URL + "/wishList/clear-wishlist",
 
}

// CUSTOMER RATING AND REVIEW ENDPOINTS
export const customerRatingEndpoints = {
  CREATE_RATING_REVIEW_API: BASE_URL + "/rating-review/create",
  UPDATE_RATING_REVIEW_API: BASE_URL + "/rating-review/update",
  REMOVE_RATING_REVIEW_API: BASE_URL + "/rating-review/delete",
  
}

// ALL PRODUCTS AND AVERAGE RATING ENDPOINTS
export const productsEndpoints = {
  GET_ALL_PRODUCTS_API: BASE_URL + "/products/all-products",
  GET_PRODUCT_DETAILS_API: BASE_URL + "/products/product-details",
  GET_PRODUCT_ALL_REVIEW_API: BASE_URL + "/products/product-reviews",
  
}


// SETTINGS PAGE API
export const settingsEndpoints = {
  CHANGE_PASSWORD_API: BASE_URL + "/auth/update-password",
  CLOSE_ACCOUNT_API: BASE_URL + "/profile/close-account",
}


// ADMIN PRODUCT ENDPOINTS
export const adminProductEndpoints = {
  CREATE_PRODUCT_API: BASE_URL + "/product/add-product",
  UPDATE_PRODUCT_API: BASE_URL + "/product/update-product",
  UPDATE_PRODUCT_STOCK_API: BASE_URL + "/product/update-product-stock",
  DELETE_PRODUCT_API: BASE_URL + "/product/delete-product"
  
}


// ADMIN MANAGE ORDER ENDPOINTS
export const adminOrdersEndpoints = {
  GET_ALL_ORDERS_API: BASE_URL + "/manageOrders/all-orders",
  GET_ORDER_DETAILS_API: BASE_URL + "/manageOrders/order-details",
  CREATE_SHIPMENT_API: BASE_URL + "/manageOrders/create-shipment",
  UPDATE_ORDER_STATUS_API: BASE_URL + "/manageOrders/order-status",  
}


// ADMIN MANAGE USER ENDPOINTS
export const adminUserEndpoints = {
  GET_ALL_USERS_API: BASE_URL + "/adminUser/all-users",
  GET_USER_DETAILS_API: BASE_URL + "/adminUser/user-details",
  UPDATE_USER_STATUS_API: BASE_URL + "/adminUser/user-status",
    
}


// ADMIN STAT ENDPOINTS
export const adminStatEndpoints = {
  GET_ALL_ORDERS_STAT_API: BASE_URL + "/adminStat/order-stats",
  GET_ALL_USERS_STAT_API: BASE_URL + "/adminStat/user-stats",
  GET_REVENUE_STAT_API: BASE_URL + "/adminStat/revenue-stats",
  GET_RECENT_ORDERS_STAT_API: BASE_URL + "/adminStat/recent-orders",
  GET_STOCK_AVAILABILITY_STAT_API: BASE_URL + "/adminStat/stock-availability"

}
