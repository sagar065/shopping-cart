import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  signupData: null,
  loading: false,
  token: localStorage.getItem("token") ? (localStorage.getItem("token")) : null,
  user: localStorage.getItem("user") ? JSON.parse(localStorage.getItem("user")) : null,
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState: initialState,
  reducers: {
    setSignupData(state, action) {
      state.signupData = action.payload;
    },
    setLoading(state, action) {
      state.loading = action.payload;
    },
    setToken(state, action) {
      state.token = action.payload;
      localStorage.setItem("token", action.payload)
    },
    setError(state, action) {
        state.error = action.payload
    },
    setUser(state, action) {
        state.user = action.payload
        localStorage.setItem("user", JSON.stringify(action.payload))
    },
    logout(state) {
        state.token = null;
        state.user = null;
        state.error = null;
        localStorage.removeItem("token")
        localStorage.removeItem("user")
    }
  }
})

export const { setSignupData, setLoading, setToken, setError, setUser, logout } = authSlice.actions;

export default authSlice.reducer;
