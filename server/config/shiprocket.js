require("dotenv").config()


const shiprocketConfig = {
    baseUrl:"https://apiv2.shiprocket.in/v1/external",
    email:process.env.SHIPROCKET_API_EMAIL,
    password:process.env.SHIPROCKET_API_PASSWORD
}

module.exports = shiprocketConfig