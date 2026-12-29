import { createSlice } from "@reduxjs/toolkit"


const initialState = {
    wishlist:[],
    totalItems:0,
    loading:false,
    error:null
}

const wishlistSlice = createSlice({
    name:"wishlist",
    initialState,
    reducers:{
        setWishlist: (state, action) => {
            state.wishlist = action.payload || [];
            state.totalItems = state.wishlist.length;

        },
        addToWishlistLocal: (state, action) => {
            const newItem = action.payload;
            const existingItem = state.wishlist.some(item => item._id  === newItem._id);
            if (!existingItem) {
                state.wishlist.push(newItem);
                state.totalItems = state.wishlist.length;
            }
        },
        removeFromWishlistLocal: (state, action) => {
            const productId = action.payload._id || action.payload.id || action.payload;
            state.wishlist = state.wishlist.filter(item => item._id !== productId && item.id !== productId);
            state.totalItems = state.wishlist.length;
        },
        resetWishlist: (state) => {
            state.wishlist = [];
            state.totalItems = 0;
        },
        setLoading(state, action){
            state.loading = action.payload
        },
        setError(state, action){
            state.error = action.payload
        }
    }
})

export const { setWishlist, setLoading, setError, addToWishlistLocal, removeFromWishlistLocal, resetWishlist } = wishlistSlice.actions
export default wishlistSlice.reducer