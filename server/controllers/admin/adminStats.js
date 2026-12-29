const User = require("../../models/User")
const Order = require("../../models/Order")
const Product = require("../../models/Product")




// ***************************************
//  Get all orders stat controllers
// ***************************************

exports.getOrdersStats = async (req,res) => {
    try{
        const startOfToday = new Date()
        startOfToday.setHours(0,0,0,0)

        const startOfMonth = new Date()
        startOfMonth.setDate(1)
        startOfMonth.setHours(0,0,0,0)

        const [totalOrders, todayOrders, monthlyOrders, processingOrders, shippedOrders, outForDelivery, deliveredOrders, cancelOrders] = await Promise.all([
            Order.countDocuments({}),
            Order.countDocuments({ 
                createdAt: { $gte: startOfToday } 
            }),
            Order.countDocuments({ 
                createdAt: { $gte: startOfMonth } 
            }),
            Order.countDocuments({ 
                orderStatus: { $in: ["Processing"] } 
            }),
            Order.countDocuments({ 
                orderStatus: { $in: ["Shipped"] } 
            }),
            Order.countDocuments({ 
                orderStatus: { $in: ["Out for delivery"] } 
            }),
            Order.countDocuments({ 
                orderStatus: { $in: ["Delivered"] } 
            }),
            Order.countDocuments({ 
                orderStatus: { $in: ["Cancelled"] } 
            })
        ])

        return res.status(200).json({
            success:true,
            message:"Order statistics fetched successfully",
            stats:{
                totalOrders,
                todayOrders,
                monthlyOrders,
                processingOrders,
                shippedOrders,
                outForDelivery,
                deliveredOrders,
                cancelOrders
            }
        })
    }
    catch (error) {
        console.error("Internal server error", error)
        return res.status(500).json({
            success:false,
            message:"Error occurred while fetching all order statistics",
            error:error.message
        })
    }
}


// ***************************************
//  Get all users stat controllers
// ***************************************

exports.getUsersStats = async (req,res) => {
    try{
        const startOfToday = new Date()
        startOfToday.setHours(0,0,0,0)

        const startOfMonth = new Date()
        startOfMonth.setDate(1)
        startOfMonth.setHours(0,0,0,0)

        const baseFilter = { accountType: "Customer" }

        const [totalUsers, todayRegistration, monthlyRegistration, activeUser, closedUser, suspendedUser ] = await Promise.all([
            User.countDocuments(baseFilter),
            User.countDocuments({
                ...baseFilter,
                createdAt: { $gte: startOfToday }
            }),
            User.countDocuments({
                ...baseFilter,
                createdAt: { $gte: startOfMonth } 
            }),
            User.countDocuments({
                ...baseFilter,
                status:"Active"
            }),
            User.countDocuments({
                ...baseFilter,
                status:"Closed"
            }),
            User.countDocuments({
                ...baseFilter,
                status:"Suspended"
            })
        ])

        return res.status(200).json({
            success:true,
            message:"User statistics fetched successfully",
            stats:{
                totalUsers,
                todayRegistration,
                monthlyRegistration,
                activeUser,
                closedUser,
                suspendedUser
            }
        })
    }
    catch (error) {
        console.error("Internal server error", error)
        return res.status(500).json({
            success:false,
            message:"Error occurred while fetching all user statistics",
            error:error.message
        })
    }
}


// ***************************************
//  Revenue stat controllers
// ***************************************

exports.getRevenueStats = async (req,res) => {
    try{
        const startOfToday = new Date()
        startOfToday.setHours(0,0,0,0)

        const startOfMonth = new Date()
        startOfMonth.setDate(1)
        startOfMonth.setHours(0,0,0,0)

        const paidMatch = { paymentStatus: "Completed"}

        const [totalRevenue, todayRevenue, monthlyRevenue ] = await Promise.all([
            Order.aggregate([
                {
                    $match:paidMatch
                },
                {
                    $group:{
                        _id:null, 
                        total:{ 
                            $sum: "$totalAmount"
                        }
                    }
                }
            ]),
            Order.aggregate([
                {
                    $match:{
                        ...paidMatch,
                        createdAt: { $gte: startOfToday }
                    }
                },
                {
                    $group:{
                        _id:null,
                        total:{
                            $sum: "$totalAmount"
                        }
                    }
                }
            ]),
            Order.aggregate([
                {
                    $match:{
                        ...paidMatch,
                        createdAt: { $gte: startOfMonth }
                    }
                },
                {
                    $group:{
                        _id:null,
                        total:{
                            $sum: "$totalAmount"
                        }
                    }
                }
            ]),
        ])

        const totalRevenueData = totalRevenue[0]?.total || 0
        const todayRevenueData = todayRevenue[0]?.total || 0
        const monthlyRevenueData = monthlyRevenue[0]?.total || 0
        return res.status(200).json({
            success:true,
            message:"Revenue statistics fetched successfully",
            stats:{
                totalRevenueData,
                todayRevenueData,
                monthlyRevenueData
            }
        })
    }
    catch (error) {
        console.error("Internal server error", error)
        return res.status(500).json({
            success:false,
            message:"Error occurred while fetching revenue statistics",
            error:error.message
        })
    }
}


// ***************************************
//  Get recent order stat controllers
// ***************************************

exports.recentOrders = async (req,res) => {
    try{
        const recentOrders = await Order.find({})
        .populate("user", "firstName lastName email")
        .sort({ createdAt:-1 })
        .limit(5)

        return res.status(200).json({
            success:true,
            latestOrders:recentOrders
        })
    }
    catch (error) {
        console.error("Internal server error", error)
        return res.status(500).json({
            success:false,
            message:"Error occurred while fetching recent order statistics",
            error:error.message
        })
    }
}



// ***************************************
//  Get low stock product stat controllers
// ***************************************

exports.getLowStockProducts = async (req,res) => {
    try{
        const threshold = Number(req.query.threshold) || 5
        
        const lowStockProducts = await Product.find({
            stock: {
                $lte:threshold
            },
            isDeleted:false
        })
        .select("name stock price category")
        .sort({ stock: 1 })
        .limit(5)

        return res.status(200).json({
            success:true,
            lowStockProduct:lowStockProducts
        })
    }
    catch (error) {
        console.error("Internal server error", error)
        return res.status(500).json({
            success:false,
            message:"Error occurred while fetching low stock product statistics",
            error:error.message
        })
    }
}