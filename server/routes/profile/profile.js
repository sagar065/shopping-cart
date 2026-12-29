const express = require("express")
const router = express.Router()


//import statement for profile services
const { updateProfile, getUserProfile, closeAccount, updateDisplayPicture } = require("../../controllers/common/profile")



//import middleware
const { auth } = require("../../middlewares/authMiddleware")



// ********************************************************************************************************
//                                       Profile routes
// ********************************************************************************************************  
router.patch("/update-profile", auth, updateProfile)
router.get("/profile-details", auth, getUserProfile)
router.patch("/close-account", auth, closeAccount)
router.patch("/update-display-picture", auth, updateDisplayPicture) 



module.exports = router