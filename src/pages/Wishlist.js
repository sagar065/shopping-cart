import { useEffect } from 'react';
import { getWishlistItems, removeFromWishlist, clearWishlist } from "../services/operations/wishlistAPI";
import { useSelector, useDispatch } from 'react-redux';
import { toast } from 'react-hot-toast';
import WishListItem from "../components/wishlist/WishListItem";
import { addToCart } from "../services/operations/cartAPI";
import ProductsSkeleton from "../components/products/ProductsSkeleton";
import { HiTrash } from "react-icons/hi2";
import { getAllProduct } from '../services/operations/productAPI';





const Wishlist = () => {

  const dispatch = useDispatch()
  
  const { loading, wishlist } = useSelector((state) => state.wishlist || { wishlist: [] })
  const { token } = useSelector((state) => state.auth)

 
  useEffect(() => {  
    dispatch(getWishlistItems(token))
    dispatch(getAllProduct())
  }, [token, dispatch])

  
  //Helper function to safely extract product details 
  const getItemData = (item) => {
    const product = item?.product || item;
    const productId = product?._id || product?.id;
    const stock = product?.stock ?? item?.stock ?? 0

    return { product, productId, stock}
  }

    // Move to Cart Handler
    const handleMoveToCart = async (e, item) => {
      e.preventDefault();
      e.stopPropagation(); 

      if(!token || token === "null" || token === "undefined") return;
      
      const { product, productId, stock } = getItemData(item)
  
      if(stock <= 0) {
        toast.error("This item is currently out of stock!")
        return;
      }
  
      try{
        const cartResult = await dispatch(addToCart(product, 1, token, false))
        if (!cartResult) return;
        
        const wishlistResult = await dispatch(removeFromWishlist(productId, token, false))
        if(!wishlistResult) return;
        
        toast.success("Moved to cart!")
      } catch(error) {
        console.error("Failed to move to cart:", error)
        toast.error("Could not move item to cart")
      }
    }
  
    
    // Remove from Wishlist Handler
    const handleRemoveFromWishlist = (e, item) => {
      e.preventDefault();
      e.stopPropagation();

      const { productId } = getItemData(item)
  
      if (!productId) {
        toast.error("Product ID not found")
        return;
      }
      dispatch(removeFromWishlist(productId, token))
    }

  
  
    
    return (
      <div className="max-w-7xl mx-auto px-4 py-6 pb-24 sm:pb-24 md:pb-10">
      
        {/* Page Title */}
          <div>
            {
              wishlist?.length > 0 && (
                <div className='flex items-center justify-between pb-4 mb-6 border-b border-slate-800'>
                  <h1 className="text-xs sm:text-lg font-semibold text-slate-800 mt-1">
                    You have <span className="text-red-500 font-bold">{`(${wishlist.length})`}</span> items in your wishlist
                  </h1>
                  
                  {/* 🎯 Clear Wishlist Button */}
                  <button 
                    onClick={() => dispatch(clearWishlist(token))}
                    className="flex items-center gap-1.5 text-xs sm:text-sm font-medium text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 p-2 sm:px-3 sm:py-1.5 rounded-lg transition-colors border border-red-200 shrink-0 cursor-pointer"
                  >
                    <HiTrash className="w-4 h-4 text-red-600" />
                    <span className='hidden sm:inline'>Clear Wishlist</span>
                  </button>
                </div>
            )}          
          </div>

        {loading ? (
          <ProductsSkeleton/>
        ) : (
          wishlist?.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {wishlist.map((item) => (
                <WishListItem key={item._id} 
                item={item} 
                onMoveToCart={handleMoveToCart}
                onRemove={handleRemoveFromWishlist}  
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <p className="text-slate-500 text-base sm:text-lg font-medium">No Item Found in wishlist</p>
              <p className="text-slate-400 text-xs sm:text-sm mt-1">Save items that you like to your wishlist.</p>
            </div>
          )
        )}
      </div>   
    )
}

export default Wishlist