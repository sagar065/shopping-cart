const express = require("express")
const router = express.Router()


//import statement for admin order services
const { getAllOrders, getSingleOrder, updateOrderStatus, createShipment } = require("../../controllers/admin/adminOrderController")



//import middleware
const { auth, isAdmin } = require("../../middlewares/authMiddleware")



// ********************************************************************************************************
//                                       admin order routes
// ********************************************************************************************************  
router.get("/all-orders" , auth, isAdmin, getAllOrders)
router.get("/order-details/:orderId", auth, isAdmin, getSingleOrder)
router.patch("/order-status/:orderId", auth, isAdmin, updateOrderStatus)
router.post("/create-shipment", auth, isAdmin, createShipment)




module.exports = router