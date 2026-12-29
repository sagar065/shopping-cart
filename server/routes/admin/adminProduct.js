const express = require("express")
const router = express.Router()


//import statement for admin product services
const { addProduct, getAllProducts, getProductById, updateProduct, deleteProduct, updateProductStock } = require("../../controllers/admin/adminProductController")



//import middleware
const { auth, isAdmin } = require("../../middlewares/authMiddleware")



// ********************************************************************************************************
//                                       admin product routes
// ********************************************************************************************************  
router.post("/add-product" , auth, isAdmin, addProduct)
router.patch("/update-product/:productId", auth, isAdmin, updateProduct)
router.delete("/delete-product/:productId", auth, isAdmin, deleteProduct)
router.patch("/update-product-stock/:productId", auth, isAdmin, updateProductStock)


module.exports = router