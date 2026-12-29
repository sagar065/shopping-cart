import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  products: [],
  selectedProduct: null,
  loading: false,
  error: null
}

const adminProductSlice = createSlice({
  name: "adminProduct",
  initialState,
  reducers: {
    setLoading: (state, action) => {
      state.loading = action.payload
    },
    setError: (state, action) => {
      state.error = action.payload
    },

    setProducts: (state, action) => {
      state.products = Array.isArray(action.payload) ? action.payload : []
      state.error = null
    },

    setSelectedProduct: (state, action) => {
      state.selectedProduct = action.payload || null
    },
    
    clearSelectedProduct: (state) => {
      state.selectedProduct = null
    },

    addProductToState: (state, action) => {
      const newProduct = action.payload
      if (!newProduct?._id) return
      state.products.unshift(newProduct)
      state.error = null
    },

    updateProductInState: (state, action) => {
      const updatedProduct = action.payload
      if (!updatedProduct?._id) return

      state.products = state.products.map((product) =>
        product._id === updatedProduct._id ? updatedProduct : product
      );

      if (state.selectedProduct?._id === updatedProduct._id) {
        state.selectedProduct = updatedProduct
      }
      state.error = null
    },

    removeProductFromState: (state, action) => {
      const deletedProduct = action.payload
      const targetId =
        typeof deletedProduct === "string"
          ? deletedProduct
          : deletedProduct?._id

      if (!targetId) return

      state.products = state.products.filter(
        (product) => product._id !== targetId
      )

      if (state.selectedProduct?._id === targetId) {
        state.selectedProduct = null
      }
      state.error = null
    },

    resetAdminProducts: () => initialState,
  }
})

export const {
  setLoading,
  setError,
  setProducts,
  setSelectedProduct,
  clearSelectedProduct,
  addProductToState,
  updateProductInState,
  removeProductFromState,
  resetAdminProducts,
} = adminProductSlice.actions;

export default adminProductSlice.reducer;