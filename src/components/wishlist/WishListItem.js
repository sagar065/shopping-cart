import { FiTrash2, FiShoppingCart, FiAlertTriangle } from "react-icons/fi";
import { useProductNavigation } from "../../hooks/useProductNavigation";
import ProductRatingBadge from "../../components/common/ProductRatingBadge"
import { getProductPrice } from "../../utils/priceUtils";
import { getStockWarning } from "../../utils/stockUtils";





const WishListItem = ({ 
  item,
  onMoveToCart,
  onRemove
}) => {
 
  const { handleCardClick } = useProductNavigation()
  
  const productId = item?._id || item?.productId || item?.id
  const stock = item?.stock ?? item?.stock ?? 0
  const stockWarning = getStockWarning(stock)

  const { sellingPrice, originalPrice, discountPercent } = getProductPrice(item)
  
  
  
  return (
      <div 
        onClick={() => handleCardClick(productId)}
        className="group relative flex flex-col justify-between p-3 sm:p-4 hover:shadow-lg transition-all duration-300 cursor-pointer overflow-hidden bg-white rounded-2xl border border-slate-100/80"
      >
          <div>
            <div className="relative w-full aspect-square bg-slate-50 overflow-hidden mb-3 sm:mb-4 rounded-xl border border-slate-100/60 flex items-center justify-center">
              
              <button
                type="button"
                onClick={(e) => onRemove(e, item)}
                title="Remove from wishlist"
                className="absolute top-2.5 right-2.5 z-20 flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-white/90 text-slate-500 shadow-sm transition-all duration-200 hover:bg-rose-50 hover:text-rose-600 hover:scale-105 active:scale-95 border border-slate-100 cursor-pointer"
              >
                <FiTrash2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </button>

              <img
                src={item?.images?.[0] || item?.image}
                alt={item?.name }
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex flex-col flex-grow">
              <h3 className="font-semibold text-slate-800 text-xs sm:text-sm line-clamp-1 group-hover:text-indigo-600 transition-colors">
                {item?.name}
              </h3>

              <ProductRatingBadge item={item}/>

              <div className="mt-2.5 flex items-baseline flex-wrap gap-x-2 gap-y-0.5">
                <span className="text-sm sm:text-base font-bold text-slate-900 whitespace-nowrap">
                  ₹{Number(sellingPrice || 0).toLocaleString("en-IN")}
                </span>

                {originalPrice > sellingPrice && (
                  <span className="text-[11px] sm:text-xs text-slate-400 line-through whitespace-nowrap">
                    ₹{Number(originalPrice).toLocaleString("en-IN")}
                  </span>
                )}

                {discountPercent > 0 && (
                  <span className="text-[10px] sm:text-[11px] font-bold text-emerald-600 whitespace-nowrap">
                    {discountPercent}% off
                  </span>
                )}
              </div>

              {stock > 0 && stockWarning && (
                <div className={`mt-1.5 text-[10px] sm:text-[11px] font-bold ${stockWarning.className} inline-block w-fit`}>
                  {stockWarning.text}
                </div>
              )}
            </div>
          </div>

          <div className="mt-3 sm:mt-4 pt-1">
            {stock <= 0 ? (
              <div 
                onClick={(e) => e.stopPropagation()}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl px-2 py-2 sm:px-3 sm:py-2.5 text-[11px] sm:text-xs font-semibold bg-rose-50 border border-rose-200/80 text-rose-700 cursor-not-allowed select-none shadow-xs"
              >
                <FiAlertTriangle className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                <span>Out of Stock</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={(e) => onMoveToCart(e, item)}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl px-2 py-2 sm:px-3 sm:py-2.5 text-[11px] sm:text-xs font-semibold text-white shadow-sm transition-all duration-200 bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] cursor-pointer shadow-indigo-100"
              >
                <FiShoppingCart className="h-3.5 w-3.5" />
                <span>Move to Cart</span>
              </button>
            )}
          </div>
      </div>
  )
}

export default WishListItem