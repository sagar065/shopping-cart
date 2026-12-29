const User = require("../../models/User")
const bcrypt = require("bcrypt")
const Profile = require("../../models/Profile")
require("dotenv").config();



exports.createDefaultAdmin = async (req, res) => {
    try{
        const adminExist = await User.findOne({ accountType: "Admin" })

        if(!adminExist) {
            const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD,10)
            
            const profileDetails = await Profile.create({
                    gender: null,
                    dateOfBirth: null,
                    about: null,
            })
            
            const admin = await User.create({
                firstName: process.env.ADMIN_FIRST_NAME,
                lastName: process.env.ADMIN_LAST_NAME,
                email: process.env.ADMIN_EMAIL,
                password: hashedPassword,
                accountType:"Admin",
                image: `https://api.dicebear.com/5.x/initials/svg?seed=${process.env.ADMIN_FIRST_NAME} ${process.env.ADMIN_LAST_NAME}`,
                additionalDetails:profileDetails._id,
                isVerified:true,

            })
        }
    }
    catch (error) {
        console.error("Error creating admin", error)
    }
}

