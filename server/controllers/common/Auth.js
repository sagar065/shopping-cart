require("dotenv").config()
const bcrypt = require("bcrypt")
const User = require("../../models/User")
const OTP = require("../../models/Otp")
const Profile = require("../../models/Profile")
const Product = require("../../models/Product")
const jwt = require("jsonwebtoken")
const passport = require("passport")
const GoogleStrategy = require("passport-google-oauth20").Strategy
const otpGenerator = require("otp-generator")
const mailSender = require("../../utils/mailSender")
const welcomeTemplate = require("../../mail/templates/emailTemplate")
const passwordUpdate = require("../../mail/templates/passwordUpdateTemplate")
const clientUrl = require("../../utils/clientUrl")




// ****************************************
// Send otp controller
// ****************************************

exports.sendOTP = async (req,res) => {
    try{
        const { email }  = req.body;
        const existingUser = await User.findOne({ email })
        if(existingUser) {
            return res.status(400).json({
                success:false,
                message:"User already registered"
            })
        }

        let otp;
        let isUnique = false;
    
        while (!isUnique) {
            otp = otpGenerator.generate(6, {
            upperCaseAlphabets: false,
            lowerCaseAlphabets: false,
            specialChars: false,
            });
            
            const existingOTP = await OTP.findOne({ otp });
            if (!existingOTP) {
                isUnique = true;
            }
        }
        
        await OTP.create({ email, otp });
            
            return res.status(200).json({
              success: true,
              message: "OTP sent successfully",
            });
    }    
    catch (error) {
        console.error("Send OTP Error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to send OTP",
        });
    }
}


// ****************************************
// SignUp controller
// ****************************************

exports.signUp = async (req,res) => {
    try{
        const {  
            firstName,
            lastName,
            email,
            password,
            confirmPassword,
            otp
        } = req.body;

        if (!firstName || !lastName || !email || !password || !confirmPassword || !otp) {
            return res.status(403).json({
                success: false,
                message: "All Fields are required",
            })
        }

        if (password !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "Password and Confirm Password do not match. Please try again.",
            })
        }

        const existingUser = await User.findOne({ email })
        if(existingUser) {
            return res.status(400).json({
                success:false,
                message:"User already registered"
            })
        }

        const recentOtp = await OTP.find({ email }).sort({ createdAt: -1 }).limit(1)
        if (recentOtp.length === 0 || otp !== recentOtp[0].otp) {
            return res.status(400).json({
                success: false,
                message: "Invalid OTP or OTP has expired please Request a new Otp",
            })
        }

        const hashedPassword = await bcrypt.hash(password,10)

        const profileDetails = await Profile.create({
            gender: null,
            dateOfBirth: null,
            about: null,
        })

        //create user
        const user = await User.create({
            firstName:firstName,
            lastName:lastName,
            email:email,
            password: hashedPassword,
            additionalDetails: profileDetails._id,
            image: `https://api.dicebear.com/5.x/initials/svg?seed=${firstName} ${lastName}`,
            isVerified:true 
        })

        await OTP.deleteOne({ _id:recentOtp[0]._id })

        //Send Notification Email
        try {
            const emailBody = welcomeTemplate(
            user.firstName,
            user.lastName,
            );
            await mailSender(user.email, "Account Created successfully", emailBody);
        } 
        catch (emailError) {
            console.error("Sending Email fail while user is registering:", emailError.message);
        }

        return res.status(200).json({
            success: true,
            user,
            message: "User registered successfully",
        })
    }
    catch (error) {
       console.error(error)
        return res.status(500).json({
            success: false,
            message: "User cannot be registered. Please try again.",
        })
    }   
}


