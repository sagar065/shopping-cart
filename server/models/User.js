const mongoose = require("mongoose")

const userSchema = new mongoose.Schema({
        firstName: {
            type: String,
            required: true,
            trim: true,
        },
        lastName: {
            type: String,
            required: true,
            trim: true,
        },
        email: {
            type: String,
            unique: true,
            trim: true,
        },
        password: {
            type: String,
            required: false,
        },
        googleId:{
            type:String,
            unique:true,
            sparse:true,
        },
        image:{
            type:String
        },
        active: {
            type: Boolean,
            default: true,
        },
        isVerified: {
            type: Boolean,
            default: false,
        },
        additionalDetails: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: "Profile",
        },
        token: {
            type: String,
        },
        resetPasswordExpiry: {
            type: Date,
        },
        status:{
            type:String,
            enum:["Active", "Closed", "Suspended"],
            default:"Active"
        },
        closedAt:{
            type:Date,
            default:null
        },    
        closureReason:{
            type:String,
            default:null,
            trim:true
        },
        addresses:[
            {
                firstName: {
                    type: String,
                    trim: true
                },
                lastName: {
                    type: String,
                    trim: true
                },
                street:{
                    type:String,
                    required:true,
                    trim:true
                },
                city:{
                    type:String,
                    required:true,
                    trim:true
                },
                state:{
                    type:String,
                    required:true,
                    trim:true
                },
                postalCode:{
                    type:String,
                    required:true,
                    trim:true
                },
                contactNumber: {
                    type: String,
                    required:true,
                    trim:true
                },
                addressType: {
                    type: String,
                    enum: ["Home", "Work", "Other"],
                    default:"Home"
                },
                isDefault: { 
                    type: Boolean, 
                    default: false 
                }
                
            }
        ],
        cart:[
            {
                productId:{
                    type:mongoose.Schema.Types.ObjectId,
                    ref:"Product"
                },
                quantity: {
                    type:Number,
                    default:1
                }
            }
        ],
        wishlist:[
            {
                type:mongoose.Schema.Types.ObjectId,
                ref:"Product"
            }
        ],
        accountType:{
            type:String,
            enum: ["Admin", "Customer"],
            default:"Customer",
        },
        
    }, 
    {timestamps:true}
) 

module.exports = mongoose.model("User", userSchema)