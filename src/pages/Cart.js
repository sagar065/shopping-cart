import { useSelector, useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { addToWishlist } from "../services/operations/wishlistAPI";
import { getAllProduct } from "../services/operations/productAPI"
import CartItem from "../components/cart/CartItem";
import { FaTimesCircle } from "react-icons/fa";
import { HiShoppingBag, HiArrowRight, HiTrash, HiExclamationTriangle } from "react-icons/hi2";
import CartSkeleton from "../components/cart/CartSkeleton";
import { 
  updateCartQuantity, 
  removeFromCart, 
  clearCart, 
  getCartItems
} from "../services/operations/cartAPI";




const Cart = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const { token } = useSelector((state) => state.auth || {})
  const { cart, totalPrice, loading } = useSelector((state) => state.cart || { cart: [] })


  const [stockModal, setStockModal] = useState({
    isOpen: false,
    outOfStockItems: [],
    adjustedItems: []
  })

  useEffect(() => {
    if (token) {
      dispatch(getCartItems(token))
      dispatch(getAllProduct(token))
    }
  }, [token, dispatch])

  // Check for stock availability and adjust cart items accordingly
  useEffect(() => {
    if (!loading && cart && cart.length > 0) {
      const outOfStockList = []
      const adjustedList = []

      cart.forEach((item) => {
        const product = item.productId || item
        const availableStock = product?.stock ?? item?.stock ?? 0
        const currentQty = item?.quantity || 1

        if (availableStock === 0) {
          outOfStockList.push({ item, name: product?.name || "Product" })
        } else if (currentQty > availableStock) {
          adjustedList.push({ item, name: product?.name || "Product", availableStock })
        }
      })

      if (outOfStockList.length > 0 || adjustedList.length > 0) {
        setStockModal({
          isOpen: true,
          outOfStockItems: outOfStockList,
          adjustedItems: adjustedList
        })
      }
    }
  }, [cart, loading])

  // Confirm Stock Sync Handler
  const handleConfirmStockSync = () => {
    stockModal.outOfStockItems.forEach(({ item }) => {
      const productId = item.productId?._id || item?.productId || item?._id
      if (productId) {
        dispatch(removeFromCart(productId, token))
      }
    })

    stockModal.adjustedItems.forEach(({ item, availableStock }) => {
      const productId = item.productId?._id || item?.productId || item?._id
      if (productId) {
        dispatch(updateCartQuantity(productId, availableStock, token))
      }
    })

    setStockModal({ isOpen: false, outOfStockItems: [], adjustedItems: [] })
  }

  
  // Helper function to safely extract product details 
  const getItemData = (item) => {
    const productId = item.productId?._id || item?.productId || item?._id
    const currentQuantity = item?.quantity || 1
    const stock = item.productId?.stock ?? item?.stock ?? item?.product?.stock ?? 0
    const product = item.productId || item;
    return { productId, currentQuantity, stock, product }
  }

  
  // Increase Quantity Handler
  const handleIncrease = (item) => {
    const { productId, currentQuantity, stock, product } = getItemData(item)
    if(stock !== undefined && stock !== null) {
      if(currentQuantity >= stock){
        toast.error(`Stock limit reached! ${product.name} Only ${stock} items available.`)
        return
      }
    }
    dispatch(updateCartQuantity(productId, currentQuantity + 1, token))
  };

  
  // Decrease Quantity Handler
  const handleDecrease = (item) => {
    const { productId, currentQuantity } = getItemData(item)
    if (currentQuantity > 1) {
      dispatch(updateCartQuantity(productId, currentQuantity - 1, token))
    } else {
      dispatch(removeFromCart(productId, token))
    }
  }

  
  // Remove from Cart Handler
  const handleRemoveFromCart = (item) => {
    const { productId } = getItemData(item)
      if (!productId) {
        toast.error("Product ID not found")
        return;
      }
    dispatch(removeFromCart(productId, token))
  }

  
  // Move to Wishlist Handler
  const handleMoveToWishlist = async (item) => {
   
    const { productId, product } = getItemData(item)
    try {
      const wishlistResult = await dispatch(addToWishlist(product, token, false))
      if(!wishlistResult) return;
      
      const cartResult = await dispatch(removeFromCart(productId, token, false)) 
      if(!cartResult) return;
      toast.success("Moved to wishlist!")
    }
    catch (error) {
      console.error("Failed to move to wishlist", error)
      toast.error("Could not move item to wishlist")
    }  
  }


  // Buy Now Handler
  const handleBuyNow = (item) => {
    navigate("/checkout", { 
      state: { 
        buyNowItem: item.productId, 
        quantity: item.quantity,
        isBuyNow: true,
        isCartItem: true
      } 
    })
  }


  // Proceed to Checkout Handler
  const handleProceedToCheckout = () => { 
    navigate("/checkout", {
      state: {
        cartItems: cart,
        isBuyNow: false
      }
    })
  }

  
  
  
  
  
  return (
    <div className="pb-24 sm:pb-24 md:pb-10">
      {
        loading ? (
        <CartSkeleton />
        ) 
        : 
        !cart || cart.length === 0 ? (
          <div className="min-h-[75vh] flex flex-col items-center justify-center p-4 text-center">
            <div className="w-20 h-20 bg-slate-800/80 rounded-full flex items-center justify-center mb-4 border border-slate-700">
              <HiShoppingBag className="w-10 h-10 text-slate-400" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-500 mb-2">
              Your Cart is Empty
            </h2>
            <p className="text-slate-400 text-sm max-w-md mb-6">
              Looks like you haven't added anything to your cart yet. Explore our products and find something you love!
            </p>
            <Link 
              to="/" 
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-3 rounded-lg transition-all shadow-lg shadow-blue-600/20 active:scale-95"
            >
              <span>Continue Shopping</span>
              <HiArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 text-slate-100">
          
          <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
            <div>
              <h1 className="text-xl sm:text-3xl text-slate-600 font-bold">Shopping Cart</h1>
              {
                cart?.length > 0 && (
                <h1 className="text-xs sm:text-lg font-semibold text-slate-800 mt-1">
                  You have <span className="text-red-500 font-bold">{`(${cart.length})`}</span> items in your cart
                </h1>
                
              )}
            </div>

            <button 
              onClick={() => dispatch(clearCart(token))}
              className="flex items-center gap-1.5 text-xs sm:text-sm font-medium text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors border border-red-200"
            >
              <HiTrash className="w-4 h-4 text-red-600" />
              <span className='hidden sm:inline'>Clear Cart</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            
            <div className="lg:col-span-2 space-y-4">
              {cart.map((item, index) => {
                const itemKey = item?._id ||
                                item?.productId?._id ||
                                (typeof item?.productId === "string" ? item?.productId : null)
                return (                
                  <CartItem 
                    key={`${itemKey}-${index}`} 
                    item={item} 
                    onIncrease={handleIncrease} 
                    onDecrease={handleDecrease}
                    onRemove={handleRemoveFromCart}
                    onMoveToWishlist={handleMoveToWishlist}
                    onBuyNow={handleBuyNow}
                    loading={loading}
                  />
                )
              })}
            </div>

            <div className="lg:col-span-1 lg:sticky lg:top-24">
              <div className="bg-slate-800/90 border border-slate-700/80 rounded-xl p-5 sm:p-6 shadow-xl backdrop-blur-sm">
                <h2 className="text-lg font-bold border-b border-slate-700/80 pb-3 mb-4">
                  Order Summary
                </h2>

                <div className="space-y-3 text-sm text-slate-300 mb-6">
                  <div className="flex justify-between">
                    <span>Total Items</span>
                    <span className="font-semibold text-slate-100">{cart.length}</span>
                  </div>
                  
                  <div className="border-t border-slate-700/80 pt-3 flex justify-between items-baseline text-slate-100">
                    <span className="text-base font-bold">Grand Total</span>
                    <span className="text-xl sm:text-2xl font-bold text-blue-400">
                      ₹{totalPrice}
                    </span>
                  </div>
                </div>

                <button 
                  onClick={handleProceedToCheckout}
                  className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-lg transition-all shadow-md shadow-blue-600/20 active:scale-[0.98]"
                >
                  <span>Proceed to buy</span>
                  <HiArrowRight className="w-4 h-4" />
                </button>

                <p className="text-[11px] text-slate-400 text-center mt-4">
                  🔒 Safe & Secure Checkout
                </p>
              </div>
            </div>

          </div>

        </div>
      )}

       {stockModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4 animate-in fade-in zoom-in duration-200 text-slate-100">
            
            <div className="flex items-center gap-3 text-amber-400">
              <HiExclamationTriangle className="w-8 h-8 shrink-0" />
              <h3 className="text-lg font-bold text-white">Stock Update Notice</h3>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Some items in your cart have stock updates:
            </p>

            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {/* Out of Stock Items */}
              {stockModal.outOfStockItems.map(({ name }, i) => (
                <div key={i} className="p-2.5 bg-rose-500/10 border border-rose-500/20 rounded-lg text-xs text-rose-300 font-medium">
                <FaTimesCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5"/>
                <strong>{name}</strong> is completely sold out and will be removed from your cart.
                </div>
              ))}

              {/* Adjusted Stock Items */}
              {stockModal.adjustedItems.map(({ name, availableStock }, i) => (
                <div key={i} className="p-2.5 bg-amber-500/10 border border-amber-500/20 rounded-lg text-xs text-amber-300 font-medium">
                  <HiExclamationTriangle className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
                  <span>Only <strong>{availableStock}</strong> pieces of <strong>{name}</strong> are left. Cart quantity is being updated.</span>
                </div>
              ))}
            </div>

            <button
              onClick={handleConfirmStockSync}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-xl transition-all shadow-lg shadow-blue-600/20 text-sm cursor-pointer"
            >
              OK, Update Cart
            </button>
          </div>
        </div>
      )}


    </div>
  )
}

export default Cart