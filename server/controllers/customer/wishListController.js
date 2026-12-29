const mongoose = require("mongoose");
const User = require("../../models/User");
const Product = require("../../models/Product")





// ****************************************
// Add to wishlist controller
// ****************************************

exports.addToWishlist = async (req,res) => {
    try{
        const { productId } = req.body;

            const userId = req.user.id

            if(!productId || !mongoose.Types.ObjectId.isValid(productId)) {
                return res.status(400).json({
                    success:false,
                    message:"Valid Product Id is required"
                })
            }

                const product = await Product.findOne({
                    _id:productId,
                    isDeleted:false
                })
                     
                if(!product) {
                    return res.status(404).json({
                        success:false,
                        message:"Product not found or removed"
                    })
                }

            const user = await User.findById(userId)

            if(user.wishlist.some(id => String(id) === String(productId))) {
                return res.status(400).json({
                    success:false,
                    message:"Product already in wishlist"
                })
            }
            
            const updatedUser = await User.findOneAndUpdate(
                { _id: userId },
                { $addToSet: { wishlist: productId } },
                { new: true }
            ).populate("wishlist")


            return res.status(200).json({
                success:true,
                message:"Procuct added to wishList successfully",
                wishlist:updatedUser.wishlist
            }) 
                       
    }
    catch (error) {
        return res.status(500).json({
            success:false,
            message:"Failed to add to wishlist",
            error:error.message
        })
    }
}


// ****************************************
// Get all wishlist product controller
// ****************************************

exports.getWishList = async (req,res) => {
    try{
    
        const userId = req.user.id;
        const user = await User.findById(userId).populate({
            path:"wishlist",
            match:{
                isDeleted:false
            }
        })

        if(!user) {
            return res.status(404).json({
                success:false,
                message:"User not found"
            })
        }

        const validWishlistItem = user.wishlist.filter(item => item !== null )
        if(user.wishlist.length !== validWishlistItem.length) {
            await User.findByIdAndUpdate(userId, {
                wishlist : validWishlistItem.map(item => item?._id)
            })
        }
      
        return res.status(200).json({
            success:true,
            message:"All items fetched successfully",
            wishlist:validWishlistItem
        })
    

    }
    catch (error) {
        return res.status(500).json({
            success:false,
            message:"Error while fetching wishlist items",
            error:error.messge
        })
    }
}




// ****************************************
// Remove wishlist controller
// ****************************************

exports.removeFromWishlist = async (req,res) => {
    try{
        const userId = req.user.id
        const { productId } = req.params

        if(!productId || !mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                success:false,
                message:"Valid Product Id is required"
            })
        }

        const user = await User.findById(userId)

        if(!user) {
            return res.status(404).json({
                success:false,
                message:"User not found"
            })
        }

        const isItemInWishlist = user.wishlist.some(id => String(id) === String(productId))
        
        if(!isItemInWishlist) {
            return res.status(400).json({
                success:false,
                message:"Item not found in wishlist or removed"
            })
        }

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            { $pull : { wishlist: productId} },
            { new: true}
        ).populate("wishlist")

        return res.status(200).json({
                success:true,
                message:"Item removed from wishlist",
                wishlist:updatedUser.wishlist
            }) 
      
    } 
    catch (error) {
        return res.status(500).json({
            success:false,
            message:"Error while removing wishlist items",
            error:error.message
            
        })
    }

}



// ****************************************
// Clear All wishlist controller
// ****************************************

exports.clearWishlist = async (req,res) => {
    try{
        const userId = req.user.id
    
        const user = await User.findById(userId)

        if(!user) {
            return res.status(404).json({
                success:false,
                message:"User not found"
            })
        }

        const updatedWishlist = await User.findByIdAndUpdate(
            userId,
            { $set : { wishlist: [] } },
            { new: true}
        ).populate("wishlist")

        return res.status(200).json({
                success:true,
                message:"ALL item remove from wishlist",
                wishlist:updatedWishlist.wishlist
            }) 
      
    } 
    catch (error) {
        return res.status(500).json({
            success:false,
            message:"Error while clearing wishlist items",
            error:error.message
            
        })
    }

}