const User = require("../../models/User")
const Product = require("../../models/Product")
const ratingAndReview = require("../../models/RatingAndReviews")
const mongoose = require("mongoose")



// ****************************************
// Add to cart controller
// ****************************************

exports.addToCart = async ( req,res ) => {
    try{
        const { productId } = req.body;
        const quantity = 1

        if(!productId || !mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                success:false,
                message:"Valid Product Id is required"
            })
        }

        const product = await Product.findOne(
            {
                _id:productId,
                isDeleted:false
            }
        )
             
        if(!product) {
            return res.status(404).json({
                success:false,
                message:"Product is not available"
            })
        }

            if(product.stock < 1) {
                return res.status(400).json({
                    success:false,
                    message:"Product is out of stock"
                })
            }
        
        //when user is logged In
            if(req.user) {

                const user = await User.findById( req.user.id )

                if(!user){
                    return res.status(404).json({
                        success:false,
                        message:"User not found"
                    })
                }

                const existingItem = user.cart.findIndex(item => String(item.productId) === String(productId))
            
                let updatedUser
                
                if(existingItem > -1) {
                    const currentQuantity = user.cart[existingItem].quantity

                    if(currentQuantity + 1 > product.stock) {
                        return res.status(400).json({
                            success:false,
                            message:`Stock limit reached! ${product.name} are only ${product.stock} item available`
                        })
                    }

                    updatedUser = await User.findOneAndUpdate(
                        {
                            _id: req.user.id,
                            "cart.productId": productId
                        },
                        {
                            $inc:{
                                "cart.$.quantity": 1
                            } 
                        },
                        { new: true }
                    )

                } else {
                    updatedUser = await User.findByIdAndUpdate(
                        req.user.id,
                        {
                            $push:{
                                cart:{
                                    productId: productId,
                                    quantity:1
                                }
                            }
                        },
                        { new:true }
                    )
                }

                await updatedUser.populate("cart.productId")
                               
                return res.status(200).json({
                    success:true,
                    message:"Product added to cart successfully",
                    cart:updatedUser.cart
                })
            }

        
        //if user is not logged In
        else {
            if (!req.session.cart) {
                req.session.cart = [];
            }

            const sessionItemIndex = req.session.cart.findIndex((item) => {
                const idInCart = item.productId?._id || item.productId;
                return String(idInCart) === String(productId);
            });

            if (sessionItemIndex > -1) {
                const currentQuantity = req.session.cart[sessionItemIndex].quantity;
                
                if (currentQuantity + 1 > product.stock) {
                    return res.status(400).json({
                        success: false,
                        message: `Stock limit reached! Only ${product.stock} items available`
                    });
                }

                req.session.cart[sessionItemIndex].quantity += 1;
            } else {
                if (product.stock < 1) {
                    return res.status(400).json({
                        success: false,
                        message: "Product is out of stock"
                    });
                }
                
                req.session.cart.push({ productId: product, quantity: 1 });
            }

            req.session.modified = true;

            req.session.save((err) => {
                if (err) {
                    return res.status(500).json({
                        success: false,
                        message: "Failed to save cart to session"
                    });
                }

                return res.status(200).json({
                    success: true,
                    message: "Product added to cart successfully",
                    cart: req.session.cart
                });
            });
        }

    }
    catch (error) {
            return res.status(500).json({
                status:false,
                message:"Error while adding item in cart",
                error:error.message
            })
    }
}


// ****************************************
// Get all cart item controller
// ****************************************

