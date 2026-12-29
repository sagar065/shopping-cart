import { configureStore } from "@reduxjs/toolkit";

import authReducer from "./slices/authSlice";
import cartReducer from "./slices/cartSlice";
import addressReducer from "./slices/addressSlice";
import orderReducer from "./slices/orderSlice";
import wishlistReducer from "./slices/wishlistSlice";
import productReducer from "./slices/productSlice";
import ratingReducer from "./slices/ratingSlice";

//ADMIN SLICE
import adminOrderReducer from "./slices/Admin/adminOrderSlice";
import adminProductReducer from "./slices/Admin/adminProductSlice";
import adminStatReducer from "./slices/Admin/adminStatSlice";
import adminUserReducer from "./slices/Admin/adminUserSlice";


export const store = configureStore({
  reducer: {
    auth: authReducer,
    cart: cartReducer,
    address: addressReducer,
    order: orderReducer,
    wishlist: wishlistReducer,
    products: productReducer,
    rating: ratingReducer,
    
    //Admin reducers
    adminOrder: adminOrderReducer,
    adminProduct: adminProductReducer,
    adminStat: adminStatReducer,
    adminUser: adminUserReducer
  }
})