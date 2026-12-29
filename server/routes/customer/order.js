const express = require("express")
const router = express.Router()

//import statement for customer payment and orders controller
const { createOrder, verifyPayment, getMyOrders, getOrderById, cancelOrder, downloadInvoice } = require("../../controllers/customer/orderController")


//import middleware
const { auth, isCustomer } = require("../../middlewares/authMiddleware")


// ********************************************************************************************************
//                                       customer payment and orders routes
// ********************************************************************************************************
    
router.post("/create-order", auth, isCustomer, createOrder )
router.post("/verify-payment", auth, isCustomer, verifyPayment )
router.get("/all-orders", auth, isCustomer, getMyOrders )
router.get("/order-details/:orderId", auth, isCustomer, getOrderById )
router.patch("/cancel-order/:orderId", auth, isCustomer, cancelOrder )
router.get("/download-invoice/:orderId", auth, isCustomer, downloadInvoice )




module.exports = router