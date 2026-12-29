import { createSlice } from "@reduxjs/toolkit";


 const getItemId = (item) => item?.productId?._id || item?.productId || item?.product?._id ||item?._id || item

 const calculateTotal = (state) => {
    state.totalItems = state.cart.reduce((total, item) => total + (item.quantity || 1), 0);
    state.totalPrice = state.cart.reduce((total, item) => total + (item.productId?.price || item.price || 0) * (item.quantity || 1), 0);
 }

const initialState = {
  cart: [],
  totalItems: 0,
  totalPrice: 0,
  loading: false,
  error:null
};

export const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    setCart: (state, action) => {
      state.cart = action.payload;     
      calculateTotal(state)
    },

    addToCartLocal: (state, action) => {
      const itemPayload = action.payload;
      const newId = getItemId(itemPayload)
      if (!newId) return;
         
      const existingItem = state.cart.find((item) => getItemId(item) === newId)
      if (existingItem) {
        existingItem.quantity = (existingItem.quantity || 1) + 1;
      } else {
        state.cart.push({...itemPayload, quantity: 1 })
      }
      calculateTotal(state)
    },

    removeFromCartLocal: (state, action) => {
      const productToRemove = action.payload;     
      state.cart = state.cart.filter((item) => getItemId(item) !== productToRemove)
     calculateTotal(state)
    },

    updateQuantityLocal : (state, action) => {
      const { productId, currentQuantity } = action.payload;
      const item = state.cart.find((i) => getItemId(i) === productId)
      if(item) {
        item.quantity = currentQuantity
      }
      calculateTotal(state)
    },

    resetCart: (state) => {
      state.cart = [];
      state.totalItems = 0;
      state.totalPrice = 0;
    },

    setLoading: (state, action) => {
      state.loading = action.payload;
    },

    setError(state, action){
      state.error = action.payload
    },
  },
});

export const { 
  setCart, 
  addToCartLocal, 
  removeFromCartLocal, 
  updateQuantityLocal, 
  resetCart, 
  setLoading, 
  setError 
} = cartSlice.actions;

export default cartSlice.reducer;