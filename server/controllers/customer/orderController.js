const { instance } = require("../../config/razorpay")
const crypto = require("crypto")
const mongoose = require("mongoose")
const PDFDocument = require('pdfkit');
const Order = require("../../models/Order")
const User = require("../../models/User")
const Product = require("../../models/Product")
const RatingAndReview = require("../../models/RatingAndReviews")
const { cancelShiprocketOrder, checkShiprocketServiceability } = require("../../utils/shiprocket")
const paymentSuccessEmail  = require("../../mail/templates/orderPaymentSuccessTemplate")
const cancelOrderEmail = require("../../mail/templates/cancelOrderTemplate")
const adminOrderAlertEmail = require("../../mail/templates/adminOrderAlertTemplate")
const mailSender = require("../../utils/mailSender")
require("dotenv").config()




// ****************************
// create order controller
// ****************************

exports.createOrder = async (req, res) => {
    try{

        const userId = req.user.id
        const { singleProductId, quantity, isBuyNow, isCartItem, addressId, shippingAddress } = req.body
        const isBuyNowBool = isBuyNow === true || isBuyNow === "true"
        const isCartItemBool = isCartItem === true || isCartItem === "true"
   
        
        let itemsToProcess = [];
        let isSingleCartItem = false;

        const user = await User.findById(userId)
        if(!user) {
            return res.status(404).json({
                success:false,
                message:"User not found"
            })
        }

        // Validate delivery address belongs to this user
        const resolvedAddressId = addressId || shippingAddress?._id
        if (!resolvedAddressId) {
            return res.status(400).json({
                success: false,
                message: "Delivery address is required"
            })
        }

        const addressList = Array.isArray(user.addresses) ? user.addresses : []
        const verifiedAddress = addressList.find(
            (addr) => String(addr?._id || addr?.id ||  "") === String(resolvedAddressId)
        )

        if (!verifiedAddress) {
            return res.status(400).json({
                success: false,
                message: "Delivery address not found for this user"
            })
        }
    
        if(req.body?.items) {
            return res.status(400).json({
                success:false,
                message:"Payload in body is not allowed. Order will be processed directly from the cart"
            })
        }

        let finalQuantity = 1

        if (singleProductId) {
            if (!mongoose.Types.ObjectId.isValid(String(singleProductId))) {
                return res.status(400).json({ success: false, message: "Valid Product Id is required" });
            }

            const productExist = await Product.findOne({
                _id:singleProductId,
                isDeleted:false
            })
            
            if (!productExist) {
                return res.status(404).json({ success: false, message: "Product not found" });
            }

            const cartItem = user.cart?.find(
                (item) => (item.productId?._id || item.productId).toString() === singleProductId.toString()
            );

            if(isBuyNowBool) {
                finalQuantity = Number(quantity)
                if(!Number.isInteger(finalQuantity) || finalQuantity < 1) {
                    return res.status(400).json({
                        success:false,
                        message:"Invalid product quantity"
                    })
                }
            }else if (cartItem) {
                finalQuantity = cartItem.quantity
                isSingleCartItem = true
            }else {
                return res.status(404).json({
                    success:false,
                    message:"Product is not found in cart"
                })
            }

            itemsToProcess = [{
                productId: singleProductId,
                quantity: finalQuantity
            }];

        }else {
            if(!singleProductId && (!user.cart || user.cart.length === 0)) {
                return res.status(400).json({
                    success:false,
                    message:"Cart is empty"
                })
            }

            itemsToProcess = user.cart.map(item => ({
                productId: item.productId,
                quantity: item.quantity
            }))
        }   
            
            let totalAmount = 0;

            for (const item of itemsToProcess) {
                const currentProductId = item.productId?._id || 
                                        item.productId?.product || 
                                        item?.productId || 
                                        item?.product || 
                                        item

                    if(!mongoose.Types.ObjectId.isValid(String(currentProductId))) {
                            return res.status(400).json({
                                success:false,
                                message:"Invalid product ID"
                            })
                    }

                    const product = await Product.findOne({
                        _id:currentProductId,
                        isDeleted:false
                    })

                    if(!product) {
                        return res.status(400).json({ 
                            success: false, 
                            message: "Product not found or unavailable" 
                        });
                    }

                    const requestedQty = Number(item.quantity)
                    if (!Number.isInteger(requestedQty)  || requestedQty < 1) {
                        return res.status(400).json({
                            success:false,
                            message:"Invalid product quantity provided"
                        })
                    }

                    if(product.stock < 1) {
                        return res.status(400).json({
                            success:false,
                            message:`${product.name} is currently out of stock!`
                        })
                    }

                    if(product.stock < requestedQty) {
                        return res.status(400).json({
                            success:false,
                            message:`Stock limit reached! ${product.name} are only ${product.stock} item are available`
                        })
                    }
                    totalAmount += requestedQty * product.price;

            }        

            let deliveryFee = totalAmount >= 500 || totalAmount === 0 ? 0 : 20
            let finalTotalAmount = totalAmount + deliveryFee

            const paymentOrder = await instance.orders.create({
                amount: Math.round(finalTotalAmount * 100),
                currency:"INR",
                receipt: `receipt_${Date.now()}`,
                notes:{
                    singleProductId: singleProductId ? String(singleProductId) : "",
                    isBuyNow:String(isBuyNowBool),
                    isCartItem:String(isCartItemBool),
                    buyNowQuantity:isBuyNowBool ? String(finalQuantity) : "",
                    addressId:String(verifiedAddress._id || verifiedAddress.id)
                }
            })

        return res.status(200).json({
            success:true,
            paymentOrder,
            finalTotalAmount
        })
    
    }      
    catch (error) {
        console.error("Create order error", error)
        return res.status(500).json({
            success:false,
            error:error.message
        })
    } 
    
}    


