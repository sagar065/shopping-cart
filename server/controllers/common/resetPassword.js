const User = require("../../models/User")
const crypto = require("crypto")
const bcrypt = require("bcrypt");
const mailSender = require("../../utils/mailSender");
const passwordReset = require("../../mail/templates/passwordResetTemplate")
const passwordUpdate = require("../../mail/templates/passwordUpdateTemplate")
const clientUrl = require("../../utils/clientUrl")


//controller for generate resetPasswordToken
exports.resetPasswordToken = async ( req,res ) => {
    try{
        const { email }  = req.body;
        const user = await User.findOne({ email })

        if(!user) {
            return res.status(401).json({
                success:false,
                message:`This Email: ${email} is not Registered With Us. Enter a Valid Email.`
            })
        }

        //Generate token
        const token = crypto.randomBytes(32).toString('hex')

        
        //hashed token
        const hashedToken = crypto
        .createHash('sha256')
        .update(token)
        .digest('hex')

        
        //Update user with token and expiry time
        const updatedDetails = await User.findOneAndUpdate(
            { email },
            { 
                token: hashedToken,
                resetPasswordExpiry: Date.now() + 15 * 60 * 1000
            },
            { new: true }
        )

        const url = `${clientUrl}/reset-password/${token}`;
       
        //send Email
        const emailBody = passwordReset(
            user.firstName,
            user.lastName,
            url
        )
        await mailSender(user.email, "Password Reset Link", emailBody)

        res.json({
            success: true,
            message: "Email Sent Successfully, Please Check Your Email to Continue Further",
        });

    }
    catch (error) {
        return res.status(500).json({
            error: error.message,
            success: false,
            message: `Some Error in Sending the Reset Message`,
        });
    }
}


//controller for resetPassword
exports.resetPassword = async ( req,res ) => {
    try{
        const { token, password, confirmPassword } = req.body;

        const hashedToken = crypto
        .createHash('sha256')
        .update(token)
        .digest('hex')
        
        const userDetails = await User.findOne({
            token: hashedToken,
            resetPasswordExpiry: { $gt: Date.now() } 

        })
        
        if(!userDetails) {
            return res.json({
                success:false,
                message:"Token is Invalid or Expired, Please Regenerate Your Token"
            })
        }

        if(password !== confirmPassword) {
            return res.json({
                success:false,
                message:"Password and Confirm Password Does not Match"
            })
        }

        const hashedPassword = await bcrypt.hash(password,10)
        
        await User.findOneAndUpdate(
            { token:hashedToken },
            { 
                password:hashedPassword,
                token: null,
                resetPasswordExpiry: null 
            },
            { new: true }
        )

        //send notofication email
        const emailBody = passwordUpdate(
            userDetails.firstName,
            userDetails.lastName,
        )
        try{
            await mailSender(userDetails.email, "Password Reset Successful", emailBody)
        }
        catch (emailError) {
            console.error("Sending Email fail while reset password:", emailError.message);
        }
        
        return res.status(200).json({
            success: true,
            message: `Password Reset Successful`,
        });

    }
    catch (error) {
        return res.status(500).json({
            error: error.message,
            success: false,
            message: `Some Error in Updating the Password`,
        });
    }
}

