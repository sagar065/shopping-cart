const clientUrl = (
        process.env.CLIENT_URL || "https://shooping-cart-cjsb.vercel.app"
    ).trim().replace(/\/+$/, "")

module.exports = clientUrl    
