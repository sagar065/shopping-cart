import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams, useNavigate } from "react-router-dom";
import { getProductDetails } from "../services/operations/productAPI";
import { addToCart } from "../services/operations/cartAPI";
import { removeFromWishlist } from "../services/operations/wishlistAPI";
import { toast } from "react-hot-toast";
import ProductDetailsCard from "../components/products/ProductDetailsCard";
import ProductDetailsSkeleton from "../components/products/ProductDetailsSkeleton";
import { checkIsProductInWishlist } from "../utils/checkWishlist";
import { useWishlistToggle } from "../hooks/useWishlistToggle";
import { FaArrowLeft } from "react-icons/fa6";





const ProductDetails = () => {
    const { productId } = useParams()
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const { handleToggleWishlist } = useWishlistToggle()

    const { products, loading } = useSelector((state) => state.products || { products: [] })
    const { cart } = useSelector((state) => state.cart || { cart: [] });
    const { wishlist } = useSelector((state) => state.wishlist || { wishlist: [] })
    const { token } = useSelector((state) => state.auth || {})

    
    // Find product from Redux store/cache if already available
    const cachedProduct = products?.find(
        (item) => String(item._id || item.id) === String(productId)
    );

    const [product, setProduct] = useState(cachedProduct)
    const [quantity, setQuantity] = useState(1)

    
    // Dynamic Wishlist Check
    const isProductInWishlist = checkIsProductInWishlist(wishlist, productId)

    
    // Dynamic Cart Check
    const isProductInCart = Array.isArray(cart) && cart.some((item) => {
        if (!item) return false
        if (typeof item === "string") return String(item) === String(productId)
        const itemId = item?.productId?._id || item?.productId || item?.product?.id || item?._id
        return String(itemId) === String(productId)
    })

    
    // Fetch Product Details
    useEffect(() => {
        if (cachedProduct) setProduct(cachedProduct);

        const fetchDetails = async () => {
            if (productId) {
                const res = await dispatch(getProductDetails(productId))
                const productData = res?.data?.product
                if (productData) setProduct(productData)
            }
        };

        fetchDetails();
    }, [productId, dispatch, cachedProduct])

    
    // Add to Cart Handler
    const handleAddToCart = async () => {
        if (!product) return;
        if (isProductInCart) {
            navigate("/cart")
            return;
        }

        const stock = product?.stock ?? 0
        if (stock <= 0) {
            toast.error("This item is currently out of stock!")
            return;
        }

        try {
            await dispatch(addToCart(product, 1, token))
            if (isProductInWishlist) {
                await dispatch(removeFromWishlist(productId, token, false))
            }          
        } catch (error) {
            console.error("Failed to move to cart:", error)
            toast.error("Failed to add item to cart")
        }
    }


    // Buy now Handler
    const handleBuyNow = () => {
        if (!product) return;

        const stock = product?.stock ?? 0
        if (stock <= 0) {
            toast.error("This item is currently out of stock!")
            return;
        }

        if (stock < quantity) {
            toast.error(`Stock limit reached! ${product.name} Only ${stock} items available.`)
            return;
        }

        try {
            navigate("/checkout", { 
                state: { 
                    buyNowItem: product, 
                    quantity: quantity,
                    isBuyNow: true,
                    isCartItem: false
                } 
            })
        } catch (error) {
            console.error("Failed to process buy now:", error)
            toast.error("Something went wrong!")
        }
    }

    const reviewsList = product?.reviews || product?.ratings || []
    const totalReviews = product?.totalReviews || 0
    const averageRating = product?.averageRating || 0

    
    
    
    return (
        <div className="bg-gray-100 min-h-screen py-4 md:py-6 px-2 md:px-8 pb-20 md:pb-10 max-w-7xl mx-auto">
            
            <div className="mb-4">
                <button 
                    onClick={() => navigate(-1)}
                    className="inline-flex items-center gap-2 px-3.5 py-2 bg-white hover:bg-gray-50 text-gray-800 text-xs sm:text-sm font-bold rounded-xl shadow-xs border border-gray-200 transition-all cursor-pointer active:scale-95"
                >
                    <FaArrowLeft className="text-gray-600 text-xs sm:text-sm" />
                    <span>Product Details</span>
                </button>
            </div>

            {loading || !product ? (
                <ProductDetailsSkeleton />
            ) : (
                <ProductDetailsCard
                    product={product}
                    reviews={reviewsList}
                    averageRating={averageRating}
                    totalReviews={totalReviews}
                    isProductInCart={isProductInCart}
                    isProductInWishlist={isProductInWishlist}
                    quantity={quantity}
                    onAddToCart={handleAddToCart}
                    onBuyNow={handleBuyNow}
                    onToggleWishlist={(e) => handleToggleWishlist(e, product, isProductInWishlist)}
                />                   
            )}
        </div>
    );
};

export default ProductDetails;