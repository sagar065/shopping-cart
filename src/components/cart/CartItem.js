import { FaHeart, FaBolt } from "react-icons/fa6";
import { FaTrash } from "react-icons/fa";
import ProductRatingBadge from "../../components/common/ProductRatingBadge"
import QuantityCounter from '../../components/common/QuantityCounter';
import { calculateCheckoutSummary } from "../../utils/priceUtils"; 
import { useProductNavigation } from "../../hooks/useProductNavigation";




const CartItem = ({ 
  item, 
  onIncrease, 
  onDecrease, 
  onRemove, 
  onMoveToWishlist, 
  onBuyNow,
  loading
}) => {

  const { handleCardClick } = useProductNavigation()

  const product = item?.productId || item
  const productId = product?._id || product?.id || item.productId

  const name = product.name || item.name || "Product Name"
  const image = product.images?.[0] || product.image || item.image
  const stock = product.stock ?? item.stock ?? 0
  
  const { 
      totalOriginalPrice, 
      totalSellingPrice, 
      discountPercent 
  } = calculateCheckoutSummary(product, item.quantity)

  
  
  
  
  return (
    <div className="flex flex-col p-3 sm:p-4 bg-slate-800/80 rounded-xl border border-slate-700/80 gap-3 sm:gap-4 transition-all hover:border-slate-600 w-full overflow-hidden">
    
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
        
        <div className="flex items-start gap-3 w-full sm:w-auto flex-1 min-w-0">
          
          <img 
            src={image} 
            alt={name} 
            onClick={() => handleCardClick(productId)}
            className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-lg border border-slate-700 shrink-0 cursor-pointer hover:opacity-90 transition-opacity"
            title="View Product Details"
          />

          <div className="flex-1 min-w-0 space-y-1.5">
            <h3 
              onClick={() => handleCardClick(productId)}
              className="font-semibold text-sm sm:text-base text-slate-100 truncate cursor-pointer hover:text-blue-400 transition-colors"
              title="View Product Details"
            >
              {name}
            </h3>

            <ProductRatingBadge item={item}/>

            <div className="flex flex-wrap items-baseline gap-2 pt-0.5">
              <span className="text-sm sm:text-base font-black text-slate-100 tracking-tight">
                ₹{totalSellingPrice?.toLocaleString("en-IN")}
              </span>

              {totalOriginalPrice > totalSellingPrice && (
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-slate-400 line-through font-semibold">
                    ₹{totalOriginalPrice?.toLocaleString("en-IN")}
                  </span>
                  {discountPercent > 0 && (
                    <span className="text-[10px] font-extrabold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                      {discountPercent}% OFF
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-700/60">
          <div className={loading ? "opacity-50 pointer-events-none" : ""}>
            <QuantityCounter 
              quantity={item.quantity} 
              stock={stock} 
              onUpdate={(newQty) => {
                if (newQty < item.quantity) {
                  onDecrease(item)
                } else {
                  onIncrease(item)
                }
              }} 
            />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between flex-wrap gap-2 pt-3 border-t border-slate-700/60 text-xs">
        
        <div className="flex items-center gap-1 sm:gap-3 flex-wrap">
          <button
            type="button"
            onClick={() => onMoveToWishlist(item)}
            className="flex items-center gap-1.5 text-slate-400 hover:text-pink-400 transition-colors py-1 px-1.5 sm:px-2 rounded hover:bg-slate-700/50 cursor-pointer"
          >
            <FaHeart className="w-3.5 h-3.5 shrink-0" />
            <span className="text-[11px] sm:text-xs">Move to Wishlist</span>
          </button>

          <button
            type="button"
            onClick={() => onRemove(item)}
            className="flex items-center gap-1.5 text-slate-400 hover:text-red-400 transition-colors py-1 px-1.5 sm:px-2 rounded hover:bg-slate-700/50 cursor-pointer"
          >
            <FaTrash className="w-3.5 h-3.5 shrink-0" />
            <span className="text-[11px] sm:text-xs">Remove</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => onBuyNow(item)}
          className="flex items-center gap-1.5 bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-600 hover:text-white font-medium py-1 px-2.5 sm:py-1.5 sm:px-3 rounded-lg transition-all text-[11px] sm:text-xs shrink-0 ml-auto cursor-pointer"
        >
          <FaBolt className="w-3.5 h-3.5 shrink-0" />
          <span>Buy Now</span>
        </button>

      </div>

    </div>
  )
}

export default CartItem