// ****************************************
// Sign up and logIn with Google controller
// ****************************************


    // Google Strategy configuration
    passport.use(new GoogleStrategy({
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.CALLBACK_URL,
        scope: ['profile', 'email']
    },
        async (accessToken, refreshToken, profile, done) => {
            try {
                
                const email = profile.emails[0].value
                
                let user = await User.findOne({ email: email })

                if(user){
                    if(user.status === "Suspended") {
                        return done(new Error("Your account has been suspended by the admin. Please contact support."), false )
                    }

                    if (!user.googleId) {
                            user.googleId = profile.id;
                    }        
                
                    let wasReactivated = false
                    if (user.status === "Closed") {
                        user.status = "Active"
                        wasReactivated = true
                    }

                    await user.save();
                    user.wasReactivated = wasReactivated
                    return done(null,user)
                   
                }

                const nameParts = profile.displayName.split(" ")
                const firstName = nameParts[0] || "Google"
                const lastName = nameParts.slice(1).join(" ")

                const profileDetails = await Profile.create({
                    gender: null,
                    dateOfBirth: null,
                    about: null,
                })
                
                user = await User.create({
                    googleId: profile.id,
                    firstName:firstName,
                    lastName:lastName,
                    email:profile.emails[0].value,
                    image:profile.photos && profile.photos[0] ? profile.photos[0].value : "",
                    additionalDetails:profileDetails._id,
                    isVerified:true,
                    wishlist: [],
                    cart: []
                })
                
                return done(null, user);
            } catch (error) {
                return done(error, null);
            }
        }
    ));

    passport.serializeUser((user, done) => done(null, user));
    passport.deserializeUser((user, done) => done(null, user));


    //controller
    
    exports.googleLogin = (req, res, next) => {
        const cartData = JSON.stringify({ cart: req.session.cart || [] });
        const encodedCartData = Buffer.from(cartData).toString('base64');
        
        passport.authenticate('google', { 
            scope: ['profile', 'email'],
            state: encodedCartData
        })(req, res, next);
    };

    exports.googleCallback = (req, res, next) => {
        passport.authenticate('google', async (err, user, info) => {

            if (err) { 
                const message = encodeURIComponent(
                    err.message || "Google login failed. Please contact support."
                )
                return res.redirect(`${clientUrl}/login?error=${message}`)
            }
            if (!user) { 
                return res.redirect('${clientUrl}/login')
            }
            
            req.logIn(user, async (err) => {
                if (err) { 
                    const message = encodeURIComponent(err.message || "Google login failed.") 
                    return res.redirect(`${clientUrl}/login?error=${message}`)
                }

                try{
                    // Merging cart item in DB
                    let guestCart = [];

                    if (req.session && req.session.cart && req.session.cart.length > 0) {
                        guestCart = req.session.cart;
                    } else if (req.query.state) {
                        try {   
                            const decodedState = Buffer.from(req.query.state, 'base64').toString('utf-8');
                            const parsedData = JSON.parse(decodedState);
                            if (parsedData && parsedData.cart) {
                                guestCart = parsedData.cart;
                            }
                        } catch (e) {
                            console.log("State Parse Error:", e.message);
                        }
                    }

                    if (guestCart && guestCart.length > 0) {
                        if (!user.cart) {
                            user.cart = [];
                        }

                        for (const sessionItem of guestCart) {
                            const sessionProdId = String(sessionItem.productId?._id || sessionItem.productId);

                            const product = await Product.findById(sessionProdId);
                            if (!product) continue;

                            const availableStock = product.stock || 0;

                            const existingItem = user.cart.find((dbItem) => {
                                const dbProdId = String(dbItem.productId?._id || dbItem.productId);
                                return dbProdId === sessionProdId;
                            });

                            if (existingItem) {
                                let newQuantity = existingItem.quantity + (Number(sessionItem.quantity) || 1);
                                existingItem.quantity = Math.min(newQuantity, availableStock);
                            } else {
                                let initialQuantity = Number(sessionItem.quantity) || 1;
                                user.cart.push({
                                    productId: sessionProdId,
                                    quantity: Math.min(initialQuantity, availableStock)
                                });
                            }
                        }

                        await user.save();

                        if (req.session) {
                            req.session.cart = [];
                        }
                    }
                    
                    const token = jwt.sign(
                        { id: user._id, email: user.email, firstName: user.firstName, lastName: user.lastName, name: user.name, image: user.image, accountType: user.accountType},
                        process.env.JWT_SECRET,
                        { expiresIn: "24h" }
                    )

                    const wasReactivatedParam = user.wasReactivated ? "&reactivated=true" : ""
                    return res.redirect(`${clientUrl}/?token=${token}${wasReactivatedParam}`);
                }
                catch (error) {
                    return next(error)
                }     
            });
        })
        (req, res, next);
    };


    

// ****************************************
// Login controller
// ****************************************    

