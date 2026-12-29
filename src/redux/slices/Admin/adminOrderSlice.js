import { createSlice } from "@reduxjs/toolkit";

export const VALID_ORDER_STATUSES = [
  "Processing",
  "Shipped",
  "Out for delivery",
  "Delivered",
  "Cancelled",
]

export const ORDER_FILTER_OPTIONS = ["All", ...VALID_ORDER_STATUSES]

const initialState = {
  orders: [],
  selectedOrder: null,
  pagination: {
    totalOrders: 0,
    totalPages: 1,
    currentPage: 1,
    limit: 10
  },
  filters: {
    orderStatus: "All",
  },
  loading: false,
  error: null
}

const adminOrderSlice = createSlice({
  name: "adminOrder",
  initialState,
  reducers: {
    setLoading: (state, action) => {
      state.loading = action.payload
    },
    setError: (state, action) => {
      state.error = action.payload
    },

    setOrdersResponse: (state, action) => {
      const { data = [], pagination } = action.payload || {}
      state.orders = Array.isArray(data) ? data : []
      if (pagination) {
        state.pagination = { ...state.pagination, ...pagination }
      }
      state.error = null
    },

    setSelectedOrder: (state, action) => {
      state.selectedOrder = action.payload || null
      state.error = null
    },
    clearSelectedOrder: (state) => {
      state.selectedOrder = null
    },

    updateOrderStatusInState: (state, action) => {
      const updatedOrder = action.payload
      if (!updatedOrder?._id) return

      state.orders = state.orders.map((order) =>
        order._id === updatedOrder._id
          ? { ...order, orderStatus: updatedOrder.orderStatus }
          : order
      )

      if (state.selectedOrder?._id === updatedOrder._id) {
        state.selectedOrder = {
          ...state.selectedOrder,
          orderStatus: updatedOrder.orderStatus,
        }
      }
    },

    updateShipmentInState: (state, action) => {
      const { orderId, shipment } = action.payload || {}
      if (!orderId || !shipment) return

      const shipmentFields = {
        shipmentId: shipment.shipment_id,
        shiprocketOrderId: shipment.order_id,
        awbCode: shipment.awb_code,
        courierName: shipment.courier_name,
        orderStatus: "Processing",
      }

      state.orders = state.orders.map((order) =>
        order._id === orderId ? { ...order, ...shipmentFields } : order
      )

      if (state.selectedOrder?._id === orderId) {
        state.selectedOrder = {
          ...state.selectedOrder,
          ...shipmentFields,
        }
      }
    },

    syncOrderStatus: (state, action) => {
      const { orderId, orderStatus } = action.payload || {}
      if (!orderId || !orderStatus) return

      if (
        state.orderDetails &&
        (state.orderDetails._id === orderId || state.orderDetails.id === orderId)
      ) {
        state.orderDetails.orderStatus = orderStatus
      }

      if (
        state.selectedOrder &&
        (state.selectedOrder._id === orderId || state.selectedOrder.id === orderId)
      ) {
        state.selectedOrder.orderStatus = orderStatus
      }

      if (Array.isArray(state.orders)) {
        state.orders = state.orders.map((order) =>
          (order._id || order.id) === orderId
            ? { ...order, orderStatus }
            : order
        )
      }
    },

    setOrderPage: (state, action) => {
      state.pagination.currentPage = action.payload
    },
    setOrderStatusFilter: (state, action) => {
      state.filters.orderStatus = action.payload || "All"
      state.pagination.currentPage = 1
    },
    resetOrderFilters: (state) => {
      state.filters.orderStatus = "All"
      state.pagination.currentPage = 1
    },
    resetAdminOrders: () => initialState,
  }
})

export const {
  setLoading,
  setError,
  setOrdersResponse,
  setSelectedOrder,
  clearSelectedOrder,
  updateOrderStatusInState,
  updateShipmentInState,
  syncOrderStatus,
  setOrderPage,
  setOrderStatusFilter,
  resetOrderFilters,
  resetAdminOrders,
} = adminOrderSlice.actions;

export default adminOrderSlice.reducer;