const express = require("express")
const router = express.Router()

//import statement for customer address controller
const { addAddress, getAllAddress, updateAddress, deleteAddress } = require("../../controllers/customer/addressController")


//import middleware
const { auth, isCustomer } = require("../../middlewares/authMiddleware")


// ********************************************************************************************************
//                                       customer address routes
// ********************************************************************************************************

router.post("/add-address", auth, isCustomer, addAddress )
router.get("/addresses", auth, isCustomer, getAllAddress )
router.patch("/update-address/:id", auth, isCustomer, updateAddress )
router.delete("/delete-address/:id", auth, isCustomer, deleteAddress )




module.exports = router