// ********************************
// Verify order payment controller
// ********************************

exports.verifyPayment = async (req, res) => {
    try{
        const { 
            razorpay_order_id, 
            razorpay_payment_id, 
            razorpay_signature, 
            shippingAddress,
            addressId
        } = req.body

        const userId = req.user.id

        
        if (
            !razorpay_order_id ||
            !razorpay_payment_id ||
            !razorpay_signature
        ) {
            return res.status(400).json({ success: false, message: "Payment verification Failed: Missing required payment details" })
        }

        const existingOrder = await Order.findOne({
            $or :[
                { razorpay_order_id:razorpay_order_id },
                { razorpay_payment_id:razorpay_payment_id }
            ]
        })

        if(existingOrder) {
            return res.status(400).json({
                success:false,
                message:"This payment has alreday been processed and order is created."
            })
        }

        const body = razorpay_order_id + "|" + razorpay_payment_id
    
        const expectedSignature = crypto
            .createHmac("sha256", process.env.RAZORPAY_SECRET)
            .update(body.toString())
            .digest("hex")

        const isAuthentic = expectedSignature === razorpay_signature;
        if(!isAuthentic) {
            return res.status(400).json({
                success:false,
                message:"Payment verification failed: Invalid signature"
            })
        }


        if(req.body?.items) {
            return res.status(400).json({
                success:false,
                message:"Payload in body is not allowed. Order will be processed directly from the cart"
            })
        }

        const razorpayOrder = await instance.orders.fetch(razorpay_order_id)
        const payment = await instance.payments.fetch(razorpay_payment_id)

        if (
            payment.order_id !== razorpay_order_id ||
            payment.status !== "captured" ||
            payment.currency !== "INR" ||
            payment.amount !== razorpayOrder.amount
        ) {
            return res.status(400).json({
                success: false,
                message: "Payment verification failed"
            })
        }

        const user = await User.findById(userId)
        if(!user) {
            return res.status(404).json({
                success:false,
                message:"user not found"
            })
        }

        // Verify delivery address strictly from DB for this user
        const resolvedAddressId =
            razorpayOrder?.notes?.addressId ||
            addressId ||
            shippingAddress?._id

        if (!resolvedAddressId) {
            return res.status(400).json({
                success: false,
                message: "Valid delivery address is required"
            })
        }

        const addressList = Array.isArray(user.addresses) ?  user.addresses : []
        const verifiedAddress = addressList.find(
            (addr) => String(addr?._id || addr?.id || "") === String(resolvedAddressId)
        )

        if (!verifiedAddress) {
            return res.status(400).json({
                success: false,
                message: "Invalid delivery address for this user"
            })
        }

        const shippingAddressSnapshot = {
            firstName: verifiedAddress.firstName,
            lastName: verifiedAddress.lastName,
            street: verifiedAddress.street,
            city: verifiedAddress.city,
            state: verifiedAddress.state,
            postalCode: verifiedAddress.postalCode || verifiedAddress.pinCode,
            contactNumber: verifiedAddress.contactNumber || verifiedAddress.phone
        }
        
        const rawSingleId = razorpayOrder?.notes?.singleProductId
        const singleProductId = (rawSingleId && rawSingleId !== "" && rawSingleId !== undefined) 
                                ? String(rawSingleId) 
                                : null


        const isBuyNowBool = razorpayOrder?.notes?.isBuyNow === "true"
        const isCartItemBool = razorpayOrder?.notes.isCartItem === "true"
    
        let buyNowQuantity = 1
        if(isBuyNowBool) {
            buyNowQuantity = Number(razorpayOrder?.notes?.buyNowQuantity)
            if(!Number.isInteger(buyNowQuantity) || buyNowQuantity < 1) {
                return res.status(400).json({
                    success:false,
                    message:"Invalid product quantity"
                })
            }
        }


        let processedItems = []
        let isSingleCartItem = false


            if((!singleProductId && (!user.cart || user.cart.length === 0) )) {
                return res.status(400).json({
                    success:false,
                    message:"Cart is empty "
                })
            }

            
            if(singleProductId && singleProductId !== "") {
                const cartList = Array.isArray(user?.cart) ? user.cart : []
                const existingCartItem = cartList.find(item => {
                    if(!item) return false
                    const pId = item.productId?.product || item.productId?._id || item?.productId || item?.product || item
                    return String(pId?._id || pId) === String(singleProductId)
                })

                let finalQty = 1

                if(isBuyNowBool) {
                    finalQty = buyNowQuantity

                    if(isCartItemBool && existingCartItem) {
                        isSingleCartItem = true
                    }else {
                        isSingleCartItem = false
                    }
                }else if (existingCartItem) {
                    finalQty = existingCartItem.quantity
                    isSingleCartItem = true
                }else {
                    return res.status(400).json({
                        success:false,
                        message:"product not found in cart"
                    })
                }

                processedItems = [{ productId: singleProductId, quantity: finalQty }]
            }else {
                processedItems = user.cart.map(item => ({
                    productId:item.productId,
                    quantity:item.quantity
                }))
            }

            if(processedItems.length === 0 ) {
                return res.status(400).json({
                    success:false,
                    message:"No products found to process"
                })
            }

        
            let totalAmount = 0;
            const finalOrderItems = []
            
            for (const item of processedItems) {
                const rawId = item?.productId?.product || item?.productId || item?.product || item
                const currentProductId = rawId?._id ? rawId._id.toString() : String(rawId || '')

                    if(!currentProductId || !mongoose.Types.ObjectId.isValid(String(currentProductId))) {
                        return res.status(400).json({
                            success:false,
                            message:"Invalid product ID"
                        })
                    }
                   

                    const product = await Product.findOne({
                        _id:currentProductId,
                        isDeleted:false
                    })

                    if(!product) {
                        return res.status(400).json({ 
                            success: false, 
                            message: "Product not available" 
                        });
                    }

                    const requestedQty = Number(item.quantity)
                    if (!Number.isInteger(requestedQty)  || requestedQty < 1) {
                        return res.status(400).json({
                            success:false,
                            message:"Invalid product quantity provided"
                        })
                    }

                    if(product.stock < 1) {
                        return res.status(400).json({
                            success:false,
                            message:`${product.name} is currently out of stock!`
                        })
                    }

                    if(product.stock < requestedQty) {
                        return res.status(400).json({
                            success:false,
                            message:`Stock limit reached! ${product.name} are only ${product.stock} item are available`
                        })
                    }   
                    totalAmount += requestedQty * product.price;

                    finalOrderItems.push({
                        product:product._id,
                        quantity:requestedQty,
                        priceAtPurchase:product.price
                    })
            } 

            let deliveryFee = totalAmount >= 500 || totalAmount === 0 ? 0 : 20
            let finalTotalAmount = totalAmount + deliveryFee

            if (Math.round(finalTotalAmount * 100) !== razorpayOrder.amount) {
                return res.status(400).json({
                    success:false,
                    message:"Order amount does not match payment amount"
                })
            }            

            const shiprocketResponse = await checkShiprocketServiceability({
                pickupPincode:process.env.SHIPROCKET_PICKUP_PINCODE,
                deliveryPincode:shippingAddressSnapshot.postalCode,
                weight: 0.5,
                cod: false
            })

            const transitDays = shiprocketResponse?.days || 4

            const deliveryDate = new Date()
            deliveryDate.setDate(deliveryDate.getDate() + transitDays)

            const order = await Order.create({
                        user: userId,
                        items: finalOrderItems,
                        razorpay_order_id:razorpay_order_id,
                        razorpay_payment_id:razorpay_payment_id,
                        razorpay_signature:razorpay_signature,
                        shippingAddress:shippingAddressSnapshot,
                        totalAmount:finalTotalAmount,
                        paymentStatus:"Completed",
                        expectedDeliveryDate:deliveryDate
                    });
            
            await order.populate(
                { 
                    path:"items.product", 
                    select:"name" 
                }
            )        

            
            //update stock in DB after order    
                for (const item of finalOrderItems) {
                    const stockUpdate = await Product.updateOne(
                        {
                            _id: item.product,
                            stock:{
                                $gte: item.quantity
                            }
                        },
                        {
                            $inc: {
                                stock: -item.quantity
                            }
                        }
                    )
                    if(stockUpdate.modifiedCount !== 1) {
                        throw new Error("Failed to update product stock. Insufficient stock available")
                    }
                }           
            
            //remove item from cart after order
            if(isSingleCartItem) {   
                user.cart = user.cart.filter(item => {
                    const productId = item.productId?._id || item.productId?.product || item.productId 
                    return String(productId?._id || productId) !== String(singleProductId)
                })
            }else if (!singleProductId && !isBuyNowBool) {
                user.cart = []
            }

            await user.save()
            
            
            //send verification email to user
            const emailbody = paymentSuccessEmail(
                user?.firstName,
                user?.lastName,
                order.totalAmount,
                razorpay_payment_id,
                order._id,
            )

            try{
                mailSender(
                user.email,
                `Payment Received and your order for ${order.items.map(item => item.product.name).join(", ")}... has been placed successfully`,
                emailbody
                )
            }
            catch(error){
                console.log("Error in sending email", error)
            }   

            
            //send email to Admin
            const adminEmailBody = adminOrderAlertEmail(
                user.firstName, 
                user.lastName, 
                order._id, 
                razorpay_payment_id, 
                razorpay_order_id, 
                order.totalAmount 
            )

            try{
                mailSender(
                process.env.ADMIN_EMAIL,
                "New Order Received - Order ID: " + order._id + " And product Name: " + order.items.map(item => item.product.name).join(", ") + "...",
                adminEmailBody
                )
            }
            catch(error){
                console.log("Error in sending admin email", error)
            }
           

            return res.status(200).json({
                success:true,
                message:"Payment successfully verified & order Placed!",
                orderId:order._id,
                updatedUser:{
                    firstName:user.firstName,
                    lastName:user.lastName,
                    email:user.email,
                    Cart:user.cart
                },
            })

    }
    catch (error) {
        console.error("Error while verifying payment:",error)
        return res.status(500).json({
            success:false,
            error:error.message
        })
    }
}  



