const express = require("express")
require("dotenv").config()
const http = require("http")
const { Server } = require("socket.io")
const dbConnect = require("./config/database")
const session = require("express-session")
const passport = require("passport")
const cookieParser = require("cookie-parser");
const MongoStore = require("connect-mongo").default;
const { createDefaultAdmin } = require("./controllers/admin/adminAuth")
const { cloudinaryConnect } = require("./config/cloudinary")
const fileUpload = require("express-fileupload");
const cors = require("cors");
const clientUrl = require("./utils/clientUrl")



// ******************************************
// User route import
// ******************************************
const userRoutes = require("./routes/Authentication/user");
const profileRoutes = require("./routes/profile/profile")
const productRoutes = require("./routes/product/product")
const orderTrackingRoutes = require("./routes/status/orderStatusAndTracking")




// ****************************************************************
// customer routes import
// ****************************************************************
const cartRoutes = require("./routes/customer/cart")
const wishListRoutes = require("./routes/customer/wishlist")
const orderRoutes = require("./routes/customer/order")
const addressRoutes = require("./routes/customer/address")
const ratingRoutes = require("./routes/customer/ratingAndReview")



// ****************************************************************
// Admin routes import
// ****************************************************************
const adminProductRoutes = require("./routes/admin/adminProduct")
const adminOrderRoutes = require("./routes/admin/adminOrder")
const adminUserRoutes = require("./routes/admin/adminUser")
const adminStatsRoutes = require("./routes/admin/adminStat")


// ****************************************************************
// Webhook route import
// ****************************************************************
const webhookRoute = require("./routes/webhook/webhook")



const port = process.env.PORT || 4000 

// database connection
dbConnect();


const app = express();

const server = http.createServer(app)
const io = new Server(server, {
    cors: {
        origin: clientUrl,
        methods: ["GET", "POST"],
        credentials: true,
    },
});

app.set("io", io)

io.on("connection", (socket) => {
    console.log("Socket client connected:", socket.id)
});

app.use(express.json());
app.use(cookieParser());

app.use(
    cors({
        origin: clientUrl,
        credentials: true,
    })
);

//Admin creation function call
createDefaultAdmin();

app.set("trust proxy", 1)

//session middleware
app.use(session({
    secret:process.env.SESSION_SECRET,
    resave:false,
    saveUninitialized:false,
    store:MongoStore.create({
        mongoUrl:process.env.MONGODB_URL,
        collectionName:"sessions",
        ttl: 7 * 24 * 60 * 60
    }),
    cookie:{ 
        secure: process.env.NODE_ENV === "production",
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly:true,
        sameSite:"none"
     }
}))


//passport middleware
app.use(passport.initialize());
app.use(passport.session());



//cloudinary connection
app.use(
    fileUpload({
        useTempFiles: true,
        tempFileDir: "/tmp/",
    })
);

cloudinaryConnect();


// User Routes
app.use("/api/v1/auth", userRoutes);
app.use("/api/v1/profile", profileRoutes);
app.use("/api/v1/products", productRoutes)
app.use("/api/v1/shipment", orderTrackingRoutes)



// Customer Routes
app.use("/api/v1/cart", cartRoutes);
app.use("/api/v1/wishList", wishListRoutes)
app.use("/api/v1/order", orderRoutes);
app.use("/api/v1/address", addressRoutes);
app.use("/api/v1/rating-review", ratingRoutes);


// Admin Routes
app.use("/api/v1/product", adminProductRoutes)
app.use("/api/v1/manageOrders", adminOrderRoutes)
app.use("/api/v1/adminUser", adminUserRoutes)
app.use("/api/v1/adminStat", adminStatsRoutes)


//Webhook Route
app.use("/api/v1/track", webhookRoute)


app.get("/", (req, res) => {
    return res.json({
        success: true,
        message: "Your server is up and running ...",
    });
});


server.listen(port, () => {
    console.log(`App is running at, ${port}`)
})