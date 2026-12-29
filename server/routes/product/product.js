const express = require("express")
const router = express.Router()

//import statement for product controller
const { 
getAllProducts, 
getProductById,
getProductReviews,
} = require("../../controllers/common/product")




// ********************************************************************************************************
//                                       All product routes
// ********************************************************************************************************


router.get("/all-products", getAllProducts)
router.get("/product-details/:productId", getProductById)
router.get("/product-reviews/:productId", getProductReviews )



module.exports = router