// ****************************
// Get all order controller
// ****************************

exports.getMyOrders = async (req,res) => {
    try{
        const userId = req.user.id
        
        const orders = await Order.find({ user:userId })
        .populate({
            path:"items.product",
            select:"name description images price"
        })
        .select("totalAmount orderStatus expectedDeliveryDate createdAt items")
        .sort({ createdAt: -1 })
        .lean()

        for(let order of orders) {
            for(let item of order.items) {
                if(item.product && item.product._id) {
                    const existingRating = await RatingAndReview.findOne({
                        user: userId,
                        product: item.product._id
                    })

                    if(existingRating) {
                        item.rating = existingRating.rating
                        item.comment = existingRating.comment
                    }
                }
            }
        }
        
        return res.status(200).json({
            success:true,
            message:"Orders fetched successfully",
            orders
        })
    }
    catch (error) {
        return res.status(500).json({
            success:false,
            message:"Error fetching orders"
        })
    }
}


// ****************************
// Get order by Id controller
// ****************************

exports.getOrderById = async (req,res) => {
    try{
        const { orderId } = req.params

        if(!orderId || !mongoose.Types.ObjectId.isValid(orderId)) {
            return res.status(400).json({
                success:false,
                message:"Valid Order Id is required"
            })
        }

        const order = await Order.findById(orderId)
        .populate("items.product")
        .select("-shiprocketOrderId -shipmentId -razorpay_order_id -razorpay_signature")

        if(!order) {
            return res.status(404).json({
                success:false,
                message:"Order not found"
            })
        }

        if(order.user.toString() !== req.user.id) {
            return res.status(403).json({
                success:false,
                message:"Not authorized to view this order"
            })
        }

        return res.status(200).json({
            success:true,
            message:"Order details fetched successfully",
            order
        })
    }
    catch (error) {
        console.error("Get order by Id error", error)
        return res.status(500).json({
            success:false,
            message:"Error fetching order details"
        })
    }
}


