const Product = require("../../models/Product")
const { uploadImageToCloudinary } = require("../../utils/uploadImageToCloudinary")
const mongoose = require("mongoose")
require("dotenv").config()



// *********************************
// Add product controller
// *********************************

exports.addProduct = async (req,res) => {
    try{
        const { name, description, price, stock } = req.body
        const userId = req.user.id
        
        const images = req.files?.images || req.files?.image

        if(!name || !description || !images || stock === undefined || stock === null || stock === '' || price === undefined || price === null || price === '') { 
            return res.status(400).json({
                success:false,
                message:"All fields are required"
            })
        }

        if(
            ( (price !== undefined && price !== null && price !=='' ) && (isNaN(Number(price)) || Number(price) <= 0 || !Number.isInteger(Number(price) ) ) ) 
            && 
            ( (stock !== undefined && stock !== null && stock !=='' ) && (isNaN(Number(stock)) || Number(stock) < 0 || !Number.isInteger(Number(stock) ) ) )
        ) {
            return res.status(400).json({
                success:false,
                message:"Both price and stock must be valid numbers"
            })
        }
        
        if(isNaN(price) || Number(price) <= 0 || !Number.isInteger(Number(price))) {
            return res.status(400).json({
                success:false,
                message:"Price must be a valid number greater than 0 and only Integer value allowed"
            })
        }

        if(isNaN(stock) || stock < 0 || !Number.isInteger(Number(stock))) {
            return res.status(400).json({
                success:false,
                message:"Stock must be a valid number greater than or equal to 0 only Integer value allowed"
            })
        }

        const existingProduct = await Product.findOne({
            name: { $regex: new RegExp(`^${name.trim()}$`, 'i') }
        })
        if(existingProduct) {
            return res.status(400).json({
                success:false,
                message:"Product with this name already exists"
            })
        }

        const fileArray = Array.isArray(images) ? images : [images];

        let imageUrls = []

        for(let img of fileArray) {
            const imageUpload = await uploadImageToCloudinary(
                img,
                process.env.FOLDER_NAME,
                1000,
                1000
            )    
            imageUrls.push(imageUpload.secure_url)
        }
       
        const newProduct = await Product.create(
            {
                name:name,
                description:description,
                price:price,
                images:imageUrls,
                stock:stock,
                user:userId
            }
        )

        return res.status(201).json({
            success:true,
            message:"Product added successfully",
            product:newProduct
        })

    }
    catch (error) {
        console.error("Internal server error", error)
        return res.status(500).json({
            success:false,
            message:"Error occurred while adding product",
            error:error.message
        })
    }
}



// *********************************
// Update product controller
// *********************************

