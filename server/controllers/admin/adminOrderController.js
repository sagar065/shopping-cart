const Order = require("../../models/Order")
const mongoose = require("mongoose")
const { createShiprocketOrder } = require("../../utils/shiprocket")



// ***************************************
//  Get all orders controllers
// ***************************************

exports.getAllOrders = async (req,res) => {
    try{

        let page = parseInt(req.query.page) || 1
        let limit = parseInt(req.query.limit) || 10
        const skip = (page - 1) * limit

        if(isNaN(page) || page < 1 ) {
                page = 1
        }

        if(isNaN(limit) || limit < 1){
            limit = 10
        } else if(limit > 100){
            limit = 100
        }

        const validStatuses = ["Processing","Shipped","Cancelled","Out for delivery","Delivered"]
        let filter = {}
        
        if(req.query.orderStatus && req.query.orderStatus !== "All") {
            if(!validStatuses.includes(req.query.orderStatus)) {
                return res.status(400).json({
                    success:false,
                    message:`Invalid status value. Valid values are: ${validStatuses.join(", ")}`
                })
            }
            filter.orderStatus = req.query.orderStatus
        }
        
        const [orders, totalOrders] = await Promise.all([
            Order.find(filter)
                .populate({
                    path:"user",
                    select:"firstName lastName email createdAt"
                })
                .populate({
                    path:"items.product",
                    select:"name description price image"
                })
                .select("totalAmount items paymentStatus orderStatus createdAt shipmentId awbCode courierName")
                .sort({ createdAt:-1 })
                .skip(skip)
                .limit(limit),
            Order.countDocuments(filter)    
        ])
 
        const totalPages = Math.ceil(totalOrders / limit)    
        
        return res.status(200).json({
            success:true,
            message:"Orders fetched successfully",
            pagination:{
                totalOrders,
                totalPages,
                currentPage:page,
                limit,
            },
            data:orders
        })

    }
    catch (error) {
        console.error("Internal server error", error)
        return res.status(500).json({
            success:false,
            message:"Error occurred while fetching all orders",
            error:error.message
        })
    }
}


// ***************************************
//  Get Single orders controllers
// ***************************************

exports.getSingleOrder = async (req,res) => {
    try{
        const { orderId } = req.params
        
        if(!mongoose.Types.ObjectId.isValid(orderId)) {
            return res.status(400).json({
                success:false,
                message:"Invalid order ID"
            })
        }

        const orderDetails = await Order.findById(orderId)
        .populate("items.product")
        .populate({
            path:"user",
            select:"firstName lastName email accountType createdAt"
        })

        if(!orderDetails) {
            return res.status(404).json({
                success:false,
                message:"Order not found"
            })
        }

        
        return res.status(200).json({
            success:true,
            message:"Order details fetched successfully",
            orderDetails
        })

    }
    catch (error) {
        console.error("Internal server error", error)
        return res.status(500).json({
            success:false,
            message:"Error occurred while fetching order details",
            error:error.message
        })
    }
}



// ***************************************
//  Update order status controllers
// ***************************************

exports.updateOrderStatus = async (req,res) => {
    try{
        const { orderStatus } = req.body
        const { orderId } = req.params

        if(!mongoose.Types.ObjectId.isValid(orderId)) {
            return res.status(400).json({
                success:false,
                message:"Invalid order ID"
            })
        }

        const validStatuses = ["Processing","Shipped","Cancelled","Out for delivery","Delivered"]
        
        if(!orderStatus || !validStatuses.includes(orderStatus)) {
            return res.status(400).json({
                success:false,
                message:"Invalid or missing order status"
            })
        }

        const order = await Order.findById(orderId)
       
        if(!order) {
            return res.status(404).json({
                success:false,
                message:"Order not found"
            })
        }

        const currentStatus = String(order.orderStatus || "").trim();

        if(currentStatus === "Cancelled") {
            return res.status(400).json({
                success:false,
                message:"Cancelled order status cannot be changed"
            })
        }

        if(currentStatus === "Delivered" && orderStatus !== "Delivered") {
            return res.status(400).json({
                success:false,
                message:"Delivered order status cannot be changed"
            })
        }
        order.orderStatus = orderStatus
        await order.save()

        return res.status(200).json({
            success:true,
            message:"Order status updated successfully",
            order
        })

    }
    catch (error) {
        console.error("Internal server error", error)
        return res.status(500).json({
            success:false,
            message:"Error occurred while updating order status",
            error:error.message
        })
    }
}



// ***************************************
//  Create shipment controllers
// ***************************************

exports.createShipment = async (req,res) => {
    try{
        const { orderId } = req.body
        
        if(!mongoose.Types.ObjectId.isValid(orderId)) {
            return res.status(400).json({
                success:false,
                message:"Invalid order ID"
            })
        }

        const order = await Order.findById(orderId).populate("user")
        if(!order) {
            return res.status(404).json({
                success:false,
                message:"Order not found"
            })
        }

        const currentStatus = String(order.orderStatus || "").trim()

        if (currentStatus === "Cancelled") {
            return res.status(400).json({
                success: false,
                message: "Cancelled order cannot be shipped."
            })
        }

        if (currentStatus === "Delivered") {
            return res.status(400).json({
                success: false,
                message: "Delivered order cannot be shipped again."
            })
        }

        if (currentStatus === "Shipped" || currentStatus === "Out for delivery") {
            return res.status(400).json({
                success: false,
                message: `Order is already ${currentStatus}. Shipment cannot be created again.`
            })
        }

        if(order.shipmentId || order.shiprocketOrderId || order.awbCode) {
            return res.status(400).json({
                success:false,
                message:"Shipment already created for this order",
                shipment: {
                    shipmentId: order.shipmentId,
                    shiprocketOrderId: order.shiprocketOrderId,
                    awbCode: order.awbCode,
                    courierName: order.courierName
                }
            })
        }

        const response = await createShiprocketOrder(order)

        order.shipmentId = response.shipment_id
        order.shiprocketOrderId = response.order_id
        order.awbCode = response.awb_code
        order.courierName = response.courier_name
        order.orderStatus = "Processing"

        await order.save()

        return res.status(200).json({
            success:true,
            message:"Shipment created successfully",
            data:response
        })
    }
    catch (error) {
        console.error("Internal server error", error)
        return res.status(500).json({
            success:false,
            message:"Error occurred while creating shipment",
            error:error.message
        })
    }
}