exports.getAllCartProduct = async (req,res) => {
    try{
        
        //when user is logged In
            if(req.user) {
                const user = await User.findById(req.user.id)
                .select("cart")
                .populate(
                    {
                        path:"cart.productId",
                        select:"name description price images stock",
                        match:{
                            isDeleted:false
                        }
                    }
                )

                if(!user) {
                    return res.status(404).json({
                        success:false,
                        message:"User not found"
                    })
                }
                
                const validCartItems = user?.cart?.filter(item => item.productId !== null && item.productId !== undefined) || []
                
                if(validCartItems.length !== user?.cart?.length || 0) {
                    user.cart = validCartItems.map(item => ({
                        productId:item?.productId?._id || item?.productId,
                        quantity:item.quantity
                    }))
                    await user.save();
                }

                return res.status(200).json({
                    success:true,
                    message:"All items fetched successfully",
                    cart:validCartItems
                })
        
            }
            
            
        //when user is not logged In
            else{
                const sessionCart = req.session.cart || []

                if(sessionCart.length === 0) {
                        return res.status(200).json({
                            success:true,
                            cart:[]
                        })
                }

                const ProductIds = sessionCart.map( item => item.productId?._id || item.productId )
            
                const products = await Product.find({
                    _id: { $in: ProductIds },
                    isDeleted:false
                }).lean() 

                const productMap = new Map(products.map(p => [p._id.toString(), p]))

                const fullCart = sessionCart.map(cartItem => {
                    const currentProductId = String(cartItem.productId?._id || cartItem.productId)
                    return {
                        productId: productMap.get(currentProductId) || cartItem.productId,
                        quantity: cartItem.quantity
                    }
                }).filter(item => item.productId !== null && item.productId !== undefined)
    
                           
                return res.status(200).json({
                    success:true,
                    message:"All items fetched successfully",
                    cart:fullCart
                })

            }   
    }
    catch (error) {
        return res.status(500).json({
            success:false,
            message:"Error while fetching cart items",
            error:error.message
        })
    }
}



// ****************************************
// update quantity in cart controller
// ****************************************

exports.updateProductQuantity = async (req,res) => {
    try{
        const { productId, quantity } = req.body;
        
        if(!mongoose.Types.ObjectId.isValid(productId) && (isNaN(quantity) || Number(quantity) <= 0)) {
            return res.status(400).json({
                success:false,
                message:"Invalid product Id and quantity must be a valid number"
            })
        }

        if(isNaN(quantity) || Number(quantity) <= 0) {
                return res.status(400).json({
                    success:false,
                    message:"quantity must be a valid number greater than 0 "
                })
        }

        if(!mongoose.Types.ObjectId.isValid(productId)) {
                return res.status(400).json({
                    success:false,
                    message:"Invalid product Id format "
                })
        }


        //check product is in stock or not
            const product = await Product.findOne({
                _id:productId,
                isDeleted:false
            });
            
            if(!product) {
                return res.status(404).json({
                    success:false,
                    message:"Product not found"            
                })
            }
          
            if(product.stock < 1) {
                return res.status(400).json({
                    success:false,
                    message:"Product is out of stock"
                })
            }

        
        //when user is loggedIn
            if(req.user) {
                const user  = await User.findById(req.user.id)

                if(!user){
                    return res.status(404).json({
                        success:false,
                        message:"User not found"
                    })
                }

                const cartItem = user.cart.find(item => String(item.productId) === String(productId))

                if(!cartItem) {
                    return res.status(404).json({
                        success:false,
                        message:"Product not found in your cart"
                    })
                }

                const currentQuantityInDb = cartItem.quantity

                if(quantity > currentQuantityInDb) {
                    if(quantity > product.stock) {
                        return res.status(400).json({
                            success:false,
                            message:`Stock limit reached! ${product.name} are only ${product.stock} item available`
                        })
                    }
                }

                    const updatedUser = await User.findOneAndUpdate(
                        {
                            _id: req.user.id,
                            "cart.productId": productId
                        },
                        {
                            $set: {
                                "cart.$.quantity": quantity
                            }
                        },
                        { new:true }
                    ).populate("cart.productId")


                return res.status(200).json({
                    success:true,
                    message:"Cart quantity updated successfully",
                    cart:updatedUser.cart
                })
            }
           
        //when user is not logged IN
            else {
                if (!req.session.cart || req.session.cart.length === 0) {
                    return res.status(400).json({
                        success: false,
                        message: "Cart is empty"
                    });
                }

                const cartItem = req.session.cart.find(item => {
                    const cartProdId = item.productId?._id || item.productId;
                    return String(cartProdId) === String(productId);
                });

                if (!cartItem) {
                    return res.status(404).json({
                        success: false,
                        message: "Product not found in your cart"
                    });
                }

                const newQuantity = parseInt(quantity, 10);

                if (newQuantity <= 0) {
                    req.session.cart = req.session.cart.filter(item => {
                        const idInCart = item.productId?._id || item.productId;
                        return String(idInCart) !== String(productId);
                    });
                } else {
                    cartItem.quantity = newQuantity;
                }

                req.session.modified = true;

                req.session.save((err) => {
                    if (err) {
                        return res.status(500).json({
                            success: false,
                            message: "Failed to update session cart"
                        });
                    }

                    return res.status(200).json({
                        success: true,
                        message: newQuantity <= 0 ? "Product removed" : "Cart quantity updated successfully",
                        cart: req.session.cart
                    });
                });
            } 
    }
    catch (error) {
        return res.status(500).json({
            success:false,
            message:"Error while updating cart items",
            error:error.message
        })
    }
    
}


