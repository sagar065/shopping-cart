import { createSlice } from "@reduxjs/toolkit"


const initialState = {
    addresses: [],
    defaultAddress: null,
    loading: false,
    error: null
}

const addressSlice = createSlice({
    name:"address",
    initialState,
    reducers: {
        setAddress(state, action) {
            state.addresses = action.payload
            state.defaultAddress = action.payload.find((item) => item.isDefault) || action.payload[0] || null
        },
        resetAddress(state, action) {
            state.addresses = []
            state.defaultAddress = null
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
    setAddress, 
    resetAddress, 
    setLoading, 
    setError 
} = addressSlice.actions

export default addressSlice.reducer