exports.updateProduct = async (req,res) => {
    try{
        const { productId } = req.params
        const userId = req.user.id
        
        if(!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                success:false,
                message:"Invalid product ID"
            })
        }

       
        const { name, description, price, stock } = req.body
        const images = req.files?.images || req.files?.image


        if(
            ( (price !== undefined && price !== null && price !=='' ) && (isNaN(Number(price)) || Number(price) <= 0 | !Number.isInteger(Number(price) ) ) ) &&
            ((stock !== undefined && stock !== null && stock !=='' ) && (isNaN(Number(stock)) || Number(stock) < 0 | !Number.isInteger(Number(stock) ) ) )
        ) {
            return res.status(400).json({
                success:false,
                message:"Both price and stock must be valid numbers"
            })
        }
       
        if(
            (price !== undefined && price !== null && price !== '') && (isNaN(Number(price)) || Number(price) <= 0 || !Number.isInteger(Number(price) ))
        ) {
            return res.status(400).json({
                success:false,
                message:"Price must be a valid number greater than 0 and only Integer value allowed"
            })
        }

        if(
            (stock !== undefined && stock !== null && stock !== '') && (isNaN(Number(stock)) || Number(stock) < 0 || !Number.isInteger(Number(stock) ) )
        ) {
            return res.status(400).json({
                success:false,
                message:"Stock must be a valid number greater than or equal to 0 only Integer value allowed"
            })
        }
        
        let updatedFields = {}
        
        if(name && name.trim() !== "") updatedFields.name = name.trim()
        if(description && description.trim() !== "") updatedFields.description = description.trim()
        if(price !== undefined && price !== null && price !== '') updatedFields.price = price
        if(stock !== undefined && stock !== null && stock !== '') updatedFields.stock = stock
        
        if (images) {
            const fileArray = Array.isArray(images) ? images : [images]
            let imageUrls = []

            for(let img of fileArray) {
                const imageUpload = await uploadImageToCloudinary(
                    img,
                    process.env.FOLDER_NAME,
                    1000,
                    1000
                )
                imageUrls.push(imageUpload.secure_url)
            }

            updatedFields.images = imageUrls             
        }

        if(Object.keys(updatedFields).length === 0) {
            return res.status(400).json({
                success:false,
                message:"At least one valid field is required to update"
            })
        }

        const updatedProduct = await Product.findOneAndUpdate(
            {
                _id:productId,
                user:userId,
                isDeleted:false
            },
            { $set: updatedFields },
            { new: true }
        ).populate({
            path:"user", 
            select:"firstName lastName email"
        })

        if(!updatedProduct) {
            return res.status(404).json({
                success:false,
                message:"Product not found or not authorized"
            })
        }

        return res.status(200).json({
            success:true,
            message:"Product updated successfully",
            product:updatedProduct
        })

    }
    catch (error) {
        console.error("Internal server error", error)
        return res.status(500).json({
            success:false,
            message:"Error occurred while updating product",
            error:error.message
        })
    }
}


// *********************************
// Delete product controller
// *********************************

exports.deleteProduct = async (req,res) => {
    try{
        const { productId } = req.params
        const userId = req.user.id

        if(!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                success:false,
                message:"Invalid product ID"
            })
        }

        const deletedProduct = await Product.findOneAndUpdate(
            {
                _id:productId,
                user:userId,
                isDeleted:false
            },
            {
                $set:{
                    isDeleted:true
                }
            },
            { new:true }
        ).populate({
            path:"user", 
            select:"firstName lastName email"
        })

        if(!deletedProduct) {
            return res.status(404).json({
                success:false,
                message:"Product not found, already deleted or unauthorized access"
            })
        }

        return res.status(200).json({
            success:true,
            message:"Product deleted successfully",
            product:deletedProduct
        })

    }
    catch (error) {
        console.error("Internal server error", error)
        return res.status(500).json({
            success:false,
            message:"Error occurred while deleting product",
            error:error.message
        })
    }
}


// *********************************
// Update product stock controller
// *********************************

exports.updateProductStock = async (req,res) => {
    try{
        const { productId } = req.params
        const userId = req.user.id

        if(!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                success:false,
                message:"Invalid product ID"
            })
        }

        const { stock } = req.body

        if(stock === undefined || stock === null || stock === '') {
            return res.status(400).json({
                success:false,
                message:"Stock value is required"
            })
        }

        if(
            isNaN(Number(stock)) || Number(stock) < 0 || !Number.isInteger(Number(stock) ) 
        ) {
            return res.status(400).json({
                success:false,
                message:"Stock must be a valid number greater than or equal to 0 only Integer value allowed"
            })
        }

        const updatedProduct = await Product.findOneAndUpdate(
            {
                _id:productId,
                user:userId,
                isDeleted:false
            },
            { 
                $set:{
                    stock:stock
                }
            },
            { new: true }
        ).populate({
            path:"user", 
            select:"firstName lastName email"
        })
        if(!updatedProduct) {
            return res.status(404).json({
                success:false,
                message:"Product not found, already deleted or unauthorized access"
            })
        }

        return res.status(200).json({
            success:true,
            message:"Product stock updated successfully",
            product:updatedProduct
        })

    }
    catch (error) {
        console.error("Internal server error", error)
        return res.status(500).json({
            success:false,
            message:"Error occurred while updating product stock",
            error:error.message
        })
    }
}