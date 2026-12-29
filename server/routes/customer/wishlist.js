const express = require("express")
const router = express.Router()


//import statement for customer wishlist
const { 
addToWishlist, 
getWishList, 
removeFromWishlist,  
clearWishlist } = require("../../controllers/customer/wishListController")


//import middleware
const { auth, isCustomer } = require("../../middlewares/authMiddleware")



// ********************************************************************************************************
//                                       customer wishlist routes
// ********************************************************************************************************

router.post("/add-to-wishlist", auth, isCustomer, addToWishlist)
router.get("/wishlist-product", auth, isCustomer, getWishList)
router.delete("/remove-wishlist-product/:productId", auth, isCustomer, removeFromWishlist)
router.delete("/clear-wishlist", auth, isCustomer, clearWishlist )



module.exports = router