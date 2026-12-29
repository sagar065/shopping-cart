import { useSelector } from 'react-redux';
import { FaStar } from 'react-icons/fa';




const ProductRatingBadge = ({ item }) => {
  const { products } = useSelector((state) => state.products || { products: [] })

  if (!item) return null;

  const rawProduct = item.productId || item
  
  const productId = 
    rawProduct?._id || 
    rawProduct?.id || 
    item?._id || 
    item?.id ||
    (typeof item.productId === 'string' ? item.productId : null) ||
    (typeof item === 'string' ? item : null);

    const matchedProduct = products?.find(
                        (p) => String(p._id) === String(productId)
    )

  const finalProduct = matchedProduct || (typeof rawProduct === 'object' ? rawProduct : item)

  const rating = finalProduct?.averageRating || 0
  const reviewsCount = finalProduct?.totalReviews || 0


  if (!rating || rating <= 0) return null;



  return (
    <div className="flex items-center mt-1.5">
      <div className="inline-flex items-center gap-1.5 bg-emerald-50/90 text-emerald-800 px-2.5 py-0.5 rounded-md text-[10px] sm:text-xs font-bold border border-emerald-200/80 shadow-2xs">
        <span className="flex items-center gap-1">
          {Number(rating).toFixed(1)}
          <FaStar className="text-[9px] sm:text-[10px] fill-emerald-600 shrink-0" />
        </span>

        {reviewsCount > 0 && (
          <>
            <span className="text-emerald-300 font-normal select-none">|</span>
            <span className="text-emerald-700/90 font-semibold">
              {reviewsCount}
            </span>
          </>
        )}
      </div>
    </div>
  )
}

export default ProductRatingBadge