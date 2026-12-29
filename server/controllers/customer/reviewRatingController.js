const RatingAndReview = require("../../models/RatingAndReviews")
const Order = require("../../models/Order")
const Product = require("../../models/Product")
const mongoose = require("mongoose")




// ************************************
// Create rating and review controller
// ************************************

exports.createRatingReview = async (req,res) => {
    try{
        const { rating, comment } = req.body
        const { productId } = req.params
        const userId = req.user.id

        if(!productId || !mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                success:false,
                message:"Valid Product Id is required"
            })
        }

        if(rating === undefined || rating === null || !comment) {
            return res.status(400).json({
                success:false,
                message:"All fields are required"
            })
        }

        if(typeof rating !== "number" || rating < 1 || rating > 5) {
            return res.status(400).json({
                success:false,
                message:"Rating must be a number between 1 and 5"
            })
        }

        const product = await Product.findOne({
            _id:productId,
            isDeleted:false
        })

        if(!product) {
            return res.status(404).json({
                success:false,
                message:"Prduct not found"
            })
        }

        const isProductPurchased = await Order.findOne(
            { 
                user: userId, 
                "items.product": productId, 
                orderStatus: "Delivered" 
            }
        )
        
        if (!isProductPurchased) {
            return res.status(400).json({
                success:false,
                message:"You must have purchased the product to leave a review"
            })
        }

        const alredayReviewd = await RatingAndReview.findOne(
            { user: userId, product: productId },
        )

        if(alredayReviewd) {
            return res.status(400).json({
                success:false,
                message:"You have already reviewed this product"
            })
        }

        const newRatingReview = await RatingAndReview.create({
            user: userId,
            product: productId,
            rating:rating,
            comment:comment
        })
            
            return res.status(201).json({
                success:true,
                message:"Rating and review created successfully",
                data: newRatingReview
            })    
        
    }
    catch (error) {
        console.error("Error while creating rating and review:", error)
        return res.status(500).json({
            success:false,
            message:"Error while creating rating and review",
            error: error.message
        })
    }
}



// ************************************
// Upadte review and rating controller
// ************************************

exports.updateRatingAndReview = async (req,res) => {
    try{
        const { rating, comment } = req.body
        const { productId } = req.params
        const userId = req.user.id
        

        if(!productId || !mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                success:false,
                message:"Valid Product Id is required"
            })
        }

        if(rating === undefined || rating === null || !comment) {
            return res.status(400).json({
                success:false,
                message:"All fields are required"
            })
        }

        
        if(typeof rating !== "number" || rating < 1 || rating > 5) {
            return res.status(400).json({
                success:false,
                message:"Rating must be a number between 1 and 5"
            })
        }

        const product = await Product.findOne({
            _id:productId,
            isDeleted:false
        })
        
        if(!product) {
            return res.status(404).json({
                success:false,
                message:"Product no longer exists"
            })
        }

        const newRatingReview = await RatingAndReview.findOneAndUpdate(
            { user: userId, product: productId },
            {
                $set:{
                    rating: rating,
                    comment: comment
                }
            },
            { new:true }
        )

        if(!newRatingReview) {
            return res.status(404).json({
                success:false,
                message:"No rating and review found for this product by the user"
            })
        }

        return res.status(200).json({
            success:true,
            message:"Product rating and review updated successfully",
            data: newRatingReview
        })

    }
    catch (error) {
        console.error("Internal server error", error)
        return res.status(500).json({
            success:false,
            message:"Error while updating product rating and review",
            error: error.message
        })
    }
}


// ************************************
// delete review and rating controller
// ************************************

exports.deleteRatingAndReview = async (req,res) =>{
    try{
        const { productId } = req.params
        const userId = req.user.id
         
        if(!productId || !mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                success:false,
                message:"Valid Product Id is required"
            })
        }

        const deletedReview = await RatingAndReview.findOneAndDelete(
            { user: userId, product: productId },
        )

        if(!deletedReview) {
            return res.status(404).json({
                success:false,
                message:"Rating and review are not found for this product"
            })
        }

        return res.status(200).json({
            success:true,
            message:"Product rating and review deleted successfully",
        })
    }
    catch (error) {
        console.error("Internal server error", error)
        return res.status(500).json({
            success:false,
            message:"Error while deleting product rating and review",
            error: error.message
        })
    }
}


