const express = require("express")
const router = express.Router()


//import statement for order tacking and status
const { getLiveTrackingDetails, getOrderStatus } = require("../../controllers/common/orderTrackingAndStatus")


//import middleware
const { auth } = require("../../middlewares/authMiddleware")


// ********************************************************************************************************
//                                       Tracking and order status routes
// ********************************************************************************************************
    

router.get("/track-order/:awbCode", auth, getLiveTrackingDetails)
router.get("/order-status/:orderId", auth, getOrderStatus)



module.exports = router