// ****************************
// Cancel order controller
// ****************************

exports.cancelOrder = async (req,res) =>{
    try{
        const { orderId } = req.params

        if(!orderId || !mongoose.Types.ObjectId.isValid(orderId)) {
            return res.status(400).json({
                success:false,
                message:"Valid Order Id is required"
            })
        }
        
        const order = await Order.findById(orderId).populate("user")

        if(!order) {
            return res.status(404).json({
                success:false,
                message:"Order not found"
            })
        }

        if(!order.user || order.user._id.toString() !== req.user.id) {
            return res.status(403).json({
                success:false,
                message:"Not authorized to cancel this order "
            })
        }

        if(order.orderStatus !== "Processing") {
            return res.status(400).json({
                success:false,
                message:`Order can not be cancelled in ${order.orderStatus} status. Only Processing orders can be cancelled.`
            })
        }

        if(order.paymentStatus === "Completed" && order.razorpay_payment_id) {
            try{     
               const refund = await instance.payments.refund(order.razorpay_payment_id, {
                    amount:Math.round(order.totalAmount * 100),
                    speed:"normal",
                    notes:{
                        reason:"Customer cancelled the order",
                        orderId:order._id.toString()
                    }
                })

                order.paymentStatus = "Refunded"
                order.refundId = refund.id
            
            }catch (refundError) {
                console.error("Razorpay Refund Error:", refundError)
                return res.status(400).json({
                    success:false,
                    message:
                        refundError?.error?.description ||
                        refundError?.message ||
                        "Refund failed while cancelling order"
                })
            }    
        }

        if (order.shiprocketOrderId) {
            try {
                await cancelShiprocketOrder(order.shiprocketOrderId); 
            } 
            catch (shiprocketErr) {
                console.error("Shiprocket Cancel Error:", 
                            shiprocketErr?.response?.data || 
                            shiprocketErr?.message || 
                            shiprocketErr
                )
            }
        }

        order.orderStatus = "Cancelled"
        await order.save()

        //send verification email
        const emailBody = cancelOrderEmail(
            order.user.firstName, 
            order.user.lastName,
            orderId,
            order.totalAmount,
            order.refundId,
            order.razorpay_payment_id
        )
        try{
            await mailSender(
                order.user.email,
                "Order Cancelled or refund Initiated",
                emailBody
            )
        }
        catch (error) {
            console.error("Error sending cancel order email", error)
        }

        return res.status(200).json({
            success:true,
            message:"Order cancelled successfully",
            data:order
        })

    }
    catch (error) {
        console.error("Cancel order error", error)
        return res.status(500).json({
            success:false,
            message:"Error while canceling order"
        })
    }
}



