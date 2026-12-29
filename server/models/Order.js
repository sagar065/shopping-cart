const mongoose = require("mongoose")

const orderSchema = new mongoose.Schema({
        user:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"User",
            required:true,
        },
        items:[
            {
                product:{
                    type:mongoose.Schema.Types.ObjectId,
                    ref:"Product",
                    required:true
                },
                quantity:{
                    type:Number,
                    required:true,
                },
                priceAtPurchase:{
                    type:Number,
                    required:true
                }
            }
        ],
        totalAmount:{
            type:Number,
            required:true
        },
        shippingAddress:{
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
                }
        },
        razorpay_order_id:{
            type:String,
            required:true
        },
        razorpay_payment_id:{
            type:String,
        },
        razorpay_signature:{
            type:String,
        },
        refundId:{
            type:String,
        },
        paymentStatus:{
            type:String,
            enum:["Pending","Completed","Failed","Refunded"],
            default:"Pending"
        },
        orderStatus:{
            type:String,
            enum:["Processing","Shipped","Cancelled","Out for delivery","Delivered"],
            default:"Processing"
        },
        shiprocketOrderId:{
            type:String,
            default:null
        },
        shipmentId:{
            type:String,
            default:null
        },
        awbCode:{
            type:String,
            default:null
        },
        courierName:{
            type:String,
            default:null
        },
        expectedDeliveryDate:{
            type:Date,
            required:true
        }

    }, 
    {timestamps:true}
)

module.exports = mongoose.model("Order", orderSchema)