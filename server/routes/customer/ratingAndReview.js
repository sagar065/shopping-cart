const express = require("express")
const router = express.Router()

//import statement for customer rating and review controller
const { createRatingReview, updateRatingAndReview, deleteRatingAndReview } = require("../../controllers/customer/reviewRatingController")


//import middleware
const { auth, isCustomer } = require("../../middlewares/authMiddleware")


// ********************************************************************************************************
//                                       customer rating and review routes
// ********************************************************************************************************

router.post("/create/:productId", auth, isCustomer, createRatingReview )
router.patch("/update/:productId", auth, isCustomer, updateRatingAndReview )
router.delete("/delete/:productId", auth, isCustomer, deleteRatingAndReview )





module.exports = router