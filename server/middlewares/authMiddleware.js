const jwt = require("jsonwebtoken");
const User = require("../models/User");
require("dotenv").config()


exports.auth = async (req, res, next) => {
    try {
    
        const token =
            req.header("Authorization")?.replace("Bearer ", "").trim() ||
            req.cookies?.token ||
            req.body?.token;
            
        if (!token) {
            return res.status(401).json({ success: false, message: `Token Missing` });
        }

        try {
        
            const decode = jwt.verify(token, process.env.JWT_SECRET);
        
            req.user = decode;

            const user = await User.findById(req.user.id)
            if(!user) {
                return res.status(404).json({
                    success:false,
                    message:"User not found"
                })
            }

            if(user.status === "Closed") {
                return res.status(403).json({
                    success:false,
                    message:"Your account is closed. Please log in to reactivate."
                })
            }

            if(user.status === "Suspended") {
                return res.status(403).json({
                    success:false,
                    message:"Your account has been suspended by the admin. Please contact support."
                })
            }
            
            req.user = user
            next();
        
        } catch (error) {
           
            return res
                .status(401)
                .json({ success: false, message: "token is invalid" });
        }

    } catch (error) {
        console.log("JWT verify error:", error.message)
        return res.status(401).json({
            success: false,
            message: `Something Went Wrong While Validating the Token`,
        });
    }
};


//Customer middleware
exports.isCustomer = async (req, res, next) => {
   try {
        const { email } = req.user;
        const userDetails = await User.findOne({ email });

        if(!userDetails) {
            return res.status(404).json({
                success:false,
                message:"User not found"
            })
        }
   
        if (userDetails.accountType !== "Customer") {
            return res.status(401).json({
                success: false,
                message: "This is a Protected Route for Customer",
            });
        }
        next();
    } catch (error) {
        return res
            .status(500)
            .json({ success: false, message: `User Role Can't be Verified` });
    }
}



//Admin middleware
exports.isAdmin = async (req, res, next) => {
   try {
        const { email } = req.user;
        const userDetails = await User.findOne({ email });

        if(!userDetails) {
            return res.status(404).json({
                success:false,
                message:"User not found"
            })
        }
   
        if (userDetails.accountType !== "Admin") {
            return res.status(401).json({
                success: false,
                message: "This is a Protected Route for Admin",
            });
        }
        next();
    } catch (error) {
        return res
            .status(500)
            .json({ success: false, message: `User Role Can't be Verified` });
    }
}



//Optioanl auth middleware
exports.optionalAuth = async (req, res, next) => {
   try {

        const authHeader = req.header("Authorization") || req.headers?.authorization
        
        const token =
            ( authHeader ? authHeader.replace("Bearer ", "").trim() : null ) ||
            req.cookies?.token ||
            req.body?.token;
            
            if(!token) {
                req.user = null;
                return next()
            }

            const decode = jwt.verify(token, process.env.JWT_SECRET)
            req.user = decode;
            return next();
    } 
    catch (error) {
        return res.status(401).json({
            success:false,
            message:"Invalid or expired token"
        })
    }
}



//Shiprocket middleware
exports.verifyShipRocketWebhook = async (req, res, next) => {
   try {

        const shiprocketToken = req.headers['x-api-key'];
        
        if(shiprocketToken && shiprocketToken === process.env.SHIPROCKET_WEBHOOK_SECRET) {
            return next()
        }else {
            return res.status(401).json({
                success:false,
                message:"Unauthorized: Invalid Webhook Token"
            })
        }
        
    } 
    catch (error) {
        return res.status(500).json({
            success:false,
            message:"Internal server error in webhook verification",
            error:error.message
        })
    }
}