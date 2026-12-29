const express = require("express")
const router = express.Router()


//import statement for Authentication
const { sendOTP, signUp, logIn, logOut, updatePassword } = require("../../controllers/common/Auth")

//import statement for resetpassword
const { resetPasswordToken, resetPassword } = require("../../controllers/common/resetPassword")

//import middleware
const { auth } = require("../../middlewares/authMiddleware")

//import statement for signUp and Login with google
const { googleLogin, googleCallback, googleLogout } = require("../../controllers/common/Auth")



// ********************************************************************************************************
//                                       Authentication routes
// ********************************************************************************************************


router.post("/sendotp", sendOTP)
router.post("/signUp", signUp)
router.post("/logIn", logIn)
router.post("/logout", logOut)
router.post("/update-password", auth, updatePassword)



//--------------------- User Authentication with Google Routes ----------------------
router.get("/google", googleLogin)
router.get("/google/callback", googleCallback)





//--------------------- Reset Password Routes --------------------------------------
router.post("/reset-password-token", resetPasswordToken)
router.post("/reset-password", resetPassword)





module.exports = router