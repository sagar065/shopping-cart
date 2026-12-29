import { createSlice } from "@reduxjs/toolkit";

export const VALID_USER_STATUSES = ["Active", "Closed", "Suspended"];
export const USER_FILTER_OPTIONS = ["All", ...VALID_USER_STATUSES];

const initialState = {
  users: [],
  selectedUserDetails: null,
  pagination: {
    totalUsers: 0,
    totalPages: 1,
    currentPage: 1,
    limit: 10
  },
  filters: {
    status: "All"
  },
  loading: false,
  error: null
}

const adminUserSlice = createSlice({
  name: "adminUser",
  initialState,
  reducers: {
    setLoading: (state, action) => {
      state.loading = action.payload
    },
    setError: (state, action) => {
      state.error = action.payload
    },

    setUsersResponse: (state, action) => {
      const { data = [], pagination } = action.payload || {}
      state.users = Array.isArray(data) ? data : []
      if (pagination) {
        state.pagination = { ...state.pagination, ...pagination }
      }
      state.error = null
    },

    setSelectedUserDetails: (state, action) => {
      state.selectedUserDetails = action.payload || null
      state.error = null
    },
    clearSelectedUserDetails: (state) => {
      state.selectedUserDetails = null
    },

    updateUserStatusInState: (state, action) => {
      const { userId, status } = action.payload || {}
      if (!userId || !status) return

      state.users = state.users.map((user) =>
        user._id === userId ? { ...user, status } : user
      )

      if (state.selectedUserDetails?.user?._id === userId) {
        state.selectedUserDetails = {
          ...state.selectedUserDetails,
          user: {
            ...state.selectedUserDetails.user,
            status,
          },
        }
      }
      state.error = null
    },

    setUserPage: (state, action) => {
      state.pagination.currentPage = action.payload
    },
    setUserStatusFilter: (state, action) => {
      state.filters.status = action.payload || "All"
      state.pagination.currentPage = 1
    },
    resetUserFilters: (state) => {
      state.filters.status = "All"
      state.pagination.currentPage = 1
    },
    resetAdminUsers: () => initialState
  }
})

export const {
  setLoading,
  setError,
  setUsersResponse,
  setSelectedUserDetails,
  clearSelectedUserDetails,
  updateUserStatusInState,
  setUserPage,
  setUserStatusFilter,
  resetUserFilters,
  resetAdminUsers,
} = adminUserSlice.actions;

export default adminUserSlice.reducer;