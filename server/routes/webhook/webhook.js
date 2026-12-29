const express = require("express")
const router = express.Router()


//import statement
const { shiprocketWebhook } = require("../../utils/webhook")

//import shiprocket middleware
const { verifyShipRocketWebhook } = require("../../middlewares/authMiddleware")

// ********************************************************************************************************
//                                       webhook route
// ********************************************************************************************************  
router.post("/order-status", verifyShipRocketWebhook, shiprocketWebhook)





module.exports = router