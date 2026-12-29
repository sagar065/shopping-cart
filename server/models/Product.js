const mongoose = require("mongoose")

const productSchema = new mongoose.Schema({
        user:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"User",
            required:true
        },
        name:{
            type:String,
            required:true,
        },
        description:{
            type:String,
            required:true,
        },
        price:{
            type:Number,
            required:true,
        },
        category:{
            type:String,
            default:"General",
        },
        stock:{
            type:Number,
            required:true,
            default:0,
        },
        isDeleted:{
            type:Boolean,
            default:false
        },
        images:[
            {
                type:String,
                required:true
            }
        ],
    }, 
    {timestamps:true}
)

module.exports = mongoose.model("Product", productSchema)