// ****************************
// Download invoice controller
// ****************************

exports.downloadInvoice = async (req, res) => {
  try {
    const { orderId } = req.params

    if (!orderId || !mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Valid Order Id is required",
      })
    }

    const order = await Order.findById(orderId)
      .populate("user", "firstName lastName email")
      .populate("items.product")

    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" })
    }

    const doc = new PDFDocument({ margin: 50 })

    doc.pipe(res)

    doc.fontSize(20).font("Helvetica-Bold").text("INVOICE", { align: "center" })
    doc.moveDown()

    doc.fontSize(10).font("Helvetica")
    doc.text(`Invoice No: INV-${order._id.toString().slice(-6).toUpperCase()}`)
    doc.text(`Date: ${new Date(order.createdAt || Date.now()).toLocaleDateString()}`)
    doc.moveDown(0.5)

    const customerName = order.user?.firstName
      ? `${order.user.firstName} ${order.user.lastName || ""}`.trim()
      : order.user?.name || "Customer"

    doc.text(`Customer Name: ${customerName}`)
    doc.text(`Email: ${order.user?.email || req.user?.email || "N/A"}`)
    doc.moveDown()

    doc.font("Courier-Bold").fontSize(10);
    doc.text("------------------------------------------------------------------")
    doc.text("Item                           Qty       Price        Total");
    doc.text("------------------------------------------------------------------")

    doc.font("Courier").fontSize(10)

    let itemsTotal = 0

    const itemList = Array.isArray(order.items) ? order.items : [];
    
    itemList.forEach((item) => {
      const rawName = item.name || item.title || item.product?.name || "Product"
      const itemName = rawName.substring(0, 24).padEnd(25)

      const qty = Number(item.quantity || 1)
      const unitPrice = Number(item.price || item.product?.price || 0)
      const lineTotal = qty * unitPrice
      itemsTotal += lineTotal

      const quantityStr = qty.toString().padEnd(8)
      const priceStr = unitPrice.toString().padEnd(11)
      const totalStr = lineTotal.toString()

      doc.text(`${itemName} ${quantityStr} Rs.${priceStr} Rs.${totalStr}`)
    })

    doc.font("Courier-Bold");
    doc.text("------------------------------------------------------------------")
    doc.moveDown(0.5)

    const grandTotal = Number(
      order.totalAmount ?? order.totalPrice ?? order.amount ?? itemsTotal
    )
    const deliveryCharge = Math.max(0, grandTotal - itemsTotal)

    doc.fontSize(10).font("Helvetica")
    doc.text(`Subtotal: Rs.${itemsTotal}`, { align: "right" })
    doc.text(
      `Delivery Charge: ${deliveryCharge === 0 ? "FREE" : `Rs.${deliveryCharge}`}`,
      { align: "right" }
    );
    doc.moveDown(0.3)

    doc
      .fontSize(12)
      .font("Helvetica-Bold")
      .text(`Grand Total: Rs.${grandTotal}`, { align: "right" })

    doc.end()
  } catch (error) {
    console.error("Invoice Error:", error)
    res.status(500).json({
      success: false,
      message: "Error generating invoice",
      error: error.message,
    })
  }
}