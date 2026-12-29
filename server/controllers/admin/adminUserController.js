const User = require("../../models/User")
const Order = require("../../models/Order")
const mailSender = require("../../utils/mailSender")
const mongoose = require("mongoose")
const { isSuspendedEmail, isActivationEmail } = require("../../mail/templates/accountStatusTemplate")



// ************************************
// Get all users controller
// ************************************

exports.getAllUsers = async (req,res) => {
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

        const validStatuses = ["Active", "Closed", "Suspended"]
        let filter = {}
        
        if(req.query.status && req.query.status !== "All") {
            if(!validStatuses.includes(req.query.status)) {
                return res.status(400).json({
                    success:false,
                    message:`Invalid status value. Valid values are: ${validStatuses.join(", ")}`
                })
            }
            filter.status = req.query.status
        }
        
        const [ users, totalUsers ] = await Promise.all([
            User.find(filter)
                .select("firstName lastName email image status createdAt accountType")
                .populate("additionalDetails")
                .sort({ createdAt:-1 })
                .skip(skip)
                .limit(limit),
            User.countDocuments(filter)
        ])

        const totalPages = Math.ceil(totalUsers / limit) 
        
        return res.status(200).json({
            success:true,
            message:"Users fetched successfully",
            pagination:{
                totalUsers,
                totalPages,
                currentPage:page,
                limit,
            },
            data:users
        })
    }
    catch (error) {
        console.error("Internal server error", error)
        return res.status(500).json({
            success:false,
            message:"Error occurred while fetching all user details",
            error:error.message
        })
    }
}



// ************************************
// Get user by id and orders controller
// ************************************

exports.getUserById = async (req,res) => {
    try{
        const { userId } = req.params

        if(!mongoose.Types.ObjectId.isValid(userId)) {
                return res.status(400).json({
                    success:false,
                    message:"Invalid User ID"
                })
        }
        
        const user = await User.findById(userId)
        .select("-password -token -resetPasswordExpiry")
        .populate("additionalDetails")


        if(!user) {
            return res.status(404).json({
                success:false,
                message:"User not found"
            })
        }

        const orderDetails = await Order.find({ user:userId }).sort({ createdAt: -1 }).limit(10)

        return res.status(200).json({
            success:true,
            message:"User details and orders fetched successfully",
            data:{
                user,
                orderDetails
            }
        })
    }
    catch (error) {
        console.error("Internal server error", error)
        return res.status(500).json({
            success:false,
            message:"Error occurred while fetching user details and orders",
            error:error.message
        })
    }
}


// ************************************
// Toggle block/suspend controller
// ************************************

exports.toggleSuspendUser = async (req,res) => {
    try{
        const { userId } = req.params
        
        if(!mongoose.Types.ObjectId.isValid(userId)) {
                return res.status(400).json({
                    success:false,
                    message:"Invalid User ID"
                })
        }

        const user = await User.findById(userId)
        if(!user) {
            return res.status(404).json({
                success:false,
                message:"User not found"
            })
        }

        if(user.status === "Closed") {
            return res.status(400).json({
                success:false,
                message:"Closed account status cannot be modified."
            })
        }

        if(user.status === "Active") {
            user.status = "Suspended"

            const emailbody = isSuspendedEmail(
                user.firstName,
                user.lastName,
            )
            try{
                await mailSender(user.email, "Account Suspended Notice", emailbody)
            }
            catch(error){
                console.log("Error in sending email", error)
            } 
        }
        
        
        else if(user.status === "Suspended") {
            user.status = "Active"

            const emailbody = isActivationEmail(
                user.firstName,
                user.lastName,
            )
            try{
                await mailSender(user.email, "Account Reactivated Notice", emailbody)
            }
            catch(error){
                console.log("Error in sending email", error)
            } 
        }

        await user.save()
        
        return res.status(200).json({
            success:true,
            message:`User status updated to ${user.status} and email notification sent` ,
            data:{
                userId: user._id,
                status: user.status
            }
        })
    }
    catch (error) {
        console.error("Internal server error", error)
        return res.status(500).json({
            success:false,
            message:"Error occurred while updating user status ",
            error:error.message
        })
    }
}

