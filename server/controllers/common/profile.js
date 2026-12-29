const Profile = require("../../models/Profile");
const User = require("../../models/User")
const { uploadImageToCloudinary } = require("../../utils/uploadImageToCloudinary")
const mailSender = require("../../utils/mailSender")
const accountClosureEmail = require("../../mail/templates/accountClosureEmailTemplate")



// *********************************
// Update profile controller
// *********************************

exports.updateProfile = async (req,res) => {
    try{
        const { 
            firstName="", 
            lastName="", 
            gender="", 
            dateOfBirth="", 
            about="", 
        } = req.body;
        
        const userId = req.user.id

        const user = await User.findById(userId)
        if(!user) {
            return res.status(404).json({
                success:false,
                message:"User not found"
            })
        }
        
        const profileId = user.additionalDetails

        await Profile.findByIdAndUpdate(
            profileId,
            {
                gender:gender,
                dateOfBirth:dateOfBirth,
                about:about,
            },
            { new: true}
        )

        await User.findByIdAndUpdate(
            userId,
            {
                firstName:firstName,
                lastName:lastName
            },
            { new: true }
        )

        const updatedUserDetails = await User.findById(userId)
            .populate("additionalDetails")
            .exec()

        return res.status(200).json({
            success:true,
            message:"Profile updated successfully",
            data:updatedUserDetails
        })

    }
    catch (error) {
        console.error("Internal server error", error)
        return res.status(500).json({
            success: false,
            message: "Error updating profile",
            error: error.message
        })
    }
}


// *********************************
// Get user profile controller
// *********************************

exports.getUserProfile = async (req,res) => {
    try{

        const userId = req.user.id
        const userDetails = await User.findById(userId).populate("additionalDetails").select("-password").exec()

        if(!userDetails) {
            return res.status(404).json({
                success:false,
                message:"User details not found"
            })
        }

        return res.status(200).json({
            success:true,
            message:"User profile fetched successfully",
            data:userDetails
        })
    }
    catch (error) {
        console.error("Internal server error", error)
        return res.status(500).json({
            success: false,
            message: "Error while fetching user profile",
            error: error.message
        })
    }
}


// *********************************
// Delete account controller
// *********************************

exports.closeAccount = async (req,res) => {
    try{
        const { closureReason } = req.body
        const userId = req.user.id

        const userExist = await User.findById(userId)
        if(!userExist) {
            return res.status(404).json({
                success:false,
                message:"User not found"
            })
        }

        
        if(userExist.status === "Closed") {
            return res.status(400).json({
                success:false,
                message:"User account is already Closed and cannot be closed"
            })
        }
        
        
        if(userExist.status === "Suspended") {
            return res.status(400).json({
                success:false,
                message:"User account is suspended and cannot be closed"
            })
        }

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            {
                status: "Closed",
                closedAt: Date.now(),
                closureReason
            },
            { new:true }
        )

        res.clearCookie("token", {
            httpOnly: true,
            secure:true,
            sameSite:"strict"
        })

        //send verification email
        const emailbody = accountClosureEmail(
            updatedUser.firstName,
            updatedUser.lastName,
        )
        try{
            await mailSender(updatedUser.email, "Account closure Notice", emailbody)
        }
        catch (emailError) {
            console.error("Sending Email fail while closing account:", emailError.message);
        }
        
        return res.status(200).json({
            success:true,
            message:"User account closed successfully",
            data:updatedUser
        })
    }
    catch (error) {
        console.error("Internal server error", error)
        return res.status(500).json({
            success: false,
            message: "Error while closing user account",
            error: error.message
        })
    }
}


// *********************************
// Update display picture controller
// *********************************

exports.updateDisplayPicture = async (req,res) => {
    try{
        const userId = req.user.id
        const displayPicture  = req.files?.displayPicture

        if(!displayPicture) {
            return res.status(400).json({
                success:false,
                message:"Display picture is required"
            })
        }
        
        const image = await uploadImageToCloudinary(
            displayPicture,
            process.env.FOLDER_NAME,
            1000,
            1000
        )

        const updatedProfile = await User.findByIdAndUpdate(
            userId,
            { image:image.secure_url },
            { new: true}
        )

        return res.status(200).json({
            success:true,
            message:"Display picture updated successfully",
            data:updatedProfile
        })
    }
    catch (error) {
        console.error("Internal server error", error)
        return res.status(500).json({
            success: false,
            message: "Error while updating display picture",
            error: error.message
        })
    }
}

