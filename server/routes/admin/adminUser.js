const express = require("express")
const router = express.Router()


//import statement for admin user services
const { getAllUsers, getUserById, toggleSuspendUser } = require("../../controllers/admin/adminUserController")



//import middleware
const { auth, isAdmin } = require("../../middlewares/authMiddleware")



// ********************************************************************************************************
//                                       adminuser routes
// ********************************************************************************************************  
router.get("/all-users" , auth, isAdmin, getAllUsers)
router.get("/user-details/:userId", auth, isAdmin, getUserById)
router.patch("/user-status/:userId", auth, isAdmin, toggleSuspendUser)




module.exports = router