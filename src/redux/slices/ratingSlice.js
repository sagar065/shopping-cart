import { createSlice } from "@reduxjs/toolkit"

const initialState = {
    ratings:[],
    loading:false,
    error:null
}

const ratingSlice = createSlice({
    name:"rating",
    initialState,
    reducers: {
        setRatings(state, action) {
            state.ratings = action.payload
        },
        addRatingSuccess(state, action) {
            state.ratings.push(action.payload)
        },
        updateRatingSuccess(state, action) {
            const index =   state.ratings.findIndex((item) => 
                                item._id === action.payload._id
                            )
                            if (index !== -1) {
                                state.ratings[index] = action.payload
                            }
        },
        deleteRatingSuccess(state, action) {
            state.ratings = state.ratings.filter((item) => 
                                item.product !== action.payload
                            )
        },
        setLoading(state, action) {
            state.loading = action.payload
        },
        setError(state, action) {
            state.error = action.payload
        }
    }
})

export const { 
    setRatings, 
    addRatingSuccess, 
    updateRatingSuccess, 
    deleteRatingSuccess, 
    setLoading, 
    setError
} = ratingSlice.actions

export default ratingSlice.reducer