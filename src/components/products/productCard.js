import { FaStar, FaHeart, FaRegHeart } from 'react-icons/fa'
import { useSelector } from 'react-redux'
import { checkIsProductInWishlist } from "../../utils/checkWishlist"
import { getProductPrice } from "../../utils/priceUtils"
import { getStockWarning } from "../../utils/stockUtils" 
import { useProductNavigation } from "../../hooks/useProductNavigation"
import { useWishlistToggle } from "../../hooks/useWishlistToggle"
import { ACCOUNT_TYPE } from '../../utils/constants'






const ProductCard = ({ product }) => {

  const { handleCardClick } = useProductNavigation()
  const { handleToggleWishlist } = useWishlistToggle()
  const { user } = useSelector((state) => state.auth || {})
  const { wishlist } = useSelector((state) => state.wishlist || { wishlist: [] })
  
  if (!product) return null

  const isAdmin = user?.accountType === ACCOUNT_TYPE.ADMIN
  const productId = product?._id || product?.id

  // Dynamic Wishlist Check utility function call
  const isProductInWishlist = checkIsProductInWishlist(wishlist, productId)
    

  const { sellingPrice, originalPrice, discountPercent } = getProductPrice(product)


  const stock = product?.stock ?? 0;
  const stockWarning = getStockWarning(stock)

  
  
  
  
  return (
      <div 
      onClick={() => handleCardClick(productId)}
      className="group relative p-2.5 sm:p-3 hover:shadow-xl transition-all duration-300 flex flex-col justify-between cursor-pointer overflow-hidden rounded-xl border border-transparent hover:border-slate-200 bg-white">

        <div className="relative w-full aspect-square bg-slate-100 overflow-hidden mb-2 sm:mb-3 rounded-lg">
          
          {!isAdmin && (
            <button
              type="button"
              onClick={(e) => handleToggleWishlist(e, product, isProductInWishlist)}
              className="absolute top-1.5 right-1.5 z-20 p-1.5 bg-white/90 backdrop-blur-sm rounded-full shadow-md text-slate-400 hover:text-red-500 duration-300 text-lg transition-all ease-in-out cursor-pointer"
            >
              {isProductInWishlist ? (
                <FaHeart size={16} className="text-rose-500 hover:scale-110" />
              ) : (
                <FaRegHeart size={16} className="text-slate-400 hover:text-rose-500 hover:scale-110" />
              )}
            </button>
          )}

          <img
            src={product?.images?.[0] || product?.image}
            alt={product?.name}
            className="w-full h-full object-cover"
          />

          {product.averageRating !== undefined && product.averageRating !== null && (
            <div
              className="
                absolute bottom-1.5 left-1.5 z-10
                inline-flex w-fit max-w-max
                items-center
                rounded
                bg-white/95
                px-1.5 py-0.5
                shadow-sm
                border border-slate-200
                whitespace-nowrap
              "
            >
              <span className="text-[10px] font-bold text-slate-800 shrink-0">
                {Number(product.averageRating).toFixed(1)}
              </span>

              <FaStar
                size={8}
                className="text-emerald-600 fill-emerald-600 ml-1 shrink-0"
              />
            </div>
          )}
        </div>

        <div className="flex flex-col flex-grow">

          <h3 className="font-medium text-slate-800 text-xs sm:text-sm line-clamp-1 group-hover:text-indigo-600 transition-colors truncate">
            {product.name}
          </h3>

          <div className="mt-1 flex flex-wrap items-baseline gap-1.5">

            <span className="text-xs sm:text-sm font-bold text-slate-900 shrink-0">
              ₹{sellingPrice.toLocaleString('en-IN')}
            </span>

            {originalPrice > sellingPrice && (
              <div className="flex items-center gap-1 text-[10px] sm:text-[11px] shrink-0">
                <span className="text-slate-400 line-through shrink-0">
                  ₹{originalPrice.toLocaleString('en-IN')}
                </span>

                <span className="text-emerald-600 font-bold shrink-0">
                  {discountPercent}% off
                </span>
              </div>
            )}

          </div>

          {stockWarning && (
            <div className={`mt-1.5 text-[10px] sm:text-[11px] font-bold ${stockWarning.className} inline-block w-fit`}>
              {stockWarning.text}
            </div>
          )}

        </div>
      </div>
  )
}

export default ProductCard