const Order = require("../../models/Order")
const mongoose = require("mongoose")
const { trackShiprocketOrder } = require("../../utils/shiprocket")




// ****************************
// Track order controller
// ****************************

exports.getLiveTrackingDetails = async (req,res) => {
    try{
        const { awbCode } = req.params

        if(!awbCode) {
            return res.status(400).json({
                success:false,
                message:"AWB code is required for tracking"
            })
        }

        const liveTracking = await trackShiprocketOrder(awbCode)

        return res.status(200).json({
            success:true,
            message:"Live tracking status fetched successfully",
            liveTracking
        })
    }
    catch (error) {
        console.error("Live tracking error", error)
        return res.status(500).json({
            success:false,
            message:"Unable to fetch live tracking at the moment",
            error:error.message
        })
    }
}


//****************************
// Get order status controller
//****************************

exports.getOrderStatus = async (req, res) => {
    try {
        const { orderId } = req.params;
        const userId = req.user.id
        const role = req.user?.accountType || req.user?.role

        if(!userId) {
            return res.status(401).json({
                success:false,
                message:"Unauthorized access"
            })
        }

        if(!orderId || !mongoose.Types.ObjectId.isValid(orderId)) {
            return res.status(400).json({
                success:false,
                message:"Valid order Id is required"
            })
        }

        const order = await Order.findById(orderId);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        const isAdmin = role === "Admin"
        const isOwner = order.user && String(order.user) === String(userId)

        if(!isAdmin && !isOwner) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to view this order status"
            });
        }

        return res.status(200).json({
            success: true,
            orderStatus: order.orderStatus,
        });

    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
};