const express = require("express")
const router = express.Router()


//import statement for admin stats
const { getOrdersStats, getUsersStats, getRevenueStats, recentOrders, getLowStockProducts } = require("../../controllers/admin/adminStats")



//import middleware
const { auth, isAdmin } = require("../../middlewares/authMiddleware")



// ********************************************************************************************************
//                                       admin product routes
// ********************************************************************************************************  
router.get("/order-stats" , auth, isAdmin, getOrdersStats)
router.get("/user-stats", auth, isAdmin, getUsersStats)
router.get("/revenue-stats", auth, isAdmin, getRevenueStats)
router.get("/recent-orders", auth, isAdmin, recentOrders)
router.get("/stock-availability", auth, isAdmin, getLowStockProducts)



module.exports = router