exports.logIn = async (req,res) => {
    try{
        const { email, password } = req.body

        if(!email || !password) {
            return res.status(400).json({
                success:false,
                message:"Please fill up all the required fields"
            })
        }
        
        const user = await User.findOne({ email }).populate("additionalDetails")

        if(!user) {
            return res.status(404).json({
                success:false,
                message:"User is not registered. Please sign up to continue."
            })
        }

        if (!user.password && user.googleId) {
            return res.status(400).json({
                success:false,
                message:"Account is created by google so please use Login with google"
            })
        }

       
        if (await bcrypt.compare(password, user.password)) {

            if(user.status === "Suspended") {
                return res.status(403).json({
                    success:false,
                    message:"Your account has been suspended by the admin. Please contact support."
                })
            }
            
            let wasReactivated = false
            if (user.status === "Closed") {
               user.status = "Active"
               wasReactivated = true
               await user.save();
            }
            
                const token = jwt.sign(
                    { email: user.email, id: user._id, accountType: user.accountType },
                    process.env.JWT_SECRET,
                    { expiresIn: "24h" }
                )
             
                //Mergeing cart item in DB
                if (req.session && req.session.cart && req.session.cart.length > 0) {
                    if (!user.cart) {
                        user.cart = [];
                    }

                    for (const sessionItem of req.session.cart) {
                        const sessionProdId = String(sessionItem.productId?._id || sessionItem.productId);

                        const product = await Product.findById(sessionProdId);
                        if (!product) continue;

                        const availableStock = product.stock || 0

                        const existingItem = user.cart.find((dbItem) => {
                            const dbProdId = String(dbItem.productId?._id || dbItem.productId);
                            return dbProdId === sessionProdId;
                        });

                        if (existingItem) {
                            let newQuantity = existingItem.quantity + (Number(sessionItem.quantity) || 1);
                            existingItem.quantity = Math.min(newQuantity, availableStock);
                        } else {
                            let initialQuantity = Number(sessionItem.quantity) || 1;
                            user.cart.push({
                                productId: sessionProdId,
                                quantity: Math.min(initialQuantity, availableStock)
                            });
                        }
                    }

                    await user.save();
                    req.session.cart = [];
                }
        
                    user.token = token
                    user.password = undefined
        
                    const options = {
                        expires: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
                        httpOnly: true,
                    }
              
              
                    res.cookie("token", token, options).status(200).json({
                        success: true,
                        token,
                        accountType: user.accountType,
                        reactivated: wasReactivated,
                        user,
                        message: "Login Successful",
                    })
                      
        } 
        else {
              return res.status(400).json({
                success: false,
                message: "Password is incorrect",
              })
        }
    }
    catch (error) {
        console.error(error)
        return res.status(500).json({
            success: false,
            message: "Login Failure. Please try again.",
        })
    }
}    




// ****************************************
// LogOut Controller
// ****************************************   

exports.logOut = async (req,res) => {
    try{
        res.clearCookie("token", {
            httpOnly:true,
            secure:true,
            sameSite:"strict"
        })

        return res.status(200).json({
            success:true,
            message:"Logout successful"
        })
    }
    catch (error) {
        return res.status(500).json({
            success:false,
            message:"Server error"
        })
    }
}


// ****************************************
// Change Password Controller
// ****************************************   

exports.updatePassword = async (req,res) => {
    try{
        
        const { oldPassword, newPassword, confirmNewPassword } = req.body;
        const user = await User.findById(req.user.id);

        const isPasswordMatch = await bcrypt.compare( oldPassword, user.password )

        if(!isPasswordMatch) {
            return res.status(400).json({
                success:false,
                message:"Old password is incorrect"
            })
        }

        if(newPassword != confirmNewPassword) {
            return res.status(400).json({
                success:false,
                message:"New password and confirm password do not match"
            })
        }

        const encryptedPassword = await bcrypt.hash(newPassword,10)

        await User.findByIdAndUpdate (
            req.user.id,
            { password: encryptedPassword },
            { new:true }
        )

        //send notofication email
        const emailBody = passwordUpdate(
            user.firstName,
            user.lastName,
        )

        try{
            await mailSender(user.email, "Password Updated Successfully", emailBody)
        }
        catch (emailError) {
            console.error("Sending Email fail while upadting password:", emailError.message);
        }
        

        return res.status(200).json({ 
            success: true, 
            message: "Password updated successfully" 
        });

    }
    catch (error) {
        console.error("Change Password Error:", error);
            return res.status(500).json({
            success: false,
            message: "Failed to update password",
        });
    }
}


