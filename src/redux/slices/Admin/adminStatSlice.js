import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  orderStats: {
    totalOrders: 0,
    todayOrders: 0,
    monthlyOrders: 0,
    processingOrders: 0,
    shippedOrders: 0,
    outForDelivery: 0,
    deliveredOrders: 0,
    cancelOrders: 0
  },
  userStats: {
    totalUsers: 0,
    todayRegistration: 0,
    monthlyRegistration: 0,
    activeUser: 0,
    closedUser: 0,
    suspendedUser: 0
  },
  revenueStats: {
    totalRevenueData: 0,
    todayRevenueData: 0,
    monthlyRevenueData: 0
  },
  recentOrders: [],
  lowStockProducts: [],
  loading: false,
  error: null
}

const adminStatSlice = createSlice({
  name: "adminStat",
  initialState,
  reducers: {
    setLoading: (state, action) => {
      state.loading = action.payload
    },
    setError: (state, action) => {
      state.error = action.payload
    },

    setOrderStats: (state, action) => {
      state.orderStats = {
        ...state.orderStats,
        ...(action.payload || {}),
      }
      state.error = null
    },

    setUserStats: (state, action) => {
      state.userStats = {
        ...state.userStats,
        ...(action.payload || {}),
      }
      state.error = null
    },

    setRevenueStats: (state, action) => {
      state.revenueStats = {
        ...state.revenueStats,
        ...(action.payload || {}),
      }
      state.error = null
    },

    setRecentOrders: (state, action) => {
      state.recentOrders = Array.isArray(action.payload) ? action.payload : []
      state.error = null
    },

    setLowStockProducts: (state, action) => {
      state.lowStockProducts = Array.isArray(action.payload)
        ? action.payload
        : []
      state.error = null
    },

    resetAdminStats: () => initialState
  }
})

export const {
  setLoading,
  setError,
  setOrderStats,
  setUserStats,
  setRevenueStats,
  setRecentOrders,
  setLowStockProducts,
  resetAdminStats,
} = adminStatSlice.actions;

export default adminStatSlice.reducer;