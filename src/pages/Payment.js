import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { buyProduct, verifyPayment } from "../services/operations/paymentAPI";
import { calculateCheckoutSummary } from "../utils/priceUtils";
import { toast } from "react-toastify";
import { FaLock, FaArrowLeft } from "react-icons/fa";
import { removeFromCartLocal, resetCart } from "../redux/slices/cartSlice";





const loadScript = (src) => {
    return new Promise((resolve) => {
        const script = document.createElement("script")
        script.src = src
        script.onload = () => resolve(true)
        script.onerror = () => resolve(false)
        document.body.appendChild(script)
    })
}

const Payment = () => {
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const location = useLocation()

    const [isProcessing, setIsProcessing] = useState(false)
    const [isPaymentSuccess, setIsPaymentSuccess] = useState(false)

    const { token, user } = useSelector((state) => state.auth)

    const {
        buyNowItem,
        quantity,
        isBuyNow,
        isCartItem,
        cartItems,
        selectedAddress,
        addressId: stateAddressId
    } = location.state || {}

    useEffect(() => {
        if (!buyNowItem && (!cartItems || cartItems.length === 0)) {
            toast.error("No items found for checkout!")
            navigate("/")
        }
    }, [buyNowItem, cartItems, navigate])

    const summary = calculateCheckoutSummary(
        isBuyNow ? buyNowItem : cartItems,
        quantity || 1
    )

    const handlePayment = async () => {
        try {
            setIsProcessing(true)

            let fallbackAddress = null
            try {
                fallbackAddress = JSON.parse(localStorage.getItem("selectedCheckoutAddress") || "null")
            } catch (e) {
                fallbackAddress = null
            }

            const resolvedAddressId =
                stateAddressId ||
                selectedAddress?._id ||
                selectedAddress?.id ||
                fallbackAddress?._id ||
                fallbackAddress?.id

            if (!resolvedAddressId) {
                toast.error("Please select a valid delivery address")
                setIsProcessing(false)
                return
            }

            const res = await loadScript(
                "https://checkout.razorpay.com/v1/checkout.js"
            )

            if (!res) {
                toast.error("Razorpay SDK failed to load. Are you online?")
                setIsProcessing(false)
                return
            }

            let bodyData = {}

            if (isBuyNow) {
                bodyData = {
                    singleProductId: buyNowItem._id || buyNowItem.id,
                    quantity: quantity || 1,
                    isBuyNow: true,
                    isCartItem,
                    addressId: resolvedAddressId
                }
            } else {
                bodyData = {
                    isBuyNow: false,
                    addressId: resolvedAddressId
                }
            }

            const response = await dispatch(buyProduct(bodyData, token))

            if (!response || response.success === false) {
                toast.error(response?.message || "Item is out of stock!")
                setIsProcessing(false)
                return;
            }

            const options = {
                key: process.env.REACT_APP_RAZORPAY_KEY ||
                    response.data.paymentOrder.key,

                amount: response.data.paymentOrder.amount,
                currency: response.data.paymentOrder.currency,
                name: "E-Comm",
                description: "Purchase Transaction",
                order_id: response.data.paymentOrder.id,

                handler: async function (response) {  
                        setIsPaymentSuccess(true)

                    const verifyBodyData = {
                        razorpay_order_id: response.razorpay_order_id,
                        razorpay_payment_id: response.razorpay_payment_id,
                        razorpay_signature: response.razorpay_signature,
                        addressId: resolvedAddressId,
                        shippingAddress: location.state?.selectedAddress || {}
                    }

                    try {
                        const result = await dispatch(
                            verifyPayment(verifyBodyData, token)
                        )

                        if (!result) {
                            setIsPaymentSuccess(false)
                            setIsProcessing(false)
                            return;
                        }

                        if (isBuyNow) {
                            const productId =
                                buyNowItem?._id || buyNowItem?.id

                            if (isCartItem && productId) {
                                dispatch(removeFromCartLocal(productId))
                            }

                        } else {
                            dispatch(resetCart())
                        }
                        localStorage.removeItem("selectedCheckoutAddress")
                        navigate("/my-orders", { replace: true })

                    } catch (error) {
                        setIsPaymentSuccess(false)
                        setIsProcessing(false)

                        console.error(
                            "Payment verification failed",
                            error
                        )
                    }
                },

                prefill: {
                    firstName: user?.firstName || "Customer",
                    lastName: user?.lastName || "Customer",
                    email: user?.email
                },

                theme: {
                    color: "#facc15"
                },

                modal: {
                    ondismiss: function () {
                        setIsProcessing(false)
                    }
                }
            };

            const paymentObject = new window.Razorpay(options)

            paymentObject.open()

            setIsProcessing(false)

        } catch (error) {
            console.log("Payment initiation failed:", error)
            setIsProcessing(false)
            toast.error("Something went wrong during payment initialization.")
        }
    }

    if (isPaymentSuccess) {
        return null
    }

    
    
    
    return (
        <div className="min-h-screen bg-gray-100 text-gray-900 pb-12 flex flex-col">

            <div className="bg-white shadow-sm px-4 py-3 flex items-center justify-between sticky top-0 z-40 w-full border-b border-gray-200">

                <div className="flex items-center space-x-3 overflow-hidden">

                    <button
                        onClick={() => navigate(-1)}
                        className="text-gray-700 text-lg p-1 focus:outline-none"
                    >
                        <FaArrowLeft />
                    </button>

                    <div className="truncate">
                        <p className="text-[10px] sm:text-xs text-gray-500 font-medium">
                            Step 3 of 3
                        </p>

                        <h1 className="text-base sm:text-lg font-bold text-gray-800 truncate">
                            Payments
                        </h1>
                    </div>

                </div>

                <div className="flex items-center space-x-1 text-green-600 text-[11px] sm:text-xs font-semibold bg-green-50 px-2.5 py-1 rounded-full border border-green-200 shrink-0">

                    <FaLock className="text-[9px]" />

                    <span>100% Secure</span>

                </div>

            </div>

            <div className="max-w-xl w-full mx-auto p-3 sm:p-4 space-y-4 my-auto">

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-5 space-y-3">

                    <h3 className="font-bold text-gray-800 text-base border-b pb-2">
                        Price Details
                    </h3>

                    <div className="flex justify-between text-sm text-gray-600">
                        <span>Total MRP</span>
                        <span>₹{summary.totalOriginalPrice}</span>
                    </div>

                    <div className="flex justify-between text-sm text-gray-600">
                        <span>Discount on MRP</span>
                        <span className="text-green-600">
                            - ₹{summary.discountAmount}
                        </span>
                    </div>

                    <div className="flex justify-between text-sm text-gray-600">
                        <span>Delivery Fee</span>

                        <span>
                            {summary.deliveryFee === 0 ? (
                                <span className="text-green-600 font-medium">
                                    FREE
                                </span>
                            ) : (
                                `₹${summary.deliveryFee}`
                            )}
                        </span>
                    </div>

                    <div className="flex justify-between items-center font-bold text-gray-900 pt-3 border-t border-gray-200 text-base">

                        <span>Total Amount</span>

                        <span className="text-xl text-blue-600">
                            ₹{summary.finalAmount}
                        </span>

                    </div>

                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-5 space-y-4">

                    <h3 className="font-bold text-gray-800 text-base border-b pb-2">
                        Recommended for You
                    </h3>

                    <button
                        onClick={handlePayment}
                        disabled={isProcessing}
                        className={`w-full font-bold py-3.5 px-6 rounded-xl transition duration-200 text-base shadow-sm flex items-center justify-center space-x-2 ${
                            isProcessing
                                ? "bg-yellow-200 text-gray-500 cursor-not-allowed"
                                : "bg-yellow-400 hover:bg-yellow-500 active:scale-[0.98] text-gray-950 cursor-pointer"
                        }`}
                    >
                        <span>
                            {isProcessing
                                ? "Processing..."
                                : `Pay ₹${summary.finalAmount}`}
                        </span>
                    </button>

                </div>

            </div>

        </div>
    )
}

export default Payment;