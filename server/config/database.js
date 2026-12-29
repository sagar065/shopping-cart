const mongoose = require("mongoose")
require("dotenv").config()

const dbConnect = () => {
    mongoose.connect(process.env.MONGODB_URL)
    .then(() => {
        console.log("Database connection success")
    })
    .catch((error) => {
        console.log(`DB Connection Failed`);
	    console.log(error);
		process.exit(1);
    })
}

module.exports = dbConnect;