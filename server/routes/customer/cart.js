const express = require("express")
const router = express.Router()

//import statement for customer cart controller
const { 
addToCart, 
getAllCartProduct, 
updateProductQuantity, 
removeProductFromCart, 
clearCart 
} = require("../../controllers/customer/cartController")


//import middleware
const { optionalAuth } = require("../../middlewares/authMiddleware")


// ********************************************************************************************************
//                                       customer cart routes
// ********************************************************************************************************

router.post("/add-to-cart", optionalAuth, addToCart )
router.get("/cart-products", optionalAuth, getAllCartProduct)
router.patch("/product-quantity", optionalAuth, updateProductQuantity)
router.delete("/remove-product/:productId" , optionalAuth, removeProductFromCart )
router.delete("/clear-cart", optionalAuth, clearCart )


module.exports = router