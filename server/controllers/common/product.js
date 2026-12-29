const Product = require("../../models/Product")
const RatingAndReview = require("../../models/RatingAndReviews")
const mongoose = require("mongoose")




//utility function to get product rating and review stats
const getProductRatingStats = async (productId) => {
    try {
        const stats = await RatingAndReview.aggregate([
            {
                $match: {
                    product: new mongoose.Types.ObjectId(productId)
                }
            },
            {
                $group: {
                    _id: "$product",
                    averageRating: { $avg: "$rating" },
                    totalReviews: { $sum: 1 }
                }
            }
        ]);

        const ratingStats = stats.length > 0 ? stats[0] : { averageRating: 0, totalReviews: 0 };
        const finalAverageRating = ratingStats.averageRating 
                                    ? Number(ratingStats.averageRating.toFixed(1)) 
                                    : 0;

        return {
            averageRating: finalAverageRating,
            totalReviews: ratingStats.totalReviews || 0
        };
    } catch (error) {
        console.error("Error in rating helper:", error);
        return { averageRating: 0, totalReviews: 0 };
    }
}





// *********************************
// Get all product controller
// *********************************

exports.getAllProducts = async (req,res) => {
    try {
        
        const products = await Product.aggregate([
            { 
                $match: { 
                    isDeleted: false 
                } 
            },
        
            {
                $lookup: {
                    from: RatingAndReview.collection.name, 
                    localField: "_id",
                    foreignField: "product",
                    as: "reviews"
                }
            },
    
            {
                $addFields: {
                    averageRating: { $avg: "$reviews.rating" },
                    totalReviews: { $size: "$reviews" }
                }
            },

            {
                $project: {
                    _id: 1,
                    name: 1,
                    description: 1,
                    price: 1,
                    images: 1,
                    averageRating: 1,
                    totalReviews: 1,
                    stock: 1
                }
            }
        ]);

        return res.status(200).json({
            success:true,
            message: products.length > 0 ? "Products fetched successfully" : "No products found",
            products:products
        })
    }
    catch (error) {
        console.error("Internal server error", error)
        return res.status(500).json({
            success:false,
            message:"Error occurred while fetching product",
            error:error.message
        })
    }
}



// *********************************
// Get product controller
// *********************************

exports.getProductById = async (req, res) => {
    try {
        const { productId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const product = await Product.findOne({
            _id: productId,
            isDeleted: false
        }).lean();

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        const reviewsData = await RatingAndReview.find({ product: productId })
            .populate({
                path: "user",
                select: "firstName lastName image"
            })
            .sort({ createdAt: -1 })
            .lean();

        
        const { averageRating, totalReviews } = await getProductRatingStats(productId)
        
        const finalProductDetails = {
            ...product,
            averageRating,
            totalReviews,
            reviews: reviewsData || []
        }
       
        return res.status(200).json({
            success: true,
            message: "Product details fetched successfully",
            product: finalProductDetails
        });

    } catch (error) {
        console.error("Internal server error", error);
        return res.status(500).json({
            success: false,
            message: "Error occurred while fetching product details",
            error: error.message
        });
    }
};


// ************************************
// Get product review controller
// ************************************

exports.getProductReviews = async (req,res) => {
    try{
        const { productId } = req.params

        if(!productId || !mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                success:false,
                message:"Valid Product Id is required"
            })
        }

        const productExists = await Product.findOne({
            _id:productId,
            isDeleted:false
        })
        
        if(!productExists) {
            return res.status(404).json({
                success:false,
                message:"Product not found"
            })
        }

        const { averageRating, totalReviews } = await getProductRatingStats(productId)
        
        const productReviews = await RatingAndReview.find({ product: productId })
        .sort( { createdAt: -1 })
        .populate({
            path:"product",
            select:"name images price"
        })
        .populate({
            path:"user",
            select:"firstName lastName image",
        }).exec();


        return res.status(200).json({
            success:true,
            message: productReviews.length > 0 
                    ? "Product rating and review fetched successfully"
                    : "No reviews found for this product",
            totalReviews,
            averageRating,
            reviews: productReviews
        })
    }
    catch (error) {
        console.error("Internal server error", error)
        return res.status(500).json({
            success:false,
            message:"Error while fetching  product rating and review",
            error: error.message
        })
    }
}