// ****************************************
// Remove product from cart controller
// ****************************************

exports.removeProductFromCart = async (req,res) => {
    try{
        const { productId } = req.params;
        
        if(!productId || !mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                success:false,
                message:"Valid Product Id is required"
            })
        }

        
        //when user is loggedIn
            if(req.user) {
                const user = await User.findById(req.user.id)
                
                if(!user) {
                    return res.status(404).json({
                        success:false,
                        message:"User not found"
                    })
                }

                const itemExist = user.cart.some((item) => String(item.productId) == String(productId))
                if(!itemExist) {
                    return res.status(400).json({
                        success:false,
                        message:"Product not found in cart"
                    })
                }
                const updatedUser = await User.findByIdAndUpdate(
                    req.user.id,
                    {
                        $pull : {
                            cart: { 
                                productId 
                            }
                        }
                    },
                    { new: true}
                ).populate("cart.productId")

                if(!updatedUser) {
                    return res.status(404).json({
                        success:false,
                        message:"User not found"
                    })
                }

                return res.status(200).json({
                    success:true,
                    message:"Item removed from cart successfully",
                    cart:updatedUser.cart
                })
            }
 

        //when user not loggedIN
            else{
                if (!req.session.cart || req.session.cart.length === 0) {
                    return res.status(400).json({
                        success: false,
                        message: "Cart is empty"
                    });
                }

                const itemIndex = req.session.cart.findIndex(item => {
                    const idInCart = item.productId?._id || item.productId;
                    return String(idInCart) === String(productId);
                });

                if (itemIndex === -1) {
                    return res.status(404).json({
                        success: false,
                        message: "Product not found in your cart"
                    });
                }


                req.session.cart.splice(itemIndex, 1);

                req.session.modified = true;


                req.session.save((err) => {
                    if (err) {
                        return res.status(500).json({
                            success: false,
                            message: "Failed to update session"
                        });
                    }

                    return res.status(200).json({
                        success: true,
                        message: "Product removed from cart successfully",
                        cart: req.session.cart
                    });
                });
            }          
            
    }
    catch (error) {
        return res.status(500).json({
            success:false,
            message:"Error while removing cart items",
            error:error.message
            
        })
    }
}


// ****************************************
// clear cart controller
// ****************************************

exports.clearCart = async (req,res) => {
    try{
        
        //when user is loggIn
            if(req.user) {
                
                const user = await User.findById(req.user.id)

                if(!user) {
                    return res.status(404).json({
                        success:false,
                        message:"User not found"
                    })
                }

                const updatedUser = await User.findByIdAndUpdate(
                    req.user.id,
                    { cart: [] },
                    {new:true}
                )

                if(!updatedUser) {
                    return res.status(404).json({
                        success:false,
                        message:"User not found"
                    })
                }

                return res.status(200).json({
                    success:true,
                    message:"All items are removed from cart",
                    cart:updatedUser.cart
                })
            }
            

        //when user is not loggedIN
            else{
                if(!req.session.cart || req.session.cart.length === 0) {
                    return res.status(200).json({
                        success:true,
                        message:"Cart is empty",
                        cart:[]
                    })
                }

                req.session.cart = []
                req.session.modified = true

                req.session.save((err) => {
                    if (err) {
                        return res.status(500).json({
                            success: false,
                            message: "Failed to clear cart session"
                        });
                    }

                    return res.status(200).json({
                        success: true,
                        message: "All items are removed from cart",
                        cart: req.session.cart
                    });
                });
            }
    }
    catch (error) {
        res.status(500).json({
            success:false,
            message:"Error while clearing the cart",
            error:error.message
        })
    }
    
}