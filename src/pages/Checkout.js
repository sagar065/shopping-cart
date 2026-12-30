import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { calculateCheckoutSummary } from "../utils/priceUtils";
import { getAddressIcon } from "../utils/addressUtils";
import { toast } from 'react-toastify';
import { updateCartQuantity } from '../services/operations/cartAPI';
import AddressSelectionModal from "../components/address/AddressSelectionModal";
import CheckoutOrderItem from '../components/checkout/CheckoutOrderItem';
import { getAddresses } from '../services/operations/addressAPI';
import { getAllProduct } from "../services/operations/productAPI"
import { FaCheck, FaPhoneAlt, FaArrowLeft } from 'react-icons/fa';
import CheckoutSkeleton from '../components/checkout/CheckoutSkeleton';





const Checkout = () => {
  
    const location = useLocation()
    const navigate = useNavigate()
    const dispatch = useDispatch()


    const { addresses, defaultAddress, loading:addressLoading } = useSelector((state) => state.address || { addresses: [] })
    const { token } = useSelector((state) => state.auth || {})
    const { loading } = useSelector((state) => state.products)


    // Detect when user came from 'Buy Now'
    const isBuyNow = location.state?.isBuyNow ?? false
    const isCartItem = location.state?.isCartItem ?? false
    const buyNowItem = location.state?.buyNowItem || location.state?.item || null


    // Local quantity state for single 'Buy Now' item
    const [quantity, setQuantity] = useState(location.state?.quantity || 1)

    // Local state for bulk cart items
    const [checkoutItems, setCheckoutItems] = useState(() => {
        return location.state?.cartItems || []
    })

    // Selected delivery address state 
    const [selectedAddress, setSelectedAddress] = useState(defaultAddress || null)
  
    // Modal visibility state for address selection
    const [isAddressModalOpen, setIsAddressModalOpen] = useState(false)

  
    // Fetch user addresses and products
    useEffect(() => {
        if (token) {
            dispatch(getAddresses(token))
            dispatch(getAllProduct(token))
        }
    }, [dispatch, token])
    
    
    //Sync selectedAddress strictly with current user's addresses
    useEffect(() => {
        if (addressLoading) return
        if (!Array.isArray(addresses)) return

        if (addresses.length === 0) {
            setSelectedAddress(null)
            localStorage.removeItem("selectedCheckoutAddress")
            return
        }

        const savedRaw = localStorage.getItem("selectedCheckoutAddress")
        let savedAddr = null
        try {
            if (savedRaw && savedRaw !== "undefined" && savedRaw !== "null") {
                savedAddr = JSON.parse(savedRaw)
            }
        } catch {
            savedAddr = null
        }

        const isSavedValid = savedAddr?._id && addresses.some((a) => a._id === savedAddr._id)

        if (isSavedValid) {
            setSelectedAddress(savedAddr)
        } else {
            const fallback = defaultAddress || addresses[0]
            setSelectedAddress(fallback || null)
            if (fallback) {
                localStorage.setItem("selectedCheckoutAddress", JSON.stringify(fallback))
            } else {
                localStorage.removeItem("selectedCheckoutAddress")
            }
        }
    }, [addresses, defaultAddress])


    // Currently active delivery address 
    const activeAddress = selectedAddress || 
                          defaultAddress || 
                          (Array.isArray(addresses) && addresses.length > 0 
                          ? addresses[0] 
                          : null)

  
    const stock = buyNowItem?.stock ?? 0

 
    const { 
        totalOriginalPrice, 
        totalSellingPrice, 
        discountAmount,
        deliveryFee,
        finalAmount 
    } = isBuyNow 
        ? calculateCheckoutSummary(buyNowItem, quantity)
        : calculateCheckoutSummary(checkoutItems)

  
    const addressType = activeAddress?.addressType || 
                        activeAddress?.type || 
                        activeAddress?.name || 
                        "Home"
    

    const fullName = `${activeAddress?.firstName || ""} ${activeAddress?.lastName || ""}`.trim() ||
                      activeAddress?.fullName || 
                      "User"



    // Quantity update handler for single Buy Now item
    const handleUpdateBuyNowQuantity = async (newQuantity) => {
    
        if (newQuantity < 1) {
            return;
        }

        setQuantity(newQuantity)

        navigate(location.pathname, {
            replace: true,
            state: {
                ...location.state,
                quantity: newQuantity
            }
        })

        if(!isCartItem) {
            return;
        }
        
        const productId = buyNowItem?._id
        if (!productId || !token) {
            toast.error("Unable to update quantity")
            return;
        }
        try{
            await dispatch(updateCartQuantity(productId, newQuantity, token))
        } catch(error) {
            console.log("Buy now quantity update failed", error)
            toast.error("Failed to update quantity")
        }
    }

    
    //Quantity update handler for bulk cart items
    const handleUpdateCartItemQuantity = async (prodId, newQty) => {
        const Qty = Number(newQty)

        if (Qty < 1) {
            return;
        } 

        const updatedItems = 
            checkoutItems.map((item) => {
                const id = item.productId?._id || item.productId || item._id
                if (id === prodId) {
                    return { ...item, quantity: Qty }
                }
                return item;
            })

            setCheckoutItems(updatedItems)

            navigate(location.pathname, {
                replace: true,
                state: {
                    ...location.state,
                    cartItems: updatedItems
                }
            })

        try{
            await dispatch(updateCartQuantity(prodId, Qty, token))
        } catch(error) {
            console.log("Cart item quantity update failed", error)
            toast.error("Failed to update quantity")
        }       
    }

    const handleContinue = () => {
        const resolvedAddressId = activeAddress?._id || activeAddress?.id
        if (!resolvedAddressId) {
            toast.error("Please select a valid delivery address")
            return;
        }
        
        navigate('/payment', { 
            state: { 
                isBuyNow,
                isCartItem,
                buyNowItem: isBuyNow ? buyNowItem : null,
                cartItems: !isBuyNow ? checkoutItems : [],
                quantity: isBuyNow ? quantity : null, 
                finalAmount, 
                selectedAddress: activeAddress,
                addressId: resolvedAddressId
            } 
        })
    }



    return (
        <>
            {
                loading ? 
                (<CheckoutSkeleton/>) 
                : 
                (
                <div className="min-h-screen bg-slate-50 py-4 px-2.5 sm:px-6 lg:px-8">
                    <div className="max-w-3xl mx-auto space-y-4 sm:space-y-6">
                        
                        <div>
                            <button 
                                onClick={() => navigate(-1)}
                                className="text-xs font-bold text-slate-800 hover:text-indigo-600 flex items-center gap-2 cursor-pointer transition-all bg-white px-3.5 py-2 rounded-xl border border-slate-200 shadow-xs active:scale-95"
                            >
                                <FaArrowLeft className="text-slate-600 text-xs" />
                                <span>Confirm Details</span>
                            </button>
                        </div>

                        <div className="bg-white p-3.5 sm:p-4 rounded-xl shadow-xs border border-slate-200">
                            <div className="flex items-center justify-between max-w-md mx-auto text-[11px] sm:text-xs font-bold text-slate-500">
                                <div className="flex flex-col items-center gap-1">
                                    <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center border border-emerald-300">
                                        <FaCheck size={9} />
                                    </div>
                                    <span className="text-slate-700">Address</span>
                                </div>
                                <div className="h-[2px] flex-1 bg-emerald-500 mx-1.5 sm:mx-2"></div>
                                <div className="flex flex-col items-center gap-1">
                                    <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-indigo-600 text-white flex items-center justify-center font-extrabold shadow-sm text-xs">
                                        2
                                    </div>
                                    <span className="text-indigo-600 font-extrabold">Confirm details</span>
                                </div>
                                <div className="h-[2px] flex-1 bg-slate-200 mx-1.5 sm:mx-2"></div>
                                <div className="flex flex-col items-center gap-1">
                                    <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center border border-slate-300 text-xs">
                                        3
                                    </div>
                                    <span className="text-slate-400">Payment</span>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-xs border border-slate-200">
                            <h2 className="text-sm sm:text-base font-extrabold text-slate-900 mb-2.5">Delivering to</h2>
                            {activeAddress ? (
                                <div className="bg-slate-50 p-3.5 sm:p-4 rounded-xl border border-slate-200 space-y-2">
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-1.5 bg-slate-800 text-indigo-400 border border-indigo-500/30 px-2 py-0.5 rounded-lg shrink-0">
                                            <span className="text-[10px] flex items-center justify-center">
                                                {getAddressIcon(addressType)}
                                            </span>
                                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-200">
                                                {addressType}
                                            </span>
                                        </div>
                                        <button 
                                            onClick={() => setIsAddressModalOpen(true)}
                                            className="text-[11px] sm:text-xs font-bold text-indigo-600 hover:text-indigo-700 cursor-pointer uppercase tracking-wider bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-100 transition-all active:scale-95 shrink-0"
                                        >
                                            Change
                                        </button>
                                    </div>
                                    <div className="space-y-1 pt-0.5 min-w-0">
                                        <h3 className="text-xs sm:text-sm font-black text-slate-900 truncate">{fullName}</h3>
                                        <p className="text-[11px] sm:text-xs font-medium text-slate-600 leading-relaxed break-words">
                                            {activeAddress.street}, {activeAddress.city}, {activeAddress.state} - {activeAddress.postalCode || activeAddress.pinCode}
                                        </p>
                                        <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-slate-700 font-semibold pt-0.5">
                                            <FaPhoneAlt className="text-[9px] text-indigo-600 shrink-0" />
                                            <span className="truncate">{activeAddress.contactNumber || activeAddress.phone || "N/A"}</span>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="bg-rose-50 p-3.5 rounded-xl border border-rose-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                                    <p className="text-[11px] sm:text-xs text-rose-700 font-bold">
                                        No delivery address found. Please select an address.
                                    </p>
                                    <button 
                                        onClick={() => setIsAddressModalOpen(true)}
                                        className="text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 px-3 py-1.5 rounded-lg shadow-sm cursor-pointer transition-all shrink-0"
                                    >
                                        Select Address
                                    </button>
                                </div>
                            )}
                        </div>

                        <div className="space-y-3">
                            <h2 className="text-sm sm:text-base font-extrabold text-slate-900 px-1">
                                Order Items
                            </h2>
                            {isBuyNow ? (
                                <CheckoutOrderItem 
                                    buyNowItem={buyNowItem}
                                    quantity={quantity}
                                    stock={stock}
                                    handleUpdateQuantity={handleUpdateBuyNowQuantity}
                                />
                            ) : (
                                checkoutItems.map((cartItem, index) => {
                                    const actualProduct = cartItem.productId
                                    const prodId = actualProduct?._id || actualProduct
                                    const itemStock = actualProduct?.stock ?? 0
                                    const currentQty = cartItem.quantity || 1

                                    return (
                                        <CheckoutOrderItem 
                                            key={cartItem._id || prodId || index}
                                            buyNowItem={actualProduct}
                                            quantity={currentQty}
                                            stock={itemStock}
                                            handleUpdateQuantity={(newQty) => 
                                                handleUpdateCartItemQuantity(prodId, newQty)
                                            }
                                        />
                                    )
                                })
                            )}
                        </div>

                        <div className="bg-slate-50 p-4 sm:p-5 rounded-xl border border-slate-200 space-y-2.5">
                            <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 border-b border-slate-200 pb-2">
                                Price Details
                            </h4>
                            
                            <div className="flex justify-between text-xs sm:text-sm text-slate-700 font-medium">
                                <span>Total MRP</span>
                                <span className="font-bold">₹{totalOriginalPrice?.toLocaleString("en-IN")}</span>
                            </div>

                            {discountAmount > 0 && (
                                <div className="flex justify-between text-xs sm:text-sm text-emerald-600 font-medium">
                                    <span>Discount on MRP</span>
                                    <span className="font-bold">- ₹{discountAmount?.toLocaleString("en-IN")}</span>
                                </div>
                            )}

                            <div className="flex justify-between text-xs sm:text-sm text-slate-700 font-medium">
                                <span>Item Total</span>
                                <span className="font-bold">₹{totalSellingPrice?.toLocaleString("en-IN")}</span>
                            </div>

                            <div className="flex justify-between text-xs sm:text-sm text-slate-700 font-medium">
                                <span>Delivery Charges</span>
                                <span className="text-emerald-600 font-bold">
                                    {deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`}
                                </span>
                            </div>

                            <div className="border-t border-slate-200 pt-2.5 flex justify-between text-sm sm:text-base font-black text-slate-900">
                                <span>Total Amount</span>
                                <span className="text-indigo-600">₹{finalAmount?.toLocaleString("en-IN")}</span>
                            </div>
                        </div>

                        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 py-3 px-3 sm:px-6 shadow-lg z-50">
                            <div className="max-w-3xl mx-auto flex items-center justify-between gap-2">
                                <div className="min-w-0">
                                    {totalOriginalPrice > totalSellingPrice && (
                                        <span className="text-[11px] sm:text-xs text-slate-400 line-through font-bold block truncate">
                                            ₹{totalOriginalPrice?.toLocaleString("en-IN")}
                                        </span>
                                    )}
                                    <div className="flex items-baseline gap-1">
                                        <span className="text-base sm:text-xl font-black text-slate-900 tracking-tight truncate">
                                            ₹{finalAmount?.toLocaleString("en-IN")}
                                        </span>
                                        <span className="text-[9px] sm:text-[10px] text-slate-500 font-semibold">(Total)</span>
                                    </div>
                                </div>

                                <button 
                                    onClick={handleContinue}
                                    disabled={!activeAddress}
                                    className="bg-amber-500 hover:bg-amber-600 active:scale-[0.98] text-white font-extrabold px-5 sm:px-8 py-2.5 sm:py-3.5 rounded-xl text-xs sm:text-sm shadow-md shadow-amber-200 transition-all uppercase tracking-wider cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
                                >
                                    Continue
                                </button>
                            </div>
                        </div>

                        <AddressSelectionModal 
                            isOpen={isAddressModalOpen}
                            onClose={() => setIsAddressModalOpen(false)}
                            selectedAddress={activeAddress}
                            onSelectAddress={(addr) => {
                                if (addr) {
                                    setSelectedAddress(addr)
                                    localStorage.setItem("selectedCheckoutAddress", JSON.stringify(addr))
                                } 
                            }}
                        />

                        <div className="h-24"></div>
                    </div>
                </div>
                )
            }
        </>      
    )
}


